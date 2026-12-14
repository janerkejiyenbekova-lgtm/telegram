import React, { useState } from 'react';
import { X, Check, Users, Megaphone } from 'lucide-react';
import { useUIStore } from '../../store/useUIStore';
import { useChatStore } from '../../store/useChatStore';
import { useAuthStore } from '../../store/useAuthStore';
import { Avatar } from '../Common/Avatar';

export const CreateGroupModal: React.FC = () => {
  const { activeModal, openModal, setMobileChatOpen } = useUIStore();
  const { users, createGroupOrChannel } = useChatStore();
  const { currentUser } = useAuthStore();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [username, setUsername] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  if (
    (activeModal !== 'createGroup' && activeModal !== 'createChannel') ||
    !currentUser
  ) {
    return null;
  }

  const isChannel = activeModal === 'createChannel';
  const availableUsers = users.filter((u) => u.id !== currentUser.id);

  const toggleMember = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    createGroupOrChannel({
      type: isChannel ? 'channel' : 'group',
      title,
      description,
      username,
      memberIds: selectedIds,
      ownerId: currentUser.id,
    });
    setTitle('');
    setDescription('');
    setUsername('');
    setSelectedIds([]);
    setMobileChatOpen(true);
    openModal(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md bg-white dark:bg-tg-bg-dark rounded-2xl shadow-tg-modal border border-tg-border-light dark:border-tg-border-dark overflow-hidden flex flex-col max-h-[85vh] animate-tg-pop">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-tg-border-light dark:border-tg-border-dark">
          <div className="flex items-center gap-2 font-semibold text-[16px] text-tg-text-primary dark:text-white">
            {isChannel ? (
              <Megaphone className="w-5 h-5 text-tg-blue" />
            ) : (
              <Users className="w-5 h-5 text-tg-blue" />
            )}
            <span>{isChannel ? 'New Channel' : 'New Group'}</span>
          </div>
          <button
            onClick={() => openModal(null)}
            className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-tg-text-secondary"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5 overflow-y-auto">
          <div>
            <label className="block text-[12px] font-semibold text-tg-blue mb-1">
              {isChannel ? 'Channel Name' : 'Group Name'}
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={isChannel ? 'e.g. Design Updates' : 'e.g. Weekend Squad'}
              className="w-full px-3.5 py-2 rounded-xl bg-[#F4F4F5] dark:bg-[#2C2C2E] text-[14px] text-tg-text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-tg-blue"
              required
            />
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-tg-blue mb-1">
              Description (optional)
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What is this about?"
              className="w-full px-3.5 py-2 rounded-xl bg-[#F4F4F5] dark:bg-[#2C2C2E] text-[14px] text-tg-text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-tg-blue"
            />
          </div>

          {isChannel && (
            <div>
              <label className="block text-[12px] font-semibold text-tg-blue mb-1">
                Public Link (@username)
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="@mychannel"
                className="w-full px-3.5 py-2 rounded-xl bg-[#F4F4F5] dark:bg-[#2C2C2E] text-[14px] text-tg-text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-tg-blue"
              />
            </div>
          )}

          <div>
            <label className="block text-[12px] font-semibold text-tg-blue mb-1.5">
              {isChannel ? 'Invite Subscribers' : 'Add Members'} ({selectedIds.length} selected)
            </label>
            <div className="max-h-48 overflow-y-auto space-y-1 border border-tg-border-light dark:border-tg-border-dark rounded-xl p-1.5">
              {availableUsers.map((u) => {
                const selected = selectedIds.includes(u.id);
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => toggleMember(u.id)}
                    className={`w-full flex items-center justify-between p-2 rounded-lg transition ${
                      selected
                        ? 'bg-tg-blue/10'
                        : 'hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Avatar name={u.name} color={u.avatarColor} size="sm" />
                      <span className="text-[13.5px] font-medium text-tg-text-primary dark:text-white">
                        {u.name}
                      </span>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        selected
                          ? 'bg-tg-blue border-tg-blue text-white'
                          : 'border-tg-text-secondary/40'
                      }`}
                    >
                      {selected && <Check className="w-3 h-3" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => openModal(null)}
              className="px-4 py-2 rounded-xl text-[13.5px] font-semibold text-tg-text-secondary hover:bg-black/5 dark:hover:bg-white/10"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-tg-blue hover:bg-tg-blue-dark text-white text-[13.5px] font-semibold transition"
            >
              Create {isChannel ? 'Channel' : 'Group'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
