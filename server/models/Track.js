import mongoose from 'mongoose';

const trackSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    artist: { type: String, default: 'Unknown Artist' },
    album: { type: String, default: '' },
    duration: { type: Number, default: 0 },
    url: { type: String, required: true },
    artwork: { type: String, default: '' },
    coverColor: { type: String, default: '#3390EC' },
    uploadedBy: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('Track', trackSchema);
