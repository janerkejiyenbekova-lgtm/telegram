import { create } from 'zustand';
import { Attachment, Chat, Message, MessageType, User } from '../types';
import { DEMO_CHATS, DEMO_USERS, getDemoMessages } from '../services/demoData';
import { getSocket } from '../services/socket';
import { apiRequest } from '../services/api';
import { pickAvatarColor } from '../utils/formatters';

interface ChatState {
  users: User[];
  chats: Chat[];
  messages: Message[];
  activeChatId: string | null;
  searchQuery: string;
  chatSearchQuery: string;
  isChatSearchOpen: boolean;
  folderFilter: 'all' | 'personal' | 'groups' | 'channels';
  showArchived: boolean;
  typingByChat: Record<string, string[]>;
  selectedMessageIds: string[];
  replyingTo: Message | null;
  editingMessage: Message | null;
  forwardingMessage: Message | null;

  initStore: (currentUserId: string, isDemo: boolean) => Promise<void>;
  setActiveChat: (chatId: string | null) => void;
  setSearchQuery: (q: string) => void;
  setChatSearchQuery: (q: string) => void;
  setChatSearchOpen: (open: boolean) => void;
  setFolderFilter: (folder: 'all' | 'personal' | 'groups' | 'channels') => void;
  setShowArchived: (show: boolean) => void;

  sendMessage: (params: {
    chatId: string;
    senderId: string;
    type?: MessageType;
    text?: string;
    attachment?: Attachment;
    isDemo?: boolean;
  }) => void;
  editMessage: (messageId: string, newText: string) => void;
  deleteMessages: (messageIds: string[]) => void;
  toggleReaction: (messageId: string, emoji: string, userId: string) => void;
  pinMessage: (chatId: string, messageId: string | null) => void;
  forwardMessageToChat: (targetChatId: string, senderId: string) => void;

  setReplyingTo: (msg: Message | null) => void;
  setEditingMessage: (msg: Message | null) => void;
  setForwardingMessage: (msg: Message | null) => void;
  toggleSelectMessage: (id: string) => void;
  clearSelection: () => void;

  togglePinChat: (chatId: string) => void;
  toggleMuteChat: (chatId: string) => void;
  toggleArchiveChat: (chatId: string) => void;
  clearChatHistory: (chatId: string) => void;

  createGroupOrChannel: (params: {
    type: 'group' | 'channel';
    title: string;
    description?: string;
    username?: string;
    memberIds: string[];
    ownerId: string;
  }) => Chat;

  openOrCreatePrivateChat: (targetUserId: string, currentUserId: string) => Chat;
  addContact: (payload: { name: string; username: string; phone: string }) => User;
  toggleBlockUser: (userId: string) => void;
  removeMemberFromGroup: (chatId: string, userId: string) => void;
  addMemberToGroup: (chatId: string, userId: string) => void;

  setTyping: (chatId: string, userId: string, isTyping: boolean) => void;
  receiveSocketMessage: (msg: Message) => void;
}

const STORAGE_KEY = 'tg_demo_state_v1';

function saveDemoState(chats: Chat[], messages: Message[], users: User[]) {
  try {
    // Avoid persisting ephemeral blob: URLs that expire across reloads if needed,
    // though keeping text/metadata is great.
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ chats, messages, users }));
  } catch {
    // ignore quota errors
  }
}

export const useChatStore = create<ChatState>((set, get) => ({
  users: DEMO_USERS,
  chats: DEMO_CHATS,
  messages: getDemoMessages(),
  activeChatId: 'chat-elena',
  searchQuery: '',
  chatSearchQuery: '',
  isChatSearchOpen: false,
  folderFilter: 'all',
  showArchived: false,
  typingByChat: {},
  selectedMessageIds: [],
  replyingTo: null,
  editingMessage: null,
  forwardingMessage: null,

  initStore: async (currentUserId, isDemo) => {
    if (isDemo) {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed.chats) && Array.isArray(parsed.messages)) {
            set({
              chats: parsed.chats,
              messages: parsed.messages,
              users: parsed.users || DEMO_USERS,
            });
            return;
          }
        } catch {
          // fallback to fresh demo data
        }
      }
      set({ users: DEMO_USERS, chats: DEMO_CHATS, messages: getDemoMessages() });
      return;
    }

    try {
      const [usersRes, chatsRes] = await Promise.all([
        apiRequest<{ users: User[] }>('/users'),
        apiRequest<{ chats: Chat[] }>('/chats'),
      ]);
      const chats = chatsRes.chats.length > 0 ? chatsRes.chats : DEMO_CHATS;
      const activeId = chats[0]?.id || null;
      let messages: Message[] = [];
      if (activeId) {
        const msgRes = await apiRequest<{ messages: Message[] }>(`/messages/${activeId}`);
        messages = msgRes.messages;
      }
      set({
        users: usersRes.users.length > 0 ? usersRes.users : DEMO_USERS,
        chats,
        messages,
        activeChatId: activeId,
      });

      const socket = getSocket();
      if (socket) {
        chats.forEach((c) => socket.emit('chat:join', c.id));
        socket.off('message:new');
        socket.on('message:new', (msg: Message) => {
          get().receiveSocketMessage(msg);
        });
        socket.off('typing:update');
        socket.on('typing:update', ({ chatId, userId, isTyping }) => {
          if (userId !== currentUserId) {
            get().setTyping(chatId, userId, isTyping);
          }
        });
        socket.off('user:status');
        socket.on('user:status', ({ userId, online, lastSeen }) => {
          set((s) => ({
            users: s.users.map((u) => (u.id === userId ? { ...u, online, lastSeen } : u)),
          }));
        });
      }
    } catch {
      set({ users: DEMO_USERS, chats: DEMO_CHATS, messages: getDemoMessages() });
    }
  },

  setActiveChat: (chatId) => {
    set((s) => ({
      activeChatId: chatId,
      selectedMessageIds: [],
      replyingTo: null,
      editingMessage: null,
      isChatSearchOpen: false,
      chatSearchQuery: '',
      chats: s.chats.map((c) => (c.id === chatId ? { ...c, unreadCount: 0 } : c)),
    }));
    const socket = getSocket();
    if (socket && chatId) {
      socket.emit('chat:join', chatId);
    }
  },

  setSearchQuery: (q) => set({ searchQuery: q }),
  setChatSearchQuery: (q) => set({ chatSearchQuery: q }),
  setChatSearchOpen: (open) => set({ isChatSearchOpen: open, chatSearchQuery: open ? get().chatSearchQuery : '' }),
  setFolderFilter: (folderFilter) => set({ folderFilter }),
  setShowArchived: (showArchived) => set({ showArchived }),

  sendMessage: ({ chatId, senderId, type = 'text', text = '', attachment, isDemo }) => {
    const { replyingTo, chats, messages, users } = get();
    const newMsg: Message = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      chatId,
      senderId,
      type,
      text,
      attachment,
      replyToId: replyingTo?.id,
      reactions: [],
      status: 'sent',
      createdAt: new Date().toISOString(),
    };

    const nextMessages = [...messages, newMsg];
    const nextChats = chats.map((c) =>
      c.id === chatId
        ? { ...c, lastMessageId: newMsg.id, updatedAt: newMsg.createdAt }
        : c
    );

    set({
      messages: nextMessages,
      chats: nextChats,
      replyingTo: null,
    });
    saveDemoState(nextChats, nextMessages, users);

    // Emit over socket if connected
    const socket = getSocket();
    if (socket && socket.connected) {
      socket.emit('message:send', newMsg);
    }
    if (!isDemo) {
      apiRequest('/messages', {
        method: 'POST',
        body: JSON.stringify(newMsg),
      }).catch(() => {});
    }

    // Mark delivered/read + simulate realistic reply in demo mode for private chats
    setTimeout(() => {
      set((s) => ({
        messages: s.messages.map((m) => (m.id === newMsg.id ? { ...m, status: 'read' } : m)),
      }));
    }, 700);

    const targetChat = chats.find((c) => c.id === chatId);
    if (isDemo && targetChat && targetChat.type === 'private') {
      const otherUserId = targetChat.participants.find((id) => id !== senderId);
      const otherUser = users.find((u) => u.id === otherUserId);
      if (otherUser && !otherUser.isBlocked && otherUser.online) {
        setTimeout(() => {
          get().setTyping(chatId, otherUser.id, true);
        }, 900);

        setTimeout(() => {
          get().setTyping(chatId, otherUser.id, false);
          const replies = [
            'Got it! Looks super clean 👌',
            'Nice, I just saw that come through!',
            'Sounds like a solid plan. Let’s ship it!',
            'Awesome, thanks for the update!',
          ];
          const replyMsg: Message = {
            id: `msg-${Date.now()}-reply`,
            chatId,
            senderId: otherUser.id,
            type: 'text',
            text:
              type === 'audio'
                ? 'Love this track! Added it to my playlist 🎧'
                : type === 'voice'
                  ? 'Just listened to your voice note — loud and clear!'
                  : replies[Math.floor(Math.random() * replies.length)],
            reactions: [],
            status: 'read',
            createdAt: new Date().toISOString(),
          };
          set((s) => {
            const updatedMsgs = [...s.messages, replyMsg];
            const updatedChats = s.chats.map((c) =>
              c.id === chatId
                ? {
                    ...c,
                    updatedAt: replyMsg.createdAt,
                    unreadCount: s.activeChatId === chatId ? 0 : c.unreadCount + 1,
                  }
                : c
            );
            saveDemoState(updatedChats, updatedMsgs, s.users);
            return { messages: updatedMsgs, chats: updatedChats };
          });
        }, 2300);
      }
    }
  },

  editMessage: (messageId, newText) => {
    set((s) => {
      const nextMessages = s.messages.map((m) =>
        m.id === messageId
          ? { ...m, text: newText, isEdited: true, updatedAt: new Date().toISOString() }
          : m
      );
      saveDemoState(s.chats, nextMessages, s.users);
      return { messages: nextMessages, editingMessage: null };
    });
  },

  deleteMessages: (messageIds) => {
    set((s) => {
      const nextMessages = s.messages.filter((m) => !messageIds.includes(m.id));
      saveDemoState(s.chats, nextMessages, s.users);
      return { messages: nextMessages, selectedMessageIds: [] };
    });
  },

  toggleReaction: (messageId, emoji, userId) => {
    set((s) => {
      const nextMessages = s.messages.map((m) => {
        if (m.id !== messageId) return m;
        const existing = m.reactions.find((r) => r.emoji === emoji);
        let nextReactions;
        if (existing) {
          const hasUser = existing.userIds.includes(userId);
          const updatedIds = hasUser
            ? existing.userIds.filter((id) => id !== userId)
            : [...existing.userIds, userId];
          nextReactions =
            updatedIds.length === 0
              ? m.reactions.filter((r) => r.emoji !== emoji)
              : m.reactions.map((r) => (r.emoji === emoji ? { ...r, userIds: updatedIds } : r));
        } else {
          nextReactions = [...m.reactions, { emoji, userIds: [userId] }];
        }
        return { ...m, reactions: nextReactions };
      });
      saveDemoState(s.chats, nextMessages, s.users);
      return { messages: nextMessages };
    });
  },

  pinMessage: (chatId, messageId) => {
    set((s) => {
      const nextChats = s.chats.map((c) =>
        c.id === chatId ? { ...c, pinnedMessageId: messageId ?? undefined } : c
      );
      const nextMessages = s.messages.map((m) =>
        m.chatId === chatId ? { ...m, isPinned: m.id === messageId } : m
      );
      saveDemoState(nextChats, nextMessages, s.users);
      return { chats: nextChats, messages: nextMessages };
    });
  },

  forwardMessageToChat: (targetChatId, senderId) => {
    const { forwardingMessage, users, chats, messages } = get();
    if (!forwardingMessage) return;
    const origSender = users.find((u) => u.id === forwardingMessage.senderId);
    const fwdMsg: Message = {
      id: `msg-${Date.now()}-fwd`,
      chatId: targetChatId,
      senderId,
      type: forwardingMessage.type,
      text: forwardingMessage.text,
      attachment: forwardingMessage.attachment,
      forwardedFrom: {
        fromName: origSender?.name || 'Unknown',
        fromChatId: forwardingMessage.chatId,
        originalDate: forwardingMessage.createdAt,
      },
      reactions: [],
      status: 'read',
      createdAt: new Date().toISOString(),
    };
    const nextMessages = [...messages, fwdMsg];
    const nextChats = chats.map((c) =>
      c.id === targetChatId ? { ...c, updatedAt: fwdMsg.createdAt } : c
    );
    set({
      messages: nextMessages,
      chats: nextChats,
      forwardingMessage: null,
      activeChatId: targetChatId,
    });
    saveDemoState(nextChats, nextMessages, users);
  },

  setReplyingTo: (replyingTo) => set({ replyingTo, editingMessage: null }),
  setEditingMessage: (editingMessage) => set({ editingMessage, replyingTo: null }),
  setForwardingMessage: (forwardingMessage) => set({ forwardingMessage }),

  toggleSelectMessage: (id) =>
    set((s) => ({
      selectedMessageIds: s.selectedMessageIds.includes(id)
        ? s.selectedMessageIds.filter((x) => x !== id)
        : [...s.selectedMessageIds, id],
    })),

  clearSelection: () => set({ selectedMessageIds: [] }),

  togglePinChat: (chatId) =>
    set((s) => {
      const nextChats = s.chats.map((c) =>
        c.id === chatId ? { ...c, isPinned: !c.isPinned } : c
      );
      saveDemoState(nextChats, s.messages, s.users);
      return { chats: nextChats };
    }),

  toggleMuteChat: (chatId) =>
    set((s) => {
      const nextChats = s.chats.map((c) =>
        c.id === chatId ? { ...c, isMuted: !c.isMuted } : c
      );
      saveDemoState(nextChats, s.messages, s.users);
      return { chats: nextChats };
    }),

  toggleArchiveChat: (chatId) =>
    set((s) => {
      const nextChats = s.chats.map((c) =>
        c.id === chatId ? { ...c, isArchived: !c.isArchived } : c
      );
      saveDemoState(nextChats, s.messages, s.users);
      return { chats: nextChats };
    }),

  clearChatHistory: (chatId) =>
    set((s) => {
      const nextMessages = s.messages.filter((m) => m.chatId !== chatId);
      saveDemoState(s.chats, nextMessages, s.users);
      return { messages: nextMessages };
    }),

  createGroupOrChannel: ({ type, title, description, username, memberIds, ownerId }) => {
    const participants = Array.from(new Set([ownerId, ...memberIds]));
    const newChat: Chat = {
      id: `chat-${Date.now()}`,
      type,
      title: title.trim(),
      description: description?.trim() || '',
      username: username?.trim().replace(/^@/, '') || '',
      avatarColor: pickAvatarColor(title),
      participants,
      members: participants.map((uid) => ({
        userId: uid,
        role: uid === ownerId ? 'owner' : 'member',
        joinedAt: new Date().toISOString(),
      })),
      subscriberCount: type === 'channel' ? participants.length : undefined,
      isPinned: false,
      isMuted: false,
      isArchived: false,
      unreadCount: 0,
      folder: type === 'group' ? 'groups' : 'channels',
      updatedAt: new Date().toISOString(),
    };

    const sysMsg: Message = {
      id: `msg-${Date.now()}-sys`,
      chatId: newChat.id,
      senderId: ownerId,
      type: 'system',
      text: type === 'channel' ? `Channel "${title}" created` : `Group "${title}" created`,
      reactions: [],
      status: 'read',
      createdAt: new Date().toISOString(),
    };

    set((s) => {
      const nextChats = [newChat, ...s.chats];
      const nextMessages = [...s.messages, sysMsg];
      saveDemoState(nextChats, nextMessages, s.users);
      return { chats: nextChats, messages: nextMessages, activeChatId: newChat.id };
    });

    return newChat;
  },

  openOrCreatePrivateChat: (targetUserId, currentUserId) => {
    const { chats, users } = get();
    const existing = chats.find(
      (c) =>
        c.type === 'private' &&
        c.participants.includes(targetUserId) &&
        c.participants.includes(currentUserId)
    );
    if (existing) {
      set({ activeChatId: existing.id });
      return existing;
    }

    const target = users.find((u) => u.id === targetUserId);
    const newChat: Chat = {
      id: `chat-${Date.now()}`,
      type: 'private',
      title: target?.name || 'New Chat',
      avatarColor: target?.avatarColor || pickAvatarColor(targetUserId),
      participants: [currentUserId, targetUserId],
      isPinned: false,
      isMuted: false,
      isArchived: false,
      unreadCount: 0,
      folder: 'personal',
      updatedAt: new Date().toISOString(),
    };

    set((s) => {
      const nextChats = [newChat, ...s.chats];
      saveDemoState(nextChats, s.messages, s.users);
      return { chats: nextChats, activeChatId: newChat.id };
    });
    return newChat;
  },

  addContact: ({ name, username, phone }) => {
    const newUser: User = {
      id: `user-${Date.now()}`,
      name: name.trim(),
      username: username.trim().replace(/^@/, '').toLowerCase(),
      phone: phone.trim(),
      bio: 'Hey there! I am using Telegram Web.',
      avatarColor: pickAvatarColor(name),
      online: true,
      lastSeen: new Date().toISOString(),
      isContact: true,
      isBlocked: false,
    };
    set((s) => {
      const nextUsers = [...s.users, newUser];
      saveDemoState(s.chats, s.messages, nextUsers);
      return { users: nextUsers };
    });
    return newUser;
  },

  toggleBlockUser: (userId) =>
    set((s) => {
      const nextUsers = s.users.map((u) =>
        u.id === userId ? { ...u, isBlocked: !u.isBlocked } : u
      );
      saveDemoState(s.chats, s.messages, nextUsers);
      return { users: nextUsers };
    }),

  removeMemberFromGroup: (chatId, userId) =>
    set((s) => {
      const nextChats = s.chats.map((c) =>
        c.id === chatId
          ? {
              ...c,
              participants: c.participants.filter((id) => id !== userId),
              members: c.members?.filter((m) => m.userId !== userId),
            }
          : c
      );
      saveDemoState(nextChats, s.messages, s.users);
      return { chats: nextChats };
    }),

  addMemberToGroup: (chatId, userId) =>
    set((s) => {
      const nextChats = s.chats.map((c) => {
        if (c.id !== chatId || c.participants.includes(userId)) return c;
        return {
          ...c,
          participants: [...c.participants, userId],
          members: [
            ...(c.members || []),
            { userId, role: 'member' as const, joinedAt: new Date().toISOString() },
          ],
        };
      });
      saveDemoState(nextChats, s.messages, s.users);
      return { chats: nextChats };
    }),

  setTyping: (chatId, userId, isTyping) =>
    set((s) => {
      const current = s.typingByChat[chatId] || [];
      const next = isTyping
        ? Array.from(new Set([...current, userId]))
        : current.filter((id) => id !== userId);
      return { typingByChat: { ...s.typingByChat, [chatId]: next } };
    }),

  receiveSocketMessage: (msg) =>
    set((s) => {
      if (s.messages.some((m) => m.id === msg.id)) return s;
      const nextMessages = [...s.messages, msg];
      const nextChats = s.chats.map((c) =>
        c.id === msg.chatId
          ? {
              ...c,
              updatedAt: msg.createdAt,
              unreadCount: s.activeChatId === msg.chatId ? 0 : c.unreadCount + 1,
            }
          : c
      );
      return { messages: nextMessages, chats: nextChats };
    }),
}));
