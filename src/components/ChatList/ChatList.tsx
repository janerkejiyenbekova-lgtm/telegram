import React, { useMemo } from 'react';
import { Archive, ArrowLeft } from 'lucide-react';
import { useChatStore } from '../../store/useChatStore';
import { useAuthStore } from '../../store/useAuthStore';
import { useUIStore } from '../../store/useUIStore';
import { ChatListItem } from './ChatListItem';

export const ChatList: React.FC = () => {
  const { currentUser } = useAuthStore();
  const {
    chats,
    users,
    messages,
    activeChatId,
    searchQuery,
    folderFilter,
    showArchived,
    typingByChat,
    setActiveChat,
    setShowArchived,
    togglePinChat,
    toggleMuteChat,
    toggleArchiveChat,
  } = useChatStore();
  const { setMobileChatOpen } = useUIStore();

  const archivedCount = useMemo(() => chats.filter((c) => c.isArchived).length, [chats]);

  const filteredChats = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return chats
      .filter((c) => (showArchived ? c.isArchived : !c.isArchived))
      .filter((c) => {
        if (showArchived || folderFilter === 'all') return true;
        if (folderFilter === 'personal') return c.type === 'private' || c.type === 'saved';
        if (folderFilter === 'groups') return c.type === 'group';
        if (folderFilter === 'channels') return c.type === 'channel';
        return true;
      })
      .filter((c) => {
        if (!q) return true;
        const otherId = c.participants.find((id) => id !== currentUser?.id);
        const other = users.find((u) => u.id === otherId);
        const titleMatch = c.title.toLowerCase().includes(q) || other?.name.toLowerCase().includes(q);
        const msgMatch = messages.some(
          (m) => m.chatId === c.id && m.text.toLowerCase().includes(q)
        );
        return titleMatch || msgMatch;
      })
      .sort((a, b) => {
        if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      });
  }, [chats, users, messages, searchQuery, folderFilter, showArchived, currentUser?.id]);

  return (
    <div className="flex-1 overflow-y-auto py-1">
      {showArchived ? (
        <button
          onClick={() => setShowArchived(false)}
          className="w-full flex items-center gap-3 px-4 py-2.5 text-tg-blue hover:bg-black/5 dark:hover:bg-white/5 text-[14px] font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to All Chats
        </button>
      ) : (
        archivedCount > 0 &&
        !searchQuery && (
          <button
            onClick={() => setShowArchived(true)}
            className="w-[calc(100%-12px)] mx-1.5 flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-black/[0.04] dark:hover:bg-white/[0.05] transition text-left"
          >
            <div className="w-[46px] h-[46px] rounded-full bg-[#A2ACB4] dark:bg-[#3A3A3C] flex items-center justify-center text-white shrink-0">
              <Archive className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[14.5px] text-tg-text-primary dark:text-white">
                  Archived Chats
                </span>
                <span className="text-[11.5px] px-1.5 py-0.5 rounded-full bg-[#C4C9CC] dark:bg-[#484848] text-white font-semibold">
                  {archivedCount}
                </span>
              </div>
              <p className="text-[13px] text-tg-text-secondary dark:text-tg-text-dark-secondary truncate">
                Tap to view archived conversations
              </p>
            </div>
          </button>
        )
      )}

      {filteredChats.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
          <p className="text-[14px] font-medium text-tg-text-secondary dark:text-tg-text-dark-secondary">
            {searchQuery ? 'No chats or messages found' : 'No chats in this folder'}
          </p>
        </div>
      ) : (
        filteredChats.map((chat) => {
          const otherId = chat.participants.find((id) => id !== currentUser?.id);
          const otherUser =
            chat.type === 'private' ? users.find((u) => u.id === otherId) : undefined;
          const chatMessages = messages.filter((m) => m.chatId === chat.id);
          const lastMessage = chatMessages[chatMessages.length - 1];
          const isTyping = (typingByChat[chat.id] || []).length > 0;

          return (
            <ChatListItem
              key={chat.id}
              chat={chat}
              otherUser={otherUser}
              lastMessage={lastMessage}
              currentUserId={currentUser?.id || 'user-me'}
              isActive={chat.id === activeChatId}
              isTyping={isTyping}
              onSelect={() => {
                setActiveChat(chat.id);
                setMobileChatOpen(true);
              }}
              onTogglePin={() => togglePinChat(chat.id)}
              onToggleMute={() => toggleMuteChat(chat.id)}
              onToggleArchive={() => toggleArchiveChat(chat.id)}
            />
          );
        })
      )}
    </div>
  );
};
