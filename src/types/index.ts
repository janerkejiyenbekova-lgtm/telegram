export interface User {
  id: string;
  name: string;
  username: string;
  phone: string;
  bio: string;
  avatar?: string;
  avatarColor: string;
  online: boolean;
  lastSeen: string;
  isContact?: boolean;
  isBlocked?: boolean;
  isVerified?: boolean;
}

export type ChatType = 'private' | 'group' | 'channel' | 'saved';

export interface ChatMember {
  userId: string;
  role: 'owner' | 'admin' | 'member';
  joinedAt: string;
}

export interface Chat {
  id: string;
  type: ChatType;
  title: string;
  username?: string;
  description?: string;
  avatar?: string;
  avatarColor: string;
  participants: string[];
  members?: ChatMember[];
  subscriberCount?: number;
  isPinned: boolean;
  isMuted: boolean;
  isArchived: boolean;
  isVerified?: boolean;
  unreadCount: number;
  lastMessageId?: string;
  pinnedMessageId?: string;
  folder?: 'all' | 'personal' | 'groups' | 'channels';
  updatedAt: string;
}

export type MessageType =
  | 'text'
  | 'image'
  | 'video'
  | 'document'
  | 'voice'
  | 'audio'
  | 'system';

export interface Attachment {
  id: string;
  name: string;
  size: number;
  mimeType: string;
  url: string;
  duration?: number;
  width?: number;
  height?: number;
  waveform?: number[];
  title?: string;
  artist?: string;
  artwork?: string;
}

export interface Reaction {
  emoji: string;
  userIds: string[];
}

export interface ForwardInfo {
  fromName: string;
  fromChatId?: string;
  originalDate: string;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  type: MessageType;
  text: string;
  attachment?: Attachment;
  replyToId?: string;
  forwardedFrom?: ForwardInfo;
  reactions: Reaction[];
  isEdited?: boolean;
  isPinned?: boolean;
  status: 'sending' | 'sent' | 'delivered' | 'read';
  createdAt: string;
  updatedAt?: string;
}

export interface Track {
  id: string;
  title: string;
  artist: string;
  album?: string;
  duration: number;
  url: string;
  artwork?: string;
  coverColor: string;
  chatId?: string;
  messageId?: string;
  addedAt: string;
}

export interface CallState {
  active: boolean;
  chatId: string | null;
  type: 'voice' | 'video';
  status: 'ringing' | 'connected' | 'ended';
  startedAt?: number;
  isMuted: boolean;
  isVideoOff: boolean;
  isSpeakerOn: boolean;
}
