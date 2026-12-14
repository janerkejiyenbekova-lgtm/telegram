import React, { useState } from 'react';
import { X, Camera, Check } from 'lucide-react';
import { useUIStore } from '../../store/useUIStore';
import { useAuthStore } from '../../store/useAuthStore';
import { Avatar } from '../Common/Avatar';

export const EditProfileModal: React.FC = () => {
  const { activeModal, openModal } = useUIStore();
  const { currentUser, updateProfile } = useAuthStore();

  const [name, setName] = useState(currentUser?.name || '');
  const [username, setUsername] = useState(currentUser?.username || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [bio, setBio] = useState(currentUser?.bio || '');
  const [avatar, setAvatar] = useState(currentUser?.avatar || '');

  if (activeModal !== 'editProfile' || !currentUser) return null;

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setAvatar(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({
      name: name.trim() || currentUser.name,
      username: username.trim().replace(/^@/, '') || currentUser.username,
      phone: phone.trim(),
      bio: bio.trim(),
      avatar,
    });
    openModal(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md bg-white dark:bg-tg-bg-dark rounded-2xl shadow-tg-modal border border-tg-border-light dark:border-tg-border-dark overflow-hidden animate-tg-pop">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-tg-border-light dark:border-tg-border-dark">
          <h3 className="font-semibold text-[16px] text-tg-text-primary dark:text-white">
            Edit Profile
          </h3>
          <button
            onClick={() => openModal(null)}
            className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-tg-text-secondary"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-5 space-y-4">
          <div className="flex flex-col items-center">
            <label className="relative cursor-pointer group">
              <Avatar
                name={name || currentUser.name}
                src={avatar}
                color={currentUser.avatarColor}
                size="xl"
              />
              <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition">
                <Camera className="w-6 h-6" />
              </div>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarUpload}
              />
            </label>
            <span className="text-[12px] text-tg-text-secondary mt-2">
              Click photo to change avatar
            </span>
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-tg-blue mb-1">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-[#F4F4F5] dark:bg-[#2C2C2E] text-[14px] text-tg-text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-tg-blue"
              required
            />
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-tg-blue mb-1">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-[#F4F4F5] dark:bg-[#2C2C2E] text-[14px] text-tg-text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-tg-blue"
              required
            />
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-tg-blue mb-1">Phone Number</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-[#F4F4F5] dark:bg-[#2C2C2E] text-[14px] text-tg-text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-tg-blue"
            />
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-tg-blue mb-1">Bio</label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-[#F4F4F5] dark:bg-[#2C2C2E] text-[14px] text-tg-text-primary dark:text-white resize-none focus:outline-none focus:ring-2 focus:ring-tg-blue"
            />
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
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-tg-blue hover:bg-tg-blue-dark text-white text-[13.5px] font-semibold transition"
            >
              <Check className="w-4 h-4" />
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
