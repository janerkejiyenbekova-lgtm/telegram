import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, Pin, Search, X, MessageSquare } from 'lucide-react';
import { useChatStore } from '../../store/useChatStore';
import { useAuthStore } from '../../store/useAuthStore';
import { useUIStore } from '../../store/useUIStore';
import { formatDateSeparator } from '../../utils/formatters';
import { ChatHeader } from './ChatHeader';
import { MessageBubble } from '../MessageBubble/MessageBubble';
import { MessageInput } from '../MessageInput/MessageInput';

export const ChatWindow: React.FC = () => {
  const { currentUser } = useAuthStore();
  const {
    chats,
    users,
    messages,
    activeChatId,
    isChatSearchOpen,
    chatSearchQuery,
    setChatSearchQuery,
    setChatSearchOpen,
    typingByChat,
    selectedMessageIds,
    setReplyingTo,
    setEditingMessage,
    setForwardingMessage,
    deleteMessages,
    pinMessage,
    toggleReaction,
    toggleSelectMessage,
  } = useChatStore();
  const { darkMode, openModal, mobileChatOpen } = useUIStore();

  const scrollRef = useRef<HTMLDivElement>(null);
  const [showScrollBottom, setShowScrollBottom] = useState(false);

  const activeChat = chats.find((c) => c.id === activeChatId);

  const chatMessages = useMemo(() => {
    if (!activeChat) return [];
    const list = messages.filter((m) => m.chatId === activeChat.id);
    if (chatSearchQuery.trim()) {
      const q = chatSearchQuery.toLowerCase();
      return list.filter(
        (m) =>
          m.text.toLowerCase().includes(q) ||
          m.attachment?.name.toLowerCase().includes(q)
      );
    }
    return list;
  }, [messages, activeChat, chatSearchQuery]);

  const scrollToBottom = (smooth = true) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: smooth ? 'smooth' : 'auto' });
  };

  useEffect(() => {
    scrollToBottom(false);
  }, [activeChatId, chatMessages.length]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const distFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBottom(distFromBottom > 180);
  };

  if (!activeChat) {
    return (
      <main
        className={`flex-1 flex flex-col items-center justify-center ${
          darkMode ? 'tg-wallpaper-dark' : 'tg-wallpaper-light'
        } ${mobileChatOpen ? 'flex' : 'hidden md:flex'}`}
      >
        <div className="px-5 py-2.5 rounded-full bg-black/25 text-white text-[14px] font-medium backdrop-blur-sm flex items-center gap-2">
          <MessageSquare className="w-4 h-4" />
          Select a chat to start messaging
        </div>
      </main>
    );
  }

  const otherUserId = activeChat.participants.find((id) => id !== currentUser?.id);
  const otherUser =
    activeChat.type === 'private' ? users.find((u) => u.id === otherUserId) : undefined;

  const typingUserIds = typingByChat[activeChat.id] || [];
  const typingNames = typingUserIds
    .map((id) => users.find((u) => u.id === id)?.name.split(' ')[0])
    .filter(Boolean) as string[];

  const pinnedMsg = activeChat.pinnedMessageId
    ? messages.find((m) => m.id === activeChat.pinnedMessageId)
    : undefined;

  const isChannelReadOnly =
    activeChat.type === 'channel' &&
    !activeChat.members?.some(
      (m) => m.userId === currentUser?.id && (m.role === 'owner' || m.role === 'admin')
    );

  return (
    <main
      className={`relative flex-1 flex flex-col h-full min-w-0 ${
        darkMode ? 'tg-wallpaper-dark' : 'tg-wallpaper-light'
      } ${mobileChatOpen ? 'flex' : 'hidden md:flex'}`}
    >
      <ChatHeader chat={activeChat} otherUser={otherUser} typingNames={typingNames} />

      {/* Search in Conversation Bar */}
      {isChatSearchOpen && (
        <div className="px-4 py-2 bg-white dark:bg-tg-bg-dark border-b border-tg-border-light dark:border-tg-border-dark flex items-center gap-2 z-10">
          <Search className="w-4 h-4 text-tg-text-secondary" />
          <input
            type="text"
            autoFocus
            value={chatSearchQuery}
            onChange={(e) => setChatSearchQuery(e.target.value)}
            placeholder="Search messages in this chat..."
            className="flex-1 bg-transparent text-[14px] text-tg-text-primary dark:text-white focus:outline-none"
          />
          <button
            onClick={() => setChatSearchOpen(false)}
            className="p-1 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-tg-text-secondary"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Pinned Message Banner */}
      {pinnedMsg && (
        <div className="px-4 py-2 bg-white/95 dark:bg-tg-bg-dark/95 backdrop-blur-sm border-b border-tg-border-light dark:border-tg-border-dark flex items-center justify-between gap-3 z-10">
          <div className="flex items-center gap-2.5 min-w-0">
            <Pin className="w-4 h-4 text-tg-blue shrink-0" />
            <div className="min-w-0 border-l-2 border-tg-blue pl-2.5">
              <div className="text-[12px] font-semibold text-tg-blue">Pinned Message</div>
              <div className="text-[12.5px] text-tg-text-secondary dark:text-tg-text-dark-secondary truncate">
                {pinnedMsg.text || pinnedMsg.attachment?.name || pinnedMsg.type}
              </div>
            </div>
          </div>
          <button
            onClick={() => pinMessage(activeChat.id, null)}
            className="p-1 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-tg-text-secondary"
            title="Unpin"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Messages Area */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto py-3"
      >
        <div className="max-w-[780px] mx-auto flex flex-col justify-end min-h-full">
          {chatMessages.length === 0 ? (
            <div className="flex flex-col items-center justify-center my-auto py-12">
              <div className="px-4 py-2 rounded-2xl bg-black/25 text-white text-[13.5px] backdrop-blur-sm">
                {chatSearchQuery ? 'No matching messages' : 'No messages here yet. Say hello!'}
              </div>
            </div>
          ) : (
            chatMessages.map((msg, idx) => {
              const prev = chatMessages[idx - 1];
              const next = chatMessages[idx + 1];
              const showDate =
                !prev ||
                new Date(prev.createdAt).toDateString() !==
                  new Date(msg.createdAt).toDateString();
              const showTail =
                !next ||
                next.senderId !== msg.senderId ||
                new Date(next.createdAt).getTime() - new Date(msg.createdAt).getTime() >
                  120000;

              const sender = users.find((u) => u.id === msg.senderId);
              const repliedMsg = msg.replyToId
                ? messages.find((m) => m.id === msg.replyToId)
                : undefined;
              const repliedSender = repliedMsg
                ? users.find((u) => u.id === repliedMsg.senderId)
                : undefined;

              return (
                <React.Fragment key={msg.id}>
                  {showDate && (
                    <div className="flex justify-center my-3 sticky top-2 z-10">
                      <span className="px-3 py-0.5 rounded-full bg-black/25 text-white text-[12px] font-medium backdrop-blur-sm">
                        {formatDateSeparator(msg.createdAt)}
                      </span>
                    </div>
                  )}

                  <MessageBubble
                    message={msg}
                    sender={sender}
                    repliedMessage={repliedMsg}
                    repliedSender={repliedSender}
                    isOutgoing={msg.senderId === currentUser?.id}
                    isGroup={activeChat.type === 'group' || activeChat.type === 'channel'}
                    showTail={showTail}
                    currentUserId={currentUser?.id || 'user-me'}
                    isSelected={selectedMessageIds.includes(msg.id)}
                    selectionMode={selectedMessageIds.length > 0}
                    onReply={() => setReplyingTo(msg)}
                    onForward={() => {
                      setForwardingMessage(msg);
                      openModal('forward');
                    }}
                    onEdit={() => setEditingMessage(msg)}
                    onDelete={() => deleteMessages([msg.id])}
                    onPin={() =>
                      pinMessage(activeChat.id, msg.isPinned ? null : msg.id)
                    }
                    onToggleReaction={(emoji) =>
                      toggleReaction(msg.id, emoji, currentUser?.id || 'user-me')
                    }
                    onToggleSelect={() => toggleSelectMessage(msg.id)}
                    onOpenSenderProfile={() =>
                      sender && openModal('userProfile', sender.id)
                    }
                  />
                </React.Fragment>
              );
            })
          )}

          {/* Typing Indicator Bubble */}
          {typingNames.length > 0 && (
            <div className="flex items-center gap-2 px-4 py-1.5">
              <div className="bg-white dark:bg-tg-bubble-in-dark rounded-2xl px-3.5 py-2.5 shadow-tg-bubble flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-tg-text-secondary tg-typing-dot" />
                <span className="w-1.5 h-1.5 rounded-full bg-tg-text-secondary tg-typing-dot" />
                <span className="w-1.5 h-1.5 rounded-full bg-tg-text-secondary tg-typing-dot" />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Scroll to Bottom Button */}
      {showScrollBottom && (
        <button
          onClick={() => scrollToBottom(true)}
          className="absolute right-5 bottom-20 z-20 w-10 h-10 rounded-full bg-white dark:bg-tg-bg-dark shadow-tg-menu border border-tg-border-light dark:border-tg-border-dark flex items-center justify-center text-tg-text-secondary hover:text-tg-blue transition"
          title="Scroll to bottom"
        >
          <ArrowDown className="w-5 h-5" />
        </button>
      )}

      <MessageInput
        chatId={activeChat.id}
        isChannelReadOnly={isChannelReadOnly}
        isBlocked={Boolean(otherUser?.isBlocked)}
      />
    </main>
  );
};
