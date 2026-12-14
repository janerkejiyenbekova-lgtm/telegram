import React, { useState } from 'react';
import { X, Search, Forward } from 'lucide-react';
import { useUIStore } from '../../store/useUIStore';
import { useChatStore } from '../../store/useChatStore';
import { useAuthStore } from '../../store/useAuthStore';
import { Avatar } from '../Common/Avatar';

export const ForwardModal: React.FC = () => {
  const { activeModal, openModal, setMobileChatOpen } = useUIStore();
  const { chats, users, forwardingMessage, forwardMessageToChat, setForwardingMessage } =
    useChatStore();
  const { currentUser } = useAuthStore();
  const [query, setQuery] = useState('');

  if (activeModal !== 'forward' || !forwardingMessage || !currentUser) return null;

  const filtered = chats.filter((c) =>
    c.title.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-sm bg-white dark:bg-tg-bg-dark rounded-2xl shadow-tg-modal border border-tg-border-light dark:border-tg-border-dark overflow-hidden flex flex-col max-h-[75vh] animate-tg-pop">
        <div className="flex items-center justify-between px-4 py-3 border-b border-tg-border-light dark:border-tg-border-dark">
          <div className="flex items-center gap-2 font-semibold text-[15px] text-tg-text-primary dark:text-white">
            <Forward className="w-4 h-4 text-tg-blue" />
            Forward to...
          </div>
          <button
            onClick={() => {
              setForwardingMessage(null);
              openModal(null);
            }}
            className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-tg-text-secondary"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-2.5 border-b border-tg-border-light dark:border-tg-border-dark">
          <div className="relative">
            <Search className="w-4 h-4 text-tg-text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search chats..."
              className="w-full h-9 pl-9 pr-3 rounded-full bg-[#F4F4F5] dark:bg-[#2C2C2E] text-[13.5px] text-tg-text-primary dark:text-white focus:outline-none"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-1.5 space-y-0.5">
          {filtered.map((c) => {
            const otherId = c.participants.find((id) => id !== currentUser.id);
            const other = c.type === 'private' ? users.find((u) => u.id === otherId) : undefined;
            return (
              <button
                key={c.id}
                onClick={() => {
                  forwardMessageToChat(c.id, currentUser.id);
                  setMobileChatOpen(true);
                  openModal(null);
                }}
                className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 text-left transition"
              >
                <Avatar
                  name={other?.name || c.title}
                  color={other?.avatarColor || c.avatarColor}
                  size="sm"
                  isSaved={c.type === 'saved'}
                />
                <span className="font-medium text-[14px] text-tg-text-primary dark:text-white truncate">
                  {c.type === 'saved' ? 'Saved Messages' : other?.name || c.title}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
