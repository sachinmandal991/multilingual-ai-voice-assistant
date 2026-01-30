import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Announcement from './models/Announcement.js';
import Location from './models/Location.js';

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    await Location.deleteMany({});
    await Announcement.deleteMany({});

    const locations = await Location.insertMany([
      {
        name: 'library',
        aliases: ['library', 'libraries', 'book', 'books', 'study', 'central library', 'kpr library'],
        coordinates: { x: 100, y: 100, lat: 11.075858, lng: 77.1420416 },
        description: 'KPR Central Library with extensive collection',
        category: 'academic',
        openHours: '9 AM - 9 PM'
      },
      {
        name: 'canteen',
        aliases: ['canteen', 'cafeteria', 'food', 'eat', 'dining', 'mess'],
        coordinates: { x: 200, y: 150 },
        description: 'Student dining facility',
        category: 'dining',
        openHours: '7 AM - 8 PM'
      },
      {
        name: 'auditorium',
        aliases: ['auditorium', 'hall', 'theater', 'stage', 'event'],
        coordinates: { x: 300, y: 200 },
        description: 'Main auditorium for events and seminars',
        category: 'events',
        openHours: '9 AM - 6 PM'
      },
      {
        name: 'office',
        aliases: ['office', 'admin', 'administration', 'department'],
        coordinates: { x: 400, y: 250 },
        description: 'Administrative office',
        category: 'administrative',
        openHours: '9 AM - 5 PM'
      }
    ]);

    const announcements = await Announcement.insertMany([
      {
        message: 'Welcome to Campus AI Assistant! Ask me anything about campus locations.',
        language: 'en',
        priority: 'high',
        active: true
      },
      {
        message: 'Library extended hours this week: 8 AM - 10 PM',
        language: 'en',
        priority: 'medium',
        active: true
      },
      {
        message: 'Annual tech fest registration open now!',
        language: 'en',
        priority: 'high',
        active: true
      }
    ]);

    console.log(`✅ Seeded ${locations.length} locations`);
    console.log(`✅ Seeded ${announcements.length} announcements`);
    
    await mongoose.connection.close();
    console.log('Database seeding completed');
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedData();
