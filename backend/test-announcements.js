import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Announcement from './models/Announcement.js';

dotenv.config();

const testAnnouncements = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    // Clear existing announcements
    await Announcement.deleteMany({});
    console.log('🗑️  Cleared old announcements\n');

    // Add test announcements
    const announcements = await Announcement.insertMany([
      {
        message: '🎉 Welcome to Campus AI Assistant! Ask me anything about campus locations.',
        language: 'en',
        priority: 'high',
        active: true
      },
      {
        message: '📚 Library extended hours this week: 8 AM - 10 PM (Mon-Sat)',
        language: 'en',
        priority: 'medium',
        active: true
      },
      {
        message: '🚨 EMERGENCY: Fire drill scheduled for today at 3 PM. Please evacuate calmly.',
        language: 'en',
        priority: 'emergency',
        active: true
      },
      {
        message: '🎓 Annual tech fest registration open now! Register at admin office.',
        language: 'en',
        priority: 'high',
        active: true
      },
      {
        message: '☕ Canteen special: Biryani available today!',
        language: 'en',
        priority: 'low',
        active: true
      }
    ]);

    console.log(`✅ Added ${announcements.length} test announcements:\n`);
    announcements.forEach((a, i) => {
      console.log(`${i + 1}. [${a.priority.toUpperCase()}] ${a.message}`);
    });

    await mongoose.connection.close();
    console.log('\n✅ Done! Refresh your frontend to see announcements.');
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

testAnnouncements();
