import React, { useState } from 'react';
import {
  ArrowLeft,
  Phone,
  Video,
  Search,
  MoreVertical,
  PanelRight,
  Trash2,
  Forward,
  X,
  VolumeX,
  Volume2,
  Pin,
  Eraser,
  Music,
  BadgeCheck,
} from 'lucide-react';
import { Chat, User } from '../../types';
import { Avatar } from '../Common/Avatar';
import { formatLastSeen } from '../../utils/formatters';
import { useUIStore } from '../../store/useUIStore';
import { useChatStore } from '../../store/useChatStore';

interface ChatHeaderProps {
  chat: Chat;
  otherUser?: User;
  typingNames: string[];
}

export const ChatHeader: React.FC<ChatHeaderProps> = ({ chat, otherUser, typingNames }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const {
    setMobileChatOpen,
    isRightPanelOpen,
    setRightPanelOpen,
    startCall,
    openModal,
  } = useUIStore();
  const {
    isChatSearchOpen,
    setChatSearchOpen,
    selectedMessageIds,
    clearSelection,
    deleteMessages,
    messages,
    setForwardingMessage,
    toggleMuteChat,
    togglePinChat,
    clearChatHistory,
  } = useChatStore();

  const isSaved = chat.type === 'saved';
  const displayName = isSaved ? 'Saved Messages' : otherUser?.name || chat.title;

  const getSubtitle = () => {
    if (typingNames.length > 0) {
      return `${typingNames.join(', ')} typing...`;
    }
    if (isSaved) return 'Your personal cloud storage';
    if (chat.type === 'private' && otherUser) {
      return formatLastSeen(otherUser.lastSeen, otherUser.online);
    }
    if (chat.type === 'group') {
      return `${chat.participants.length} members`;
    }
    if (chat.type === 'channel') {
      return `${(chat.subscriberCount || chat.participants.length).toLocaleString()} subscribers`;
    }
    return '';
  };

  if (selectedMessageIds.length > 0) {
    const firstSelected = messages.find((m) => m.id === selectedMessageIds[0]);
    return (
      <header className="h-[56px] px-4 bg-white dark:bg-tg-bg-dark border-b border-tg-border-light dark:border-tg-border-dark flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={clearSelection}
            className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-tg-text-secondary"
          >
            <X className="w-5 h-5" />
          </button>
          <span className="font-semibold text-[15px] text-tg-text-primary dark:text-white">
            {selectedMessageIds.length} selected
          </span>
        </div>

        <div className="flex items-center gap-2">
          {firstSelected && (
            <button
              onClick={() => {
                setForwardingMessage(firstSelected);
                openModal('forward');
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-tg-blue/10 text-tg-blue hover:bg-tg-blue/20 text-[13px] font-semibold"
            >
              <Forward className="w-4 h-4" />
              Forward
            </button>
          )}
          <button
            onClick={() => deleteMessages(selectedMessageIds)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 text-[13px] font-semibold"
          >
            <Trash2 className="w-4 h-4" />
            Delete
          </button>
        </div>
      </header>
    );
  }

  return (
    <header className="h-[56px] px-3 md:px-4 bg-white dark:bg-tg-bg-dark border-b border-tg-border-light dark:border-tg-border-dark flex items-center justify-between shrink-0 z-20">
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          onClick={() => setMobileChatOpen(false)}
          className="md:hidden p-2 -ml-1 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-tg-text-secondary"
          aria-label="Back to chats"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div
          onClick={() => setRightPanelOpen(!isRightPanelOpen, 'info')}
          className="flex items-center gap-3 min-w-0 cursor-pointer"
        >
          <Avatar
            name={displayName}
            src={otherUser?.avatar || chat.avatar}
            color={otherUser?.avatarColor || chat.avatarColor}
            size="sm"
            online={chat.type === 'private' && Boolean(otherUser?.online)}
            isSaved={isSaved}
          />
          <div className="min-w-0">
            <div className="flex items-center gap-1">
              <h2 className="font-semibold text-[15px] text-tg-text-primary dark:text-white truncate leading-tight">
                {displayName}
              </h2>
              {chat.isVerified && <BadgeCheck className="w-4 h-4 text-tg-blue shrink-0" />}
            </div>
            <p
              className={`text-[12.5px] truncate leading-tight mt-0.5 ${
                typingNames.length > 0 || (chat.type === 'private' && otherUser?.online)
                  ? 'text-tg-blue font-medium'
                  : 'text-tg-text-secondary dark:text-tg-text-dark-secondary'
              }`}
            >
              {getSubtitle()}
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-0.5 shrink-0">
        {chat.type === 'private' && (
          <>
            <button
              onClick={() => startCall(chat.id, 'voice')}
              className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-tg-text-secondary dark:text-tg-text-dark-secondary transition"
              title="Voice Call"
            >
              <Phone className="w-5 h-5" />
            </button>
            <button
              onClick={() => startCall(chat.id, 'video')}
              className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-tg-text-secondary dark:text-tg-text-dark-secondary transition"
              title="Video Call"
            >
              <Video className="w-5 h-5" />
            </button>
          </>
        )}

        <button
          onClick={() => setChatSearchOpen(!isChatSearchOpen)}
          className={`p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition ${
            isChatSearchOpen
              ? 'text-tg-blue bg-tg-blue/10'
              : 'text-tg-text-secondary dark:text-tg-text-dark-secondary'
          }`}
          title="Search in conversation"
        >
          <Search className="w-5 h-5" />
        </button>

        <button
          onClick={() => setRightPanelOpen(!isRightPanelOpen, 'info')}
          className={`hidden sm:flex p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition ${
            isRightPanelOpen
              ? 'text-tg-blue bg-tg-blue/10'
              : 'text-tg-text-secondary dark:text-tg-text-dark-secondary'
          }`}
          title="Chat Info"
        >
          <PanelRight className="w-5 h-5" />
        </button>

        <div className="relative">
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-tg-text-secondary dark:text-tg-text-dark-secondary transition"
            title="More options"
          >
            <MoreVertical className="w-5 h-5" />
          </button>

          {menuOpen && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 top-11 z-40 w-52 bg-white dark:bg-tg-bg-dark rounded-2xl shadow-tg-modal border border-tg-border-light dark:border-tg-border-dark py-1.5 animate-tg-pop">
                <button
                  onClick={() => {
                    setRightPanelOpen(true, 'info');
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2 text-[13.5px] hover:bg-black/5 dark:hover:bg-white/5 text-tg-text-primary dark:text-white"
                >
                  <PanelRight className="w-4 h-4 text-tg-text-secondary" />
                  View Info & Media
                </button>
                <button
                  onClick={() => {
                    openModal('fullMusic');
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2 text-[13.5px] hover:bg-black/5 dark:hover:bg-white/5 text-tg-text-primary dark:text-white"
                >
                  <Music className="w-4 h-4 text-tg-text-secondary" />
                  Open Music Player
                </button>
                <button
                  onClick={() => {
                    toggleMuteChat(chat.id);
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2 text-[13.5px] hover:bg-black/5 dark:hover:bg-white/5 text-tg-text-primary dark:text-white"
                >
                  {chat.isMuted ? (
                    <Volume2 className="w-4 h-4 text-tg-text-secondary" />
                  ) : (
                    <VolumeX className="w-4 h-4 text-tg-text-secondary" />
                  )}
                  {chat.isMuted ? 'Unmute' : 'Mute Notifications'}
                </button>
                <button
                  onClick={() => {
                    togglePinChat(chat.id);
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2 text-[13.5px] hover:bg-black/5 dark:hover:bg-white/5 text-tg-text-primary dark:text-white"
                >
                  <Pin className="w-4 h-4 text-tg-text-secondary" />
                  {chat.isPinned ? 'Unpin Chat' : 'Pin Chat'}
                </button>
                <button
                  onClick={() => {
                    clearChatHistory(chat.id);
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2 text-[13.5px] hover:bg-black/5 dark:hover:bg-white/5 text-red-500"
                >
                  <Eraser className="w-4 h-4" />
                  Clear History
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
