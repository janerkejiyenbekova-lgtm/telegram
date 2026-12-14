import React, { useEffect, useState } from 'react';
import { Mic, MicOff, PhoneOff, Video, VideoOff, Volume2, VolumeX } from 'lucide-react';
import { useUIStore } from '../../store/useUIStore';
import { useChatStore } from '../../store/useChatStore';
import { useAuthStore } from '../../store/useAuthStore';
import { Avatar } from '../Common/Avatar';
import { formatDuration } from '../../utils/formatters';

export const CallModal: React.FC = () => {
  const { call, endCall, toggleCallMute, toggleCallVideo, toggleCallSpeaker } = useUIStore();
  const { chats, users } = useChatStore();
  const { currentUser } = useAuthStore();
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!call.active || call.status !== 'connected') {
      setElapsed(0);
      return;
    }
    const id = window.setInterval(() => {
      setElapsed((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [call.active, call.status]);

  if (!call.active || !call.chatId) return null;

  const chat = chats.find((c) => c.id === call.chatId);
  const otherId = chat?.participants.find((id) => id !== currentUser?.id);
  const other = users.find((u) => u.id === otherId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-sm bg-[#1C242F] text-white rounded-3xl shadow-tg-modal p-7 flex flex-col items-center text-center animate-tg-pop">
        <div className="text-[12px] uppercase tracking-wider text-white/60 mb-4">
          {call.type === 'video' ? 'Telegram Video Call' : 'Telegram Voice Call'}
        </div>

        <div className="relative">
          <Avatar
            name={other?.name || chat?.title || 'Call'}
            src={other?.avatar}
            color={other?.avatarColor || '#3390EC'}
            size="xl"
          />
          {call.status === 'ringing' && (
            <span className="absolute inset-0 rounded-full border-2 border-tg-blue animate-ping" />
          )}
        </div>

        <h3 className="mt-4 text-[20px] font-bold">{other?.name || chat?.title}</h3>
        <p className="text-[13.5px] text-white/75 mt-1">
          {call.status === 'ringing' ? 'Ringing...' : formatDuration(elapsed)}
        </p>

        {call.type === 'video' && !call.isVideoOff && (
          <div className="mt-4 w-full h-32 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-center text-[12px] text-white/60">
            Camera Preview Active (Encrypted)
          </div>
        )}

        <div className="flex items-center justify-center gap-4 mt-8">
          <button
            onClick={toggleCallSpeaker}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition ${
              call.isSpeakerOn ? 'bg-white/20' : 'bg-white/10 text-white/60'
            }`}
            title="Speaker"
          >
            {call.isSpeakerOn ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </button>

          {call.type === 'video' && (
            <button
              onClick={toggleCallVideo}
              className={`w-12 h-12 rounded-full flex items-center justify-center transition ${
                !call.isVideoOff ? 'bg-white/20' : 'bg-white/10 text-white/60'
              }`}
              title="Toggle Video"
            >
              {call.isVideoOff ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
            </button>
          )}

          <button
            onClick={toggleCallMute}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition ${
              call.isMuted ? 'bg-white text-[#1C242F]' : 'bg-white/15'
            }`}
            title={call.isMuted ? 'Unmute' : 'Mute'}
          >
            {call.isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          <button
            onClick={endCall}
            className="w-12 h-12 rounded-full bg-red-500 hover:bg-red-600 flex items-center justify-center transition"
            title="End Call"
          >
            <PhoneOff className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
