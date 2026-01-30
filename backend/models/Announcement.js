import mongoose from 'mongoose';

const announcementSchema = new mongoose.Schema({
  message: { type: String, required: true },
  language: { type: String, default: 'en' },
  priority: { type: String, enum: ['low', 'medium', 'high', 'emergency'], default: 'medium' },
  active: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  expiresAt: Date
});

export default mongoose.model('Announcement', announcementSchema);
