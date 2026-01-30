import express from 'express';
import rateLimit from 'express-rate-limit';
import Query from '../models/Query.js';
import Announcement from '../models/Announcement.js';
import Location from '../models/Location.js';
import aiOrchestrator from '../ai-services/aiOrchestrator.js';
import { validateQuery, validateAnnouncement } from '../middleware/validation.js';
import { optionalAuth, authMiddleware, adminOnly } from '../middleware/auth.js';
import announcementWS from '../websocket/announcementWS.js';
import logger from '../utils/logger.js';

const router = express.Router();

// Rate limiting
const queryLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  message: 'Too many requests, please try again later'
});

// AI Chat Endpoint
router.post('/chat', queryLimiter, validateQuery, optionalAuth, async (req, res) => {
  try {
    const { query, language = 'en', sessionId, userLocation } = req.body;
    
    logger.info('Chat request received', { query, language });
    
    // Process with AI orchestrator
    const result = await aiOrchestrator.processQuery(query, language, {
      sessionId,
      userId: req.user?.id,
      userLocation
    });

    logger.info('AI processing complete', { intent: result.intent });

    // Save to database (if connected)
    try {
      await Query.create({
        query,
        language,
        response: result.response,
        intent: result.intent,
        location: result.location,
        confidence: result.confidence,
        userId: req.user?.id,
        sessionId
      });
    } catch (dbError) {
      logger.warn('Failed to save query to database', { error: dbError.message });
    }

    res.json(result);
  } catch (error) {
    logger.error('Chat endpoint error', { error: error.message, stack: error.stack });
    res.status(500).json({ 
      error: 'Failed to process query', 
      details: process.env.NODE_ENV === 'development' ? error.message : undefined 
    });
  }
});

// Get contextual suggestions
router.get('/suggestions', optionalAuth, async (req, res) => {
  try {
    const { intent, language = 'en' } = req.query;
    const suggestions = await aiOrchestrator.getContextualSuggestions(intent, language);
    res.json({ suggestions });
  } catch (error) {
    logger.error('Suggestions error', { error: error.message });
    res.status(500).json({ error: 'Failed to get suggestions' });
  }
});

// Get announcements
router.get('/announcements', async (req, res) => {
  try {
    const { language, priority } = req.query;
    const filter = {
      active: true,
      $or: [
        { expiresAt: { $exists: false } },
        { expiresAt: { $gt: new Date() } }
      ]
    };

    if (language) filter.language = language;
    if (priority) filter.priority = priority;

    const announcements = await Announcement.find(filter)
      .sort({ priority: -1, createdAt: -1 })
      .limit(20);

    res.json(announcements);
  } catch (error) {
    logger.error('Get announcements error', { error: error.message });
    res.status(500).json({ error: 'Failed to fetch announcements' });
  }
});

// Create announcement (Admin only)
router.post('/announcements', authMiddleware, adminOnly, validateAnnouncement, async (req, res) => {
  try {
    const announcement = await Announcement.create({
      ...req.body,
      createdBy: req.user.id
    });

    // Broadcast via WebSocket
    announcementWS.broadcast(announcement);

    // Emergency broadcast
    if (announcement.priority === 'emergency') {
      announcementWS.broadcastEmergency(announcement.message);
    }

    logger.info('Announcement created', { id: announcement._id, priority: announcement.priority });
    res.status(201).json(announcement);
  } catch (error) {
    logger.error('Create announcement error', { error: error.message });
    res.status(500).json({ error: 'Failed to create announcement' });
  }
});

// Update announcement
router.patch('/announcements/:id', authMiddleware, adminOnly, async (req, res) => {
  try {
    const announcement = await Announcement.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!announcement) {
      return res.status(404).json({ error: 'Announcement not found' });
    }

    res.json(announcement);
  } catch (error) {
    logger.error('Update announcement error', { error: error.message });
    res.status(500).json({ error: 'Failed to update announcement' });
  }
});

// Delete announcement
router.delete('/announcements/:id', authMiddleware, adminOnly, async (req, res) => {
  try {
    const announcement = await Announcement.findByIdAndUpdate(
      req.params.id,
      { active: false },
      { new: true }
    );

    if (!announcement) {
      return res.status(404).json({ error: 'Announcement not found' });
    }

    res.json({ message: 'Announcement deleted successfully' });
  } catch (error) {
    logger.error('Delete announcement error', { error: error.message });
    res.status(500).json({ error: 'Failed to delete announcement' });
  }
});

// Get all locations
router.get('/locations', async (req, res) => {
  try {
    const locations = await Location.find().sort({ name: 1 });
    res.json(locations);
  } catch (error) {
    logger.error('Get locations error', { error: error.message });
    res.status(500).json({ error: 'Failed to fetch locations' });
  }
});

// Get location by name
router.get('/locations/:name', async (req, res) => {
  try {
    const location = await Location.findOne({
      $or: [
        { name: req.params.name.toLowerCase() },
        { aliases: req.params.name.toLowerCase() }
      ]
    });

    if (!location) {
      return res.status(404).json({ error: 'Location not found' });
    }

    res.json(location);
  } catch (error) {
    logger.error('Get location error', { error: error.message });
    res.status(500).json({ error: 'Failed to fetch location' });
  }
});

// Analytics endpoint (Admin only)
router.get('/analytics', authMiddleware, adminOnly, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const filter = {};

    if (startDate || endDate) {
      filter.timestamp = {};
      if (startDate) filter.timestamp.$gte = new Date(startDate);
      if (endDate) filter.timestamp.$lte = new Date(endDate);
    }

    const [
      totalQueries,
      intentDistribution,
      topLocations,
      languageDistribution
    ] = await Promise.all([
      Query.countDocuments(filter),
      Query.aggregate([
        { $match: filter },
        { $group: { _id: '$intent', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      Query.aggregate([
        { $match: { ...filter, location: { $ne: null } } },
        { $group: { _id: '$location', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 }
      ]),
      Query.aggregate([
        { $match: filter },
        { $group: { _id: '$language', count: { $sum: 1 } } }
      ])
    ]);

    res.json({
      totalQueries,
      intentDistribution,
      topLocations,
      languageDistribution
    });
  } catch (error) {
    logger.error('Analytics error', { error: error.message });
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
});

// Health check
router.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date(),
    uptime: process.uptime()
  });
});

export default router;
