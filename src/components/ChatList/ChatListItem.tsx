import React, { useState } from 'react';
import {
  Check,
  CheckCheck,
  Pin,
  VolumeX,
  BadgeCheck,
  Archive,
  Volume2,
} from 'lucide-react';
import { Chat, Message, User } from '../../types';
import { Avatar } from '../Common/Avatar';
import { formatChatListTime } from '../../utils/formatters';

interface ChatListItemProps {
  chat: Chat;
  otherUser?: User;
  lastMessage?: Message;
  currentUserId: string;
  isActive: boolean;
  isTyping: boolean;
  onSelect: () => void;
  onTogglePin: () => void;
  onToggleMute: () => void;
  onToggleArchive: () => void;
}

export const ChatListItem: React.FC<ChatListItemProps> = ({
  chat,
  otherUser,
  lastMessage,
  currentUserId,
  isActive,
  isTyping,
  onSelect,
  onTogglePin,
  onToggleMute,
  onToggleArchive,
}) => {
  const [contextPos, setContextPos] = useState<{ x: number; y: number } | null>(null);

  const isSaved = chat.type === 'saved';
  const displayName = isSaved ? 'Saved Messages' : otherUser?.name || chat.title;
  const isOnline = chat.type === 'private' ? Boolean(otherUser?.online) : false;
  const isOutgoing = lastMessage?.senderId === currentUserId;

  const getPreviewText = () => {
    if (isTyping) return 'typing...';
    if (!lastMessage) return chat.description || 'No messages yet';
    if (lastMessage.type === 'image') return '📷 Photo';
    if (lastMessage.type === 'video') return '🎥 Video';
    if (lastMessage.type === 'voice') return '🎤 Voice message';
    if (lastMessage.type === 'audio') {
      return `🎵 ${lastMessage.attachment?.title || lastMessage.attachment?.name || 'Audio'}`;
    }
    if (lastMessage.type === 'document') {
      return `📄 ${lastMessage.attachment?.name || 'Document'}`;
    }
    return lastMessage.text;
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    setContextPos({ x: e.clientX, y: e.clientY });
  };

  return (
    <>
      <div
        onClick={onSelect}
        onContextMenu={handleContextMenu}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && onSelect()}
        className={`group flex items-center gap-3 px-3 py-2.5 mx-1.5 rounded-xl cursor-pointer transition-colors select-none ${
          isActive
            ? 'bg-tg-blue text-white'
            : 'hover:bg-black/[0.04] dark:hover:bg-white/[0.05] text-tg-text-primary dark:text-white'
        }`}
      >
        <Avatar
          name={displayName}
          src={otherUser?.avatar || chat.avatar}
          color={otherUser?.avatarColor || chat.avatarColor}
          size="md"
          online={isOnline}
          isSaved={isSaved}
        />

        <div className="flex-1 min-w-0">
          {/* Top row */}
          <div className="flex items-center justify-between gap-1">
            <div className="flex items-center gap-1 min-w-0">
              <span className="font-semibold text-[14.5px] truncate">{displayName}</span>
              {chat.isVerified && (
                <BadgeCheck
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-white' : 'text-tg-blue'
                  }`}
                />
              )}
              {chat.isMuted && (
                <VolumeX
                  className={`w-3.5 h-3.5 shrink-0 ${
                    isActive ? 'text-white/75' : 'text-tg-text-secondary/70 dark:text-tg-text-dark-secondary'
                  }`}
                />
              )}
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {isOutgoing && lastMessage && (
                <span className={isActive ? 'text-white/90' : 'text-tg-blue'}>
                  {lastMessage.status === 'read' ? (
                    <CheckCheck className="w-3.5 h-3.5" />
                  ) : (
                    <Check className="w-3.5 h-3.5" />
                  )}
                </span>
              )}
              <span
                className={`text-[11.5px] ${
                  isActive
                    ? 'text-white/85'
                    : 'text-tg-text-secondary dark:text-tg-text-dark-secondary'
                }`}
              >
                {lastMessage ? formatChatListTime(lastMessage.createdAt) : ''}
              </span>
            </div>
          </div>

          {/* Bottom row */}
          <div className="flex items-center justify-between gap-2 mt-0.5">
            <p
              className={`text-[13.5px] truncate ${
                isTyping
                  ? isActive
                    ? 'text-white font-medium'
                    : 'text-tg-blue font-medium'
                  : isActive
                    ? 'text-white/85'
                    : 'text-tg-text-secondary dark:text-tg-text-dark-secondary'
              }`}
            >
              {getPreviewText()}
            </p>

            <div className="flex items-center gap-1.5 shrink-0">
              {chat.unreadCount > 0 ? (
                <span
                  className={`min-w-[20px] h-5 px-1.5 rounded-full text-[11.5px] font-semibold flex items-center justify-center ${
                    isActive
                      ? 'bg-white text-tg-blue'
                      : chat.isMuted
                        ? 'bg-[#C4C9CC] dark:bg-[#484848] text-white'
                        : 'bg-tg-blue text-white'
                  }`}
                >
                  {chat.unreadCount}
                </span>
              ) : (
                chat.isPinned && (
                  <Pin
                    className={`w-3.5 h-3.5 rotate-45 ${
                      isActive
                        ? 'text-white/80'
                        : 'text-tg-text-secondary/70 dark:text-tg-text-dark-secondary'
                    }`}
                  />
                )
              )}
            </div>
          </div>
        </div>
      </div>

      {contextPos && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setContextPos(null)} />
          <div
            style={{ top: contextPos.y, left: contextPos.x }}
            className="fixed z-50 w-44 bg-white dark:bg-tg-bg-dark rounded-xl shadow-tg-menu border border-tg-border-light dark:border-tg-border-dark py-1.5 animate-tg-pop"
          >
            <button
              onClick={() => {
                onTogglePin();
                setContextPos(null);
              }}
              className="w-full flex items-center gap-3 px-3.5 py-2 text-[13.5px] hover:bg-black/5 dark:hover:bg-white/5 text-tg-text-primary dark:text-white"
            >
              <Pin className="w-4 h-4 text-tg-text-secondary" />
              {chat.isPinned ? 'Unpin' : 'Pin to top'}
            </button>
            <button
              onClick={() => {
                onToggleMute();
                setContextPos(null);
              }}
              className="w-full flex items-center gap-3 px-3.5 py-2 text-[13.5px] hover:bg-black/5 dark:hover:bg-white/5 text-tg-text-primary dark:text-white"
            >
              {chat.isMuted ? (
                <Volume2 className="w-4 h-4 text-tg-text-secondary" />
              ) : (
                <VolumeX className="w-4 h-4 text-tg-text-secondary" />
              )}
              {chat.isMuted ? 'Unmute' : 'Mute notifications'}
            </button>
            <button
              onClick={() => {
                onToggleArchive();
                setContextPos(null);
              }}
              className="w-full flex items-center gap-3 px-3.5 py-2 text-[13.5px] hover:bg-black/5 dark:hover:bg-white/5 text-tg-text-primary dark:text-white"
            >
              <Archive className="w-4 h-4 text-tg-text-secondary" />
              {chat.isArchived ? 'Unarchive' : 'Archive chat'}
            </button>
          </div>
        </>
      )}
    </>
  );
};
