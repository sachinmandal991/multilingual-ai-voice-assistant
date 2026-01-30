import mongoose from 'mongoose';

const locationSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  aliases: [String],
  coordinates: {
    x: Number,
    y: Number,
    lat: Number,
    lng: Number
  },
  description: String,
  category: String,
  openHours: String
});

export default mongoose.model('Location', locationSchema);
