import React, { useEffect, useRef, useState } from 'react';
import {
  Smile,
  Paperclip,
  Mic,
  Send,
  X,
  Image as ImageIcon,
  FileText,
  Music,
  Square,
  Check,
} from 'lucide-react';
import { useChatStore } from '../../store/useChatStore';
import { useAuthStore } from '../../store/useAuthStore';
import { useMusicStore } from '../../store/useMusicStore';
import { uploadFile } from '../../services/api';
import { getSocket } from '../../services/socket';
import { createSynthTrackUrl, generateWaveform } from '../../utils/audioSynth';
import { formatDuration, pickAvatarColor } from '../../utils/formatters';
import { EmojiPicker } from './EmojiPicker';

interface MessageInputProps {
  chatId: string;
  isChannelReadOnly?: boolean;
  isBlocked?: boolean;
}

export const MessageInput: React.FC<MessageInputProps> = ({
  chatId,
  isChannelReadOnly = false,
  isBlocked = false,
}) => {
  const { currentUser, isDemoMode } = useAuthStore();
  const {
    replyingTo,
    editingMessage,
    users,
    setReplyingTo,
    setEditingMessage,
    sendMessage,
    editMessage,
  } = useChatStore();
  const { addTrack } = useMusicStore();

  const [text, setText] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const [showAttach, setShowAttach] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);

  const mediaInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (editingMessage) {
      setText(editingMessage.text);
      textareaRef.current?.focus();
    }
  }, [editingMessage]);

  useEffect(() => {
    if (replyingTo) {
      textareaRef.current?.focus();
    }
  }, [replyingTo]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  if (isBlocked) {
    return (
      <div className="px-4 py-3 bg-white dark:bg-tg-bg-dark border-t border-tg-border-light dark:border-tg-border-dark text-center text-[13.5px] text-tg-text-secondary">
        You blocked this user. Unblock them in profile info to send messages.
      </div>
    );
  }

  if (isChannelReadOnly) {
    return (
      <div className="px-4 py-3 bg-white dark:bg-tg-bg-dark border-t border-tg-border-light dark:border-tg-border-dark text-center text-[13.5px] text-tg-text-secondary">
        Only channel admins can post messages here.
      </div>
    );
  }

  const handleTyping = (val: string) => {
    setText(val);
    const socket = getSocket();
    if (socket && socket.connected && currentUser) {
      socket.emit(val.trim() ? 'typing:start' : 'typing:stop', {
        chatId,
        userId: currentUser.id,
      });
    }
  };

  const handleSend = () => {
    if (!currentUser) return;
    const trimmed = text.trim();
    if (!trimmed) return;

    if (editingMessage) {
      editMessage(editingMessage.id, trimmed);
      setText('');
      return;
    }

    sendMessage({
      chatId,
      senderId: currentUser.id,
      type: 'text',
      text: trimmed,
      isDemo: isDemoMode,
    });
    setText('');
    setShowEmoji(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileSelected = async (
    e: React.ChangeEvent<HTMLInputElement>,
    kind: 'media' | 'document' | 'audio'
  ) => {
    const file = e.target.files?.[0];
    if (!file || !currentUser) return;
    setShowAttach(false);

    const uploaded = await uploadFile(file);

    if (kind === 'media') {
      const isVideo = file.type.startsWith('video/');
      sendMessage({
        chatId,
        senderId: currentUser.id,
        type: isVideo ? 'video' : 'image',
        text: '',
        attachment: uploaded,
        isDemo: isDemoMode,
      });
    } else if (kind === 'audio') {
      const cleanName = file.name.replace(/\.[^/.]+$/, '');
      const tempAudio = new Audio(uploaded.url);
      tempAudio.addEventListener('loadedmetadata', () => {
        const dur = Number.isFinite(tempAudio.duration) ? Math.round(tempAudio.duration) : 30;
        const waveform = generateWaveform(40, cleanName.length);
        sendMessage({
          chatId,
          senderId: currentUser.id,
          type: 'audio',
          text: '',
          attachment: {
            ...uploaded,
            duration: dur,
            title: cleanName,
            artist: currentUser.name,
            waveform,
          },
          isDemo: isDemoMode,
        });
        addTrack({
          id: `track-${Date.now()}`,
          title: cleanName,
          artist: currentUser.name,
          duration: dur,
          url: uploaded.url,
          coverColor: pickAvatarColor(cleanName),
          chatId,
          addedAt: new Date().toISOString(),
        });
      });
    } else {
      sendMessage({
        chatId,
        senderId: currentUser.id,
        type: 'document',
        text: '',
        attachment: uploaded,
        isDemo: isDemoMode,
      });
    }

    e.target.value = '';
  };

  const startRecording = async () => {
    setRecordSeconds(0);
    setIsRecording(true);
    timerRef.current = window.setInterval(() => {
      setRecordSeconds((s) => s + 1);
    }, 1000);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
      };
      recorder.start();
      mediaRecorderRef.current = recorder;
    } catch {
      // Fallback: simulated voice recording if mic permission is unavailable
      mediaRecorderRef.current = null;
    }
  };

  const stopRecording = (cancel = false) => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    const dur = Math.max(1, recordSeconds);
    setIsRecording(false);
    setRecordSeconds(0);

    if (cancel || !currentUser) {
      mediaRecorderRef.current?.stop();
      mediaRecorderRef.current = null;
      return;
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      const rec = mediaRecorderRef.current;
      rec.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        sendMessage({
          chatId,
          senderId: currentUser.id,
          type: 'voice',
          text: '',
          attachment: {
            id: `voice-${Date.now()}`,
            name: 'voice-message.webm',
            size: blob.size,
            mimeType: 'audio/webm',
            url,
            duration: dur,
            waveform: generateWaveform(36, dur),
          },
          isDemo: isDemoMode,
        });
      };
      rec.stop();
      mediaRecorderRef.current = null;
    } else {
      const url = createSynthTrackUrl(`voice-${Date.now()}`, [261.63, 293.66, 329.63], dur);
      sendMessage({
        chatId,
        senderId: currentUser.id,
        type: 'voice',
        text: '',
        attachment: {
          id: `voice-${Date.now()}`,
          name: 'voice-message.wav',
          size: dur * 44100,
          mimeType: 'audio/wav',
          url,
          duration: dur,
          waveform: generateWaveform(36, dur),
        },
        isDemo: isDemoMode,
      });
    }
  };

  const replySender = replyingTo
    ? users.find((u) => u.id === replyingTo.senderId)
    : undefined;

  return (
    <div className="px-2 md:px-4 pb-3 pt-1 max-w-[780px] w-full mx-auto">
      {/* Reply or Edit Banner */}
      {(replyingTo || editingMessage) && (
        <div className="flex items-center justify-between gap-3 bg-white dark:bg-tg-bg-dark px-3.5 py-2 rounded-t-2xl border-b border-tg-border-light dark:border-tg-border-dark shadow-sm">
          <div className="border-l-2 border-tg-blue pl-2.5 min-w-0 flex-1">
            <div className="text-[12.5px] font-semibold text-tg-blue">
              {editingMessage
                ? 'Edit Message'
                : `Reply to ${replySender?.name || 'Message'}`}
            </div>
            <div className="text-[12.5px] text-tg-text-secondary dark:text-tg-text-dark-secondary truncate">
              {editingMessage
                ? editingMessage.text
                : replyingTo?.text || replyingTo?.attachment?.name || replyingTo?.type}
            </div>
          </div>
          <button
            onClick={() => {
              setReplyingTo(null);
              setEditingMessage(null);
              if (editingMessage) setText('');
            }}
            className="p-1 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-tg-text-secondary"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Composer Pill */}
      <div
        className={`relative flex items-end gap-2 bg-white dark:bg-tg-bg-dark px-3 py-2 shadow-tg-bubble ${
          replyingTo || editingMessage ? 'rounded-b-2xl' : 'rounded-2xl'
        }`}
      >
        {showEmoji && (
          <EmojiPicker
            onSelect={(emoji) => setText((prev) => prev + emoji)}
            onClose={() => setShowEmoji(false)}
          />
        )}

        {/* Hidden file inputs */}
        <input
          ref={mediaInputRef}
          type="file"
          accept="image/*,video/*"
          className="hidden"
          onChange={(e) => handleFileSelected(e, 'media')}
        />
        <input
          ref={docInputRef}
          type="file"
          className="hidden"
          onChange={(e) => handleFileSelected(e, 'document')}
        />
        <input
          ref={audioInputRef}
          type="file"
          accept="audio/*"
          className="hidden"
          onChange={(e) => handleFileSelected(e, 'audio')}
        />

        {isRecording ? (
          <div className="flex-1 flex items-center justify-between py-1 px-1">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
              <span className="text-[14px] font-semibold text-tg-text-primary dark:text-white">
                Recording {formatDuration(recordSeconds)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => stopRecording(true)}
                className="px-3 py-1 rounded-lg text-[13px] font-medium text-red-500 hover:bg-red-500/10 transition"
              >
                Cancel
              </button>
              <button
                onClick={() => stopRecording(false)}
                className="w-9 h-9 rounded-full bg-tg-blue text-white flex items-center justify-center hover:bg-tg-blue-dark transition"
                title="Send Voice Message"
              >
                <Square className="w-3.5 h-3.5 fill-white" />
              </button>
            </div>
          </div>
        ) : (
          <>
            <button
              onClick={() => setShowEmoji((v) => !v)}
              className="p-1.5 rounded-full text-tg-text-secondary dark:text-tg-text-dark-secondary hover:text-tg-blue transition shrink-0"
              title="Emoji"
            >
              <Smile className="w-6 h-6" />
            </button>

            <textarea
              ref={textareaRef}
              rows={1}
              value={text}
              onChange={(e) => handleTyping(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Message"
              className="flex-1 max-h-32 py-1.5 bg-transparent text-[15px] text-tg-text-primary dark:text-white placeholder:text-tg-text-secondary dark:placeholder:text-tg-text-dark-secondary resize-none focus:outline-none leading-snug"
            />

            {/* Attach Menu */}
            <div className="relative shrink-0">
              {showAttach && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setShowAttach(false)} />
                  <div className="absolute bottom-12 right-0 z-40 w-48 bg-white dark:bg-tg-bg-dark rounded-2xl shadow-tg-modal border border-tg-border-light dark:border-tg-border-dark py-1.5 animate-tg-pop">
                    <button
                      onClick={() => mediaInputRef.current?.click()}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-[13.5px] hover:bg-black/5 dark:hover:bg-white/5 text-tg-text-primary dark:text-white"
                    >
                      <ImageIcon className="w-4 h-4 text-tg-blue" />
                      Photo or Video
                    </button>
                    <button
                      onClick={() => docInputRef.current?.click()}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-[13.5px] hover:bg-black/5 dark:hover:bg-white/5 text-tg-text-primary dark:text-white"
                    >
                      <FileText className="w-4 h-4 text-purple-500" />
                      Document
                    </button>
                    <button
                      onClick={() => audioInputRef.current?.click()}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-[13.5px] hover:bg-black/5 dark:hover:bg-white/5 text-tg-text-primary dark:text-white"
                    >
                      <Music className="w-4 h-4 text-pink-500" />
                      Audio / MP3
                    </button>
                  </div>
                </>
              )}
              <button
                onClick={() => setShowAttach((v) => !v)}
                className="p-1.5 rounded-full text-tg-text-secondary dark:text-tg-text-dark-secondary hover:text-tg-blue transition"
                title="Attach file"
              >
                <Paperclip className="w-5 h-5" />
              </button>
            </div>

            {text.trim() ? (
              <button
                onClick={handleSend}
                className="w-9 h-9 rounded-full bg-tg-blue hover:bg-tg-blue-dark text-white flex items-center justify-center shrink-0 transition active:scale-95"
                title={editingMessage ? 'Save edit' : 'Send'}
              >
                {editingMessage ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <Send className="w-4 h-4 ml-0.5" />
                )}
              </button>
            ) : (
              <button
                onClick={startRecording}
                className="w-9 h-9 rounded-full text-tg-text-secondary dark:text-tg-text-dark-secondary hover:text-tg-blue hover:bg-tg-blue/10 flex items-center justify-center shrink-0 transition"
                title="Record voice message"
              >
                <Mic className="w-5 h-5" />
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
};
