import Joi from 'joi';
import logger from '../utils/logger.js';

export const validateQuery = (req, res, next) => {
  const schema = Joi.object({
    query: Joi.string().required().min(1).max(500),
    language: Joi.string().valid('en', 'hi', 'ta').default('en'),
    sessionId: Joi.string().optional(),
    userLocation: Joi.object({
      lat: Joi.number().required(),
      lng: Joi.number().required()
    }).optional()
  });

  const { error, value } = schema.validate(req.body);
  
  if (error) {
    logger.warn('Validation error', { error: error.details[0].message });
    return res.status(400).json({ error: error.details[0].message });
  }

  req.body = value;
  next();
};

export const validateAnnouncement = (req, res, next) => {
  const schema = Joi.object({
    message: Joi.string().required().min(10).max(1000),
    language: Joi.string().valid('en', 'hi', 'ta').default('en'),
    priority: Joi.string().valid('low', 'medium', 'high', 'emergency').default('medium'),
    expiresAt: Joi.date().optional()
  });

  const { error, value } = schema.validate(req.body);
  
  if (error) {
    return res.status(400).json({ error: error.details[0].message });
  }

  req.body = value;
  next();
};
