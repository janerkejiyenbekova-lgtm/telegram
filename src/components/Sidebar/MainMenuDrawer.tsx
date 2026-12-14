import React from 'react';
import {
  Bookmark,
  Users,
  Megaphone,
  UserPlus,
  Moon,
  Sun,
  Settings,
  Music,
  LogOut,
  X,
} from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { useUIStore } from '../../store/useUIStore';
import { useChatStore } from '../../store/useChatStore';
import { Avatar } from '../Common/Avatar';

export const MainMenuDrawer: React.FC = () => {
  const { currentUser, logout, isDemoMode } = useAuthStore();
  const { isMainMenuOpen, setMainMenuOpen, darkMode, toggleDarkMode, openModal, setMobileChatOpen } =
    useUIStore();
  const { setActiveChat } = useChatStore();

  if (!isMainMenuOpen || !currentUser) return null;

  const handleSavedMessages = () => {
    setActiveChat('chat-saved');
    setMobileChatOpen(true);
    setMainMenuOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex">
      <div
        className="fixed inset-0 bg-black/40 transition-opacity"
        onClick={() => setMainMenuOpen(false)}
      />

      <aside className="relative z-10 w-[280px] max-w-[85vw] h-full bg-white dark:bg-tg-bg-dark shadow-tg-modal flex flex-col animate-tg-pop">
        {/* Profile Header */}
        <div className="p-4 pb-3 border-b border-tg-border-light dark:border-tg-border-dark">
          <div className="flex items-start justify-between mb-3">
            <button
              onClick={() => openModal('editProfile')}
              className="focus:outline-none"
              title="Edit Profile"
            >
              <Avatar
                name={currentUser.name}
                src={currentUser.avatar}
                color={currentUser.avatarColor}
                size="lg"
                online={currentUser.online}
              />
            </button>
            <div className="flex items-center gap-1">
              <button
                onClick={toggleDarkMode}
                className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-tg-text-secondary dark:text-tg-text-dark-secondary transition"
                title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
              <button
                onClick={() => setMainMenuOpen(false)}
                className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-tg-text-secondary dark:text-tg-text-dark-secondary transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <div className="font-semibold text-[15px] text-tg-text-primary dark:text-white leading-tight">
                {currentUser.name}
              </div>
              <div className="text-[13px] text-tg-text-secondary dark:text-tg-text-dark-secondary mt-0.5">
                {currentUser.phone || `@${currentUser.username}`}
              </div>
            </div>
            {isDemoMode && (
              <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-tg-blue/10 text-tg-blue">
                Demo
              </span>
            )}
          </div>
        </div>

        {/* Menu Items */}
        <nav className="flex-1 overflow-y-auto py-2">
          <MenuButton
            icon={<Bookmark className="w-5 h-5" />}
            label="Saved Messages"
            onClick={handleSavedMessages}
          />
          <MenuButton
            icon={<Users className="w-5 h-5" />}
            label="New Group"
            onClick={() => openModal('createGroup')}
          />
          <MenuButton
            icon={<Megaphone className="w-5 h-5" />}
            label="New Channel"
            onClick={() => openModal('createChannel')}
          />
          <MenuButton
            icon={<UserPlus className="w-5 h-5" />}
            label="Contacts"
            onClick={() => openModal('contacts')}
          />
          <MenuButton
            icon={<Music className="w-5 h-5" />}
            label="Music Player"
            onClick={() => openModal('fullMusic')}
          />
          <MenuButton
            icon={<Settings className="w-5 h-5" />}
            label="Settings & Profile"
            onClick={() => openModal('editProfile')}
          />

          <div className="my-2 border-t border-tg-border-light dark:border-tg-border-dark" />

          <MenuButton
            icon={darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            label={darkMode ? 'Light Mode' : 'Night Mode'}
            onClick={toggleDarkMode}
          />
          <MenuButton
            icon={<LogOut className="w-5 h-5 text-red-500" />}
            label="Log Out"
            labelClass="text-red-500"
            onClick={() => {
              setMainMenuOpen(false);
              logout();
            }}
          />
        </nav>

        <div className="px-4 py-3 text-[11px] text-tg-text-secondary dark:text-tg-text-dark-secondary border-t border-tg-border-light dark:border-tg-border-dark">
          Telegram Web Clone • v1.0
        </div>
      </aside>
    </div>
  );
};

interface MenuButtonProps {
  icon: React.ReactNode;
  label: string;
  labelClass?: string;
  onClick: () => void;
}

const MenuButton: React.FC<MenuButtonProps> = ({ icon, label, labelClass = '', onClick }) => (
  <button
    onClick={onClick}
    className="w-full flex items-center gap-4 px-5 py-2.5 text-left hover:bg-black/5 dark:hover:bg-white/5 transition-colors text-tg-text-primary dark:text-white"
  >
    <span className="text-tg-text-secondary dark:text-tg-text-dark-secondary">{icon}</span>
    <span className={`text-[14px] font-medium ${labelClass}`}>{label}</span>
  </button>
);
