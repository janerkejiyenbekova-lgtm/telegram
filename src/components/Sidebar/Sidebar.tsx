import React, { useState } from 'react';
import { Menu, Search, X, Edit, Users, Megaphone, UserPlus } from 'lucide-react';
import { useChatStore } from '../../store/useChatStore';
import { useUIStore } from '../../store/useUIStore';
import { ChatList } from '../ChatList/ChatList';
import { MiniPlayer } from '../MusicPlayer/MiniPlayer';

export const Sidebar: React.FC = () => {
  const { searchQuery, setSearchQuery, folderFilter, setFolderFilter, chats } = useChatStore();
  const { setMainMenuOpen, openModal, mobileChatOpen } = useUIStore();
  const [composeOpen, setComposeOpen] = useState(false);

  const unreadAll = chats
    .filter((c) => !c.isArchived)
    .reduce((acc, c) => acc + c.unreadCount, 0);

  const folders: Array<{ id: 'all' | 'personal' | 'groups' | 'channels'; label: string }> = [
    { id: 'all', label: 'All Chats' },
    { id: 'personal', label: 'Personal' },
    { id: 'groups', label: 'Groups' },
    { id: 'channels', label: 'Channels' },
  ];

  return (
    <aside
      className={`relative flex flex-col h-full bg-white dark:bg-tg-bg-dark border-r border-tg-border-light dark:border-tg-border-dark w-full md:w-[350px] md:min-w-[350px] md:max-w-[350px] shrink-0 ${
        mobileChatOpen ? 'hidden md:flex' : 'flex'
      }`}
    >
      {/* Top Bar */}
      <div className="flex items-center gap-2.5 px-3 pt-2.5 pb-2">
        <button
          onClick={() => setMainMenuOpen(true)}
          className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-tg-text-secondary dark:text-tg-text-dark-secondary transition"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="relative flex-1">
          <Search className="w-4 h-4 text-tg-text-secondary dark:text-tg-text-dark-secondary absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search"
            className="w-full h-9 pl-9 pr-8 rounded-full bg-[#F4F4F5] dark:bg-[#2C2C2E] text-[14px] text-tg-text-primary dark:text-white placeholder:text-tg-text-secondary dark:placeholder:text-tg-text-dark-secondary focus:outline-none focus:ring-2 focus:ring-tg-blue/60 transition"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full hover:bg-black/10 text-tg-text-secondary"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Folder Tabs */}
      <div className="flex items-center gap-1 px-3 border-b border-tg-border-light dark:border-tg-border-dark overflow-x-auto no-scrollbar">
        {folders.map((f) => {
          const active = folderFilter === f.id;
          return (
            <button
              key={f.id}
              onClick={() => setFolderFilter(f.id)}
              className={`relative px-3 py-2 text-[13px] font-semibold whitespace-nowrap transition-colors ${
                active
                  ? 'text-tg-blue'
                  : 'text-tg-text-secondary dark:text-tg-text-dark-secondary hover:text-tg-text-primary dark:hover:text-white'
              }`}
            >
              <span className="flex items-center gap-1.5">
                {f.label}
                {f.id === 'all' && unreadAll > 0 && (
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10.5px] leading-4 ${
                      active
                        ? 'bg-tg-blue text-white'
                        : 'bg-[#C4C9CC] dark:bg-[#484848] text-white'
                    }`}
                  >
                    {unreadAll}
                  </span>
                )}
              </span>
              {active && (
                <span className="absolute bottom-0 left-2 right-2 h-[3px] rounded-t-full bg-tg-blue" />
              )}
            </button>
          );
        })}
      </div>

      {/* Mini Music Player (when a track is loaded) */}
      <MiniPlayer />

      {/* Chat List */}
      <ChatList />

      {/* Floating Compose Button */}
      <div className="absolute bottom-5 right-5 z-20">
        {composeOpen && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setComposeOpen(false)} />
            <div className="relative z-20 mb-2 w-48 bg-white dark:bg-tg-bg-dark rounded-xl shadow-tg-menu border border-tg-border-light dark:border-tg-border-dark py-1.5 animate-tg-pop">
              <button
                onClick={() => {
                  setComposeOpen(false);
                  openModal('createGroup');
                }}
                className="w-full flex items-center gap-3 px-4 py-2 text-[13.5px] hover:bg-black/5 dark:hover:bg-white/5 text-tg-text-primary dark:text-white"
              >
                <Users className="w-4 h-4 text-tg-text-secondary" />
                New Group
              </button>
              <button
                onClick={() => {
                  setComposeOpen(false);
                  openModal('createChannel');
                }}
                className="w-full flex items-center gap-3 px-4 py-2 text-[13.5px] hover:bg-black/5 dark:hover:bg-white/5 text-tg-text-primary dark:text-white"
              >
                <Megaphone className="w-4 h-4 text-tg-text-secondary" />
                New Channel
              </button>
              <button
                onClick={() => {
                  setComposeOpen(false);
                  openModal('contacts');
                }}
                className="w-full flex items-center gap-3 px-4 py-2 text-[13.5px] hover:bg-black/5 dark:hover:bg-white/5 text-tg-text-primary dark:text-white"
              >
                <UserPlus className="w-4 h-4 text-tg-text-secondary" />
                New Message / Contacts
              </button>
            </div>
          </>
        )}

        <button
          onClick={() => setComposeOpen((v) => !v)}
          className="w-12 h-12 rounded-full bg-tg-blue hover:bg-tg-blue-dark text-white shadow-lg flex items-center justify-center transition-transform active:scale-95"
          title="New Chat"
        >
          <Edit className="w-5 h-5" />
        </button>
      </div>
    </aside>
  );
};
