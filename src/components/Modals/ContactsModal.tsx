import React, { useState } from 'react';
import { X, Search, UserPlus, Check } from 'lucide-react';
import { useUIStore } from '../../store/useUIStore';
import { useChatStore } from '../../store/useChatStore';
import { useAuthStore } from '../../store/useAuthStore';
import { Avatar } from '../Common/Avatar';
import { formatLastSeen } from '../../utils/formatters';

export const ContactsModal: React.FC = () => {
  const { activeModal, openModal, setMobileChatOpen } = useUIStore();
  const { users, openOrCreatePrivateChat, addContact } = useChatStore();
  const { currentUser } = useAuthStore();

  const [query, setQuery] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState('');

  if (activeModal !== 'contacts' || !currentUser) return null;

  const contacts = users
    .filter((u) => u.id !== currentUser.id)
    .filter((u) => {
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return (
        u.name.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q) ||
        u.phone.toLowerCase().includes(q)
      );
    });

  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !username.trim()) return;
    const created = addContact({ name, username, phone });
    setName('');
    setUsername('');
    setPhone('');
    setShowAdd(false);
    openOrCreatePrivateChat(created.id, currentUser.id);
    setMobileChatOpen(true);
    openModal(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md bg-white dark:bg-tg-bg-dark rounded-2xl shadow-tg-modal border border-tg-border-light dark:border-tg-border-dark overflow-hidden flex flex-col max-h-[82vh] animate-tg-pop">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-tg-border-light dark:border-tg-border-dark">
          <h3 className="font-semibold text-[16px] text-tg-text-primary dark:text-white">
            Contacts
          </h3>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setShowAdd((v) => !v)}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-tg-blue/10 text-tg-blue text-[12.5px] font-semibold hover:bg-tg-blue/20"
            >
              <UserPlus className="w-3.5 h-3.5" />
              Add Contact
            </button>
            <button
              onClick={() => openModal(null)}
              className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-tg-text-secondary"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {showAdd && (
          <form
            onSubmit={handleAddContact}
            className="p-4 bg-[#F7F9FA] dark:bg-[#1C1C1E] border-b border-tg-border-light dark:border-tg-border-dark space-y-2.5"
          >
            <input
              type="text"
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#2C2C2E] text-[13.5px] text-tg-text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-tg-blue"
              required
            />
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="@username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-[#2C2C2E] text-[13.5px] text-tg-text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-tg-blue"
                required
              />
              <input
                type="text"
                placeholder="Phone (optional)"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-[#2C2C2E] text-[13.5px] text-tg-text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-tg-blue"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="px-3 py-1.5 text-[12.5px] text-tg-text-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-tg-blue text-white text-[12.5px] font-semibold"
              >
                <Check className="w-3.5 h-3.5" />
                Save
              </button>
            </div>
          </form>
        )}

        <div className="p-3 border-b border-tg-border-light dark:border-tg-border-dark">
          <div className="relative">
            <Search className="w-4 h-4 text-tg-text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search contacts..."
              className="w-full h-9 pl-9 pr-3 rounded-full bg-[#F4F4F5] dark:bg-[#2C2C2E] text-[13.5px] text-tg-text-primary dark:text-white focus:outline-none"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {contacts.map((u) => (
            <button
              key={u.id}
              onClick={() => {
                openOrCreatePrivateChat(u.id, currentUser.id);
                setMobileChatOpen(true);
                openModal(null);
              }}
              className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 text-left transition"
            >
              <Avatar name={u.name} src={u.avatar} color={u.avatarColor} size="md" online={u.online} />
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-[14.5px] text-tg-text-primary dark:text-white truncate">
                  {u.name}
                </div>
                <div
                  className={`text-[12.5px] truncate ${
                    u.online ? 'text-tg-blue' : 'text-tg-text-secondary dark:text-tg-text-dark-secondary'
                  }`}
                >
                  {formatLastSeen(u.lastSeen, u.online)}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
