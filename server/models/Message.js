import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    chatId: { type: String, required: true, index: true },
    senderId: { type: String, required: true },
    type: {
      type: String,
      enum: ['text', 'image', 'video', 'document', 'voice', 'audio', 'system'],
      default: 'text',
    },
    text: { type: String, default: '' },
    attachment: {
      id: String,
      name: String,
      size: Number,
      mimeType: String,
      url: String,
      duration: Number,
      waveform: [Number],
      title: String,
      artist: String,
      artwork: String,
    },
    replyToId: { type: String, default: '' },
    forwardedFrom: {
      fromName: String,
      fromChatId: String,
      originalDate: String,
    },
    reactions: [
      {
        emoji: String,
        userIds: [String],
      },
    ],
    isEdited: { type: Boolean, default: false },
    isPinned: { type: Boolean, default: false },
    status: { type: String, enum: ['sending', 'sent', 'delivered', 'read'], default: 'sent' },
  },
  { timestamps: true }
);

export default mongoose.model('Message', messageSchema);
