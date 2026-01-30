import mongoose from 'mongoose';

const querySchema = new mongoose.Schema({
  query: { type: String, required: true },
  language: { type: String, required: true },
  response: { type: String, required: true },
  intent: String,
  location: String,
  timestamp: { type: Date, default: Date.now }
});

export default mongoose.model('Query', querySchema);
