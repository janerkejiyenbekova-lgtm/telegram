import React from 'react';
import { X, MessageCircle, Ban } from 'lucide-react';
import { useUIStore } from '../../store/useUIStore';
import { useChatStore } from '../../store/useChatStore';
import { useAuthStore } from '../../store/useAuthStore';
import { Avatar } from '../Common/Avatar';
import { formatLastSeen } from '../../utils/formatters';

export const UserProfileModal: React.FC = () => {
  const { activeModal, profileTargetUserId, openModal, setMobileChatOpen } = useUIStore();
  const { users, openOrCreatePrivateChat, toggleBlockUser } = useChatStore();
  const { currentUser } = useAuthStore();

  if (activeModal !== 'userProfile' || !profileTargetUserId || !currentUser) return null;
  const user = users.find((u) => u.id === profileTargetUserId);
  if (!user) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-sm bg-white dark:bg-tg-bg-dark rounded-2xl shadow-tg-modal border border-tg-border-light dark:border-tg-border-dark overflow-hidden animate-tg-pop">
        <div className="flex items-center justify-between px-4 py-3 border-b border-tg-border-light dark:border-tg-border-dark">
          <span className="font-semibold text-[15px] text-tg-text-primary dark:text-white">
            Profile
          </span>
          <button
            onClick={() => openModal(null)}
            className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-tg-text-secondary"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 flex flex-col items-center text-center">
          <Avatar
            name={user.name}
            src={user.avatar}
            color={user.avatarColor}
            size="xl"
            online={user.online}
          />
          <h3 className="mt-3 text-[18px] font-bold text-tg-text-primary dark:text-white">
            {user.name}
          </h3>
          <p className="text-[12.5px] text-tg-blue mt-0.5">
            {formatLastSeen(user.lastSeen, user.online)}
          </p>

          <div className="w-full mt-4 space-y-2 text-left text-[13.5px] bg-[#F4F4F5] dark:bg-[#2C2C2E] p-3.5 rounded-xl">
            <div>
              <span className="text-tg-text-secondary text-[11.5px] block">Username</span>
              <span className="text-tg-blue font-medium">@{user.username}</span>
            </div>
            {user.phone && (
              <div>
                <span className="text-tg-text-secondary text-[11.5px] block">Phone</span>
                <span className="text-tg-text-primary dark:text-white">{user.phone}</span>
              </div>
            )}
            {user.bio && (
              <div>
                <span className="text-tg-text-secondary text-[11.5px] block">Bio</span>
                <span className="text-tg-text-primary dark:text-white">{user.bio}</span>
              </div>
            )}
          </div>

          <div className="w-full flex gap-2 mt-4">
            <button
              onClick={() => {
                openOrCreatePrivateChat(user.id, currentUser.id);
                setMobileChatOpen(true);
                openModal(null);
              }}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-tg-blue hover:bg-tg-blue-dark text-white text-[13.5px] font-semibold transition"
            >
              <MessageCircle className="w-4 h-4" />
              Message
            </button>
            <button
              onClick={() => toggleBlockUser(user.id)}
              className="px-4 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-500 text-[13.5px] font-semibold flex items-center gap-1.5 transition"
            >
              <Ban className="w-4 h-4" />
              {user.isBlocked ? 'Unblock' : 'Block'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
