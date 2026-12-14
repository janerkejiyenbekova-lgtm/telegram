import mongoose from 'mongoose';

const chatSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['private', 'group', 'channel', 'saved'], default: 'private' },
    title: { type: String, required: true },
    username: { type: String, default: '' },
    description: { type: String, default: '' },
    avatar: { type: String, default: '' },
    avatarColor: { type: String, default: '#3390EC' },
    participants: [{ type: String }],
    members: [
      {
        userId: String,
        role: { type: String, enum: ['owner', 'admin', 'member'], default: 'member' },
        joinedAt: { type: Date, default: Date.now },
      },
    ],
    subscriberCount: { type: Number, default: 0 },
    isPinned: { type: Boolean, default: false },
    isMuted: { type: Boolean, default: false },
    isArchived: { type: Boolean, default: false },
    pinnedMessageId: { type: String, default: '' },
    lastMessageId: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('Chat', chatSchema);
