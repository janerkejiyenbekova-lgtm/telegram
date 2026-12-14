import React, { useEffect } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { useChatStore } from '../store/useChatStore';
import { useMusicStore } from '../store/useMusicStore';
import { Sidebar } from '../components/Sidebar/Sidebar';
import { MainMenuDrawer } from '../components/Sidebar/MainMenuDrawer';
import { ChatWindow } from '../components/ChatWindow/ChatWindow';
import { RightInfoPanel } from '../components/Profile/RightInfoPanel';
import { FullMusicPlayer } from '../components/MusicPlayer/FullMusicPlayer';
import { EditProfileModal } from '../components/Modals/EditProfileModal';
import { ContactsModal } from '../components/Modals/ContactsModal';
import { CreateGroupModal } from '../components/Modals/CreateGroupModal';
import { ForwardModal } from '../components/Modals/ForwardModal';
import { MediaLightbox } from '../components/Modals/MediaLightbox';
import { CallModal } from '../components/Modals/CallModal';
import { UserProfileModal } from '../components/Modals/UserProfileModal';

export const MainLayout: React.FC = () => {
  const { currentUser, isDemoMode } = useAuthStore();
  const { initStore } = useChatStore();
  const { initAudio } = useMusicStore();

  useEffect(() => {
    if (currentUser) {
      initStore(currentUser.id, isDemoMode);
      initAudio();
    }
  }, [currentUser?.id, isDemoMode]);

  return (
    <div className="h-screen w-screen overflow-hidden flex bg-white dark:bg-tg-bg-dark text-tg-text-primary dark:text-white">
      <Sidebar />
      <ChatWindow />
      <RightInfoPanel />

      {/* Drawers & Modals */}
      <MainMenuDrawer />
      <FullMusicPlayer />
      <EditProfileModal />
      <ContactsModal />
      <CreateGroupModal />
      <ForwardModal />
      <MediaLightbox />
      <CallModal />
      <UserProfileModal />
    </div>
  );
};
