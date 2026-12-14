import React, { useState } from 'react';
import {
  X,
  Bell,
  BellOff,
  Ban,
  ShieldCheck,
  UserMinus,
  UserPlus,
  Music,
  Image as ImageIcon,
  FileText,
  Play,
} from 'lucide-react';
import { useUIStore } from '../../store/useUIStore';
import { useChatStore } from '../../store/useChatStore';
import { useAuthStore } from '../../store/useAuthStore';
import { useMusicStore } from '../../store/useMusicStore';
import { Avatar } from '../Common/Avatar';
import { formatFileSize, formatLastSeen, pickAvatarColor } from '../../utils/formatters';

export const RightInfoPanel: React.FC = () => {
  const { isRightPanelOpen, setRightPanelOpen, openLightbox } = useUIStore();
  const {
    chats,
    users,
    messages,
    activeChatId,
    toggleMuteChat,
    toggleBlockUser,
    removeMemberFromGroup,
    addMemberToGroup,
  } = useChatStore();
  const { currentUser } = useAuthStore();
  const { playTrack } = useMusicStore();

  const [tab, setTab] = useState<'media' | 'files' | 'music' | 'members'>('members');
  const [addingMember, setAddingMember] = useState(false);

  const activeChat = chats.find((c) => c.id === activeChatId);
  if (!isRightPanelOpen || !activeChat) return null;

  const isGroupOrChannel = activeChat.type === 'group' || activeChat.type === 'channel';
  const otherId = activeChat.participants.find((id) => id !== currentUser?.id);
  const otherUser =
    activeChat.type === 'private' ? users.find((u) => u.id === otherId) : undefined;

  const chatMessages = messages.filter((m) => m.chatId === activeChat.id);
  const mediaMsgs = chatMessages.filter((m) => m.type === 'image' || m.type === 'video');
  const fileMsgs = chatMessages.filter((m) => m.type === 'document');
  const audioMsgs = chatMessages.filter((m) => m.type === 'audio' || m.type === 'voice');

  const isOwner = activeChat.members?.some(
    (m) => m.userId === currentUser?.id && (m.role === 'owner' || m.role === 'admin')
  );

  const nonMembers = users.filter(
    (u) => u.id !== currentUser?.id && !activeChat.participants.includes(u.id)
  );

  const effectiveTab = !isGroupOrChannel && tab === 'members' ? 'media' : tab;

  return (
    <aside className="fixed inset-y-0 right-0 z-30 lg:static w-full sm:w-[340px] bg-white dark:bg-tg-bg-dark border-l border-tg-border-light dark:border-tg-border-dark flex flex-col h-full shrink-0 animate-tg-pop">
      {/* Header */}
      <div className="h-[56px] px-4 border-b border-tg-border-light dark:border-tg-border-dark flex items-center justify-between shrink-0">
        <span className="font-semibold text-[15px] text-tg-text-primary dark:text-white">
          {isGroupOrChannel ? 'Group Info' : 'User Info'}
        </span>
        <button
          onClick={() => setRightPanelOpen(false)}
          className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-tg-text-secondary"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Profile Summary */}
        <div className="p-5 flex flex-col items-center text-center border-b border-tg-border-light dark:border-tg-border-dark">
          <Avatar
            name={otherUser?.name || activeChat.title}
            src={otherUser?.avatar || activeChat.avatar}
            color={otherUser?.avatarColor || activeChat.avatarColor}
            size="xl"
            online={otherUser?.online}
            isSaved={activeChat.type === 'saved'}
          />
          <h3 className="mt-3 text-[18px] font-bold text-tg-text-primary dark:text-white">
            {otherUser?.name || activeChat.title}
          </h3>
          <p className="text-[13px] text-tg-text-secondary dark:text-tg-text-dark-secondary mt-0.5">
            {otherUser
              ? formatLastSeen(otherUser.lastSeen, otherUser.online)
              : activeChat.type === 'channel'
                ? `${(activeChat.subscriberCount || 0).toLocaleString()} subscribers`
                : `${activeChat.participants.length} members`}
          </p>

          {(otherUser?.bio || activeChat.description) && (
            <p className="mt-3 text-[13.5px] text-tg-text-primary dark:text-white/85 bg-[#F4F4F5] dark:bg-[#2C2C2E] px-3.5 py-2.5 rounded-xl w-full text-left">
              {otherUser?.bio || activeChat.description}
            </p>
          )}

          {otherUser && (
            <div className="w-full mt-3 space-y-1.5 text-left text-[13px]">
              <div className="flex justify-between px-1">
                <span className="text-tg-text-secondary">Username</span>
                <span className="text-tg-blue font-medium">@{otherUser.username}</span>
              </div>
              {otherUser.phone && (
                <div className="flex justify-between px-1">
                  <span className="text-tg-text-secondary">Phone</span>
                  <span className="text-tg-text-primary dark:text-white">{otherUser.phone}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="p-2 border-b border-tg-border-light dark:border-tg-border-dark">
          <button
            onClick={() => toggleMuteChat(activeChat.id)}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 text-[14px] text-tg-text-primary dark:text-white"
          >
            <span className="flex items-center gap-3">
              {activeChat.isMuted ? (
                <BellOff className="w-4 h-4 text-tg-text-secondary" />
              ) : (
                <Bell className="w-4 h-4 text-tg-blue" />
              )}
              Notifications
            </span>
            <span className="text-[12.5px] text-tg-text-secondary">
              {activeChat.isMuted ? 'Muted' : 'Enabled'}
            </span>
          </button>

          {otherUser && (
            <button
              onClick={() => toggleBlockUser(otherUser.id)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-red-500/10 text-[14px] text-red-500"
            >
              <Ban className="w-4 h-4" />
              {otherUser.isBlocked ? 'Unblock User' : 'Block User'}
            </button>
          )}
        </div>

        {/* Shared Tabs */}
        <div className="flex border-b border-tg-border-light dark:border-tg-border-dark px-2">
          {isGroupOrChannel && (
            <button
              onClick={() => setTab('members')}
              className={`flex-1 py-2.5 text-[12.5px] font-semibold border-b-2 transition ${
                effectiveTab === 'members'
                  ? 'border-tg-blue text-tg-blue'
                  : 'border-transparent text-tg-text-secondary'
              }`}
            >
              Members
            </button>
          )}
          <button
            onClick={() => setTab('media')}
            className={`flex-1 py-2.5 text-[12.5px] font-semibold border-b-2 transition ${
              effectiveTab === 'media'
                ? 'border-tg-blue text-tg-blue'
                : 'border-transparent text-tg-text-secondary'
            }`}
          >
            Media ({mediaMsgs.length})
          </button>
          <button
            onClick={() => setTab('music')}
            className={`flex-1 py-2.5 text-[12.5px] font-semibold border-b-2 transition ${
              effectiveTab === 'music'
                ? 'border-tg-blue text-tg-blue'
                : 'border-transparent text-tg-text-secondary'
            }`}
          >
            Audio ({audioMsgs.length})
          </button>
          <button
            onClick={() => setTab('files')}
            className={`flex-1 py-2.5 text-[12.5px] font-semibold border-b-2 transition ${
              effectiveTab === 'files'
                ? 'border-tg-blue text-tg-blue'
                : 'border-transparent text-tg-text-secondary'
            }`}
          >
            Files ({fileMsgs.length})
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-3">
          {effectiveTab === 'members' && isGroupOrChannel && (
            <div className="space-y-1.5">
              {isOwner && nonMembers.length > 0 && (
                <div className="mb-2">
                  <button
                    onClick={() => setAddingMember((v) => !v)}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl bg-tg-blue/10 text-tg-blue text-[13px] font-semibold hover:bg-tg-blue/20 transition"
                  >
                    <UserPlus className="w-4 h-4" />
                    Add Member
                  </button>
                  {addingMember && (
                    <div className="mt-1.5 p-2 rounded-xl bg-[#F4F4F5] dark:bg-[#2C2C2E] space-y-1">
                      {nonMembers.map((u) => (
                        <button
                          key={u.id}
                          onClick={() => {
                            addMemberToGroup(activeChat.id, u.id);
                            setAddingMember(false);
                          }}
                          className="w-full flex items-center gap-2.5 p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 text-left text-[13px] text-tg-text-primary dark:text-white"
                        >
                          <Avatar name={u.name} color={u.avatarColor} size="xs" />
                          <span>{u.name}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeChat.participants.map((uid) => {
                const memberUser = users.find((u) => u.id === uid);
                if (!memberUser) return null;
                const roleInfo = activeChat.members?.find((m) => m.userId === uid);
                return (
                  <div
                    key={uid}
                    className="flex items-center justify-between p-2 rounded-xl hover:bg-black/[0.03] dark:hover:bg-white/[0.04]"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Avatar
                        name={memberUser.name}
                        color={memberUser.avatarColor}
                        size="sm"
                        online={memberUser.online}
                      />
                      <div className="min-w-0">
                        <div className="text-[13.5px] font-semibold text-tg-text-primary dark:text-white truncate">
                          {memberUser.name}
                        </div>
                        <div className="text-[11.5px] text-tg-text-secondary">
                          {memberUser.online ? 'online' : `@${memberUser.username}`}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {roleInfo && roleInfo.role !== 'member' && (
                        <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-tg-blue bg-tg-blue/10 px-2 py-0.5 rounded-full">
                          <ShieldCheck className="w-3 h-3" />
                          {roleInfo.role}
                        </span>
                      )}
                      {isOwner && uid !== currentUser?.id && (
                        <button
                          onClick={() => removeMemberFromGroup(activeChat.id, uid)}
                          className="p-1.5 rounded-full hover:bg-red-500/10 text-red-500"
                          title="Remove member"
                        >
                          <UserMinus className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {effectiveTab === 'media' && (
            <div className="grid grid-cols-3 gap-1.5">
              {mediaMsgs.length === 0 ? (
                <div className="col-span-3 py-8 text-center text-[13px] text-tg-text-secondary flex flex-col items-center gap-2">
                  <ImageIcon className="w-6 h-6 opacity-50" />
                  No shared media yet
                </div>
              ) : (
                mediaMsgs.map((m) => (
                  <button
                    key={m.id}
                    onClick={() =>
                      m.attachment &&
                      openLightbox({
                        url: m.attachment.url,
                        type: m.type === 'video' ? 'video' : 'image',
                        name: m.attachment.name,
                      })
                    }
                    className="aspect-square rounded-lg overflow-hidden bg-black/10"
                  >
                    {m.type === 'video' ? (
                      <video src={m.attachment?.url} className="w-full h-full object-cover" />
                    ) : (
                      <img
                        src={m.attachment?.url}
                        alt={m.attachment?.name}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </button>
                ))
              )}
            </div>
          )}

          {effectiveTab === 'music' && (
            <div className="space-y-1.5">
              {audioMsgs.length === 0 ? (
                <div className="py-8 text-center text-[13px] text-tg-text-secondary flex flex-col items-center gap-2">
                  <Music className="w-6 h-6 opacity-50" />
                  No shared audio yet
                </div>
              ) : (
                audioMsgs.map((m) => (
                  <button
                    key={m.id}
                    onClick={() =>
                      m.attachment &&
                      playTrack({
                        id: `msg-audio-${m.id}`,
                        title: m.attachment.title || m.attachment.name,
                        artist: m.attachment.artist || 'Voice / Audio',
                        duration: m.attachment.duration || 10,
                        url: m.attachment.url,
                        coverColor: pickAvatarColor(m.attachment.name),
                        addedAt: m.createdAt,
                      })
                    }
                    className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 text-left"
                  >
                    <div className="w-9 h-9 rounded-full bg-tg-blue text-white flex items-center justify-center shrink-0">
                      <Play className="w-4 h-4 ml-0.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[13px] font-semibold text-tg-text-primary dark:text-white truncate">
                        {m.attachment?.title || m.attachment?.name}
                      </div>
                      <div className="text-[11.5px] text-tg-text-secondary truncate">
                        {m.attachment?.artist || 'Audio Message'}
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          )}

          {effectiveTab === 'files' && (
            <div className="space-y-1.5">
              {fileMsgs.length === 0 ? (
                <div className="py-8 text-center text-[13px] text-tg-text-secondary flex flex-col items-center gap-2">
                  <FileText className="w-6 h-6 opacity-50" />
                  No shared files yet
                </div>
              ) : (
                fileMsgs.map((m) => (
                  <a
                    key={m.id}
                    href={m.attachment?.url}
                    download={m.attachment?.name}
                    className="flex items-center gap-3 p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/5"
                  >
                    <div className="w-9 h-9 rounded-lg bg-tg-blue/10 text-tg-blue flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[13px] font-semibold text-tg-text-primary dark:text-white truncate">
                        {m.attachment?.name}
                      </div>
                      <div className="text-[11.5px] text-tg-text-secondary">
                        {formatFileSize(m.attachment?.size || 0)}
                      </div>
                    </div>
                  </a>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
