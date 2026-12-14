import React, { useState } from 'react';
import {
  Check,
  CheckCheck,
  Reply,
  Forward,
  Edit3,
  Copy,
  Pin,
  Trash2,
  FileText,
  Download,
  CheckSquare,
  Play,
} from 'lucide-react';
import { Message, User } from '../../types';
import { formatFileSize, formatMessageTime } from '../../utils/formatters';
import { AudioMessageBubble } from '../AudioMessage/AudioMessageBubble';
import { useUIStore } from '../../store/useUIStore';

const QUICK_REACTIONS = ['👍', '❤️', '🔥', '😂', '😮', '😢', '🎉'];

interface MessageBubbleProps {
  message: Message;
  sender?: User;
  repliedMessage?: Message;
  repliedSender?: User;
  isOutgoing: boolean;
  isGroup: boolean;
  showTail: boolean;
  currentUserId: string;
  isSelected: boolean;
  selectionMode: boolean;
  onReply: () => void;
  onForward: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onPin: () => void;
  onToggleReaction: (emoji: string) => void;
  onToggleSelect: () => void;
  onOpenSenderProfile: () => void;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  sender,
  repliedMessage,
  repliedSender,
  isOutgoing,
  isGroup,
  showTail,
  currentUserId,
  isSelected,
  selectionMode,
  onReply,
  onForward,
  onEdit,
  onDelete,
  onPin,
  onToggleReaction,
  onToggleSelect,
  onOpenSenderProfile,
}) => {
  const [menuPos, setMenuPos] = useState<{ x: number; y: number } | null>(null);
  const { openLightbox } = useUIStore();

  if (message.type === 'system') {
    return (
      <div className="flex justify-center my-2">
        <span className="px-3 py-1 rounded-full bg-black/25 text-white text-[12px] font-medium backdrop-blur-sm">
          {message.text}
        </span>
      </div>
    );
  }

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    setMenuPos({
      x: Math.min(e.clientX, window.innerWidth - 220),
      y: Math.min(e.clientY, window.innerHeight - 320),
    });
  };

  const handleCopy = () => {
    if (message.text) {
      navigator.clipboard.writeText(message.text).catch(() => {});
    }
    setMenuPos(null);
  };

  return (
    <>
      <div
        onClick={() => selectionMode && onToggleSelect()}
        onContextMenu={handleContextMenu}
        className={`group flex items-end gap-2 px-2 md:px-4 py-[2px] transition-colors ${
          isSelected ? 'bg-tg-blue/15' : ''
        } ${isOutgoing ? 'justify-end' : 'justify-start'}`}
      >
        {selectionMode && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleSelect();
            }}
            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mb-1 transition ${
              isSelected
                ? 'bg-tg-blue border-tg-blue text-white'
                : 'border-tg-text-secondary/50 bg-white/80 dark:bg-black/30'
            }`}
          >
            {isSelected && <Check className="w-3 h-3" />}
          </button>
        )}

        <div
          className={`relative max-w-[82%] sm:max-w-[68%] md:max-w-[540px] rounded-2xl px-3 py-1.5 shadow-tg-bubble ${
            isOutgoing
              ? `bg-tg-bubble-out dark:bg-tg-bubble-out-dark text-tg-text-primary dark:text-white ${
                  showTail ? 'rounded-br-sm bubble-tail-out' : ''
                }`
              : `bg-tg-bubble-in dark:bg-tg-bubble-in-dark text-tg-text-primary dark:text-white ${
                  showTail ? 'rounded-bl-sm bubble-tail-in' : ''
                }`
          }`}
        >
          {/* Group Sender Name */}
          {!isOutgoing && isGroup && sender && (
            <button
              onClick={onOpenSenderProfile}
              style={{ color: sender.avatarColor }}
              className="block text-[12.5px] font-semibold leading-snug mb-0.5 hover:underline text-left"
            >
              {sender.name}
            </button>
          )}

          {/* Forwarded Header */}
          {message.forwardedFrom && (
            <div className="text-[12px] text-tg-blue dark:text-white/85 font-medium mb-1">
              Forwarded from {message.forwardedFrom.fromName}
            </div>
          )}

          {/* Reply Preview */}
          {repliedMessage && (
            <div
              className={`border-l-2 pl-2 py-0.5 mb-1.5 rounded-r text-[12.5px] ${
                isOutgoing
                  ? 'border-tg-blue dark:border-white/70 bg-black/[0.04] dark:bg-white/10'
                  : 'border-tg-blue bg-tg-blue/[0.06] dark:bg-white/5'
              }`}
            >
              <div className="font-semibold text-tg-blue dark:text-white/90 text-[12px] truncate">
                {repliedSender?.name || 'Message'}
              </div>
              <div className="text-tg-text-secondary dark:text-white/75 truncate">
                {repliedMessage.text || repliedMessage.attachment?.name || repliedMessage.type}
              </div>
            </div>
          )}

          {/* Image Attachment */}
          {message.type === 'image' && message.attachment && (
            <div
              onClick={() =>
                openLightbox({
                  url: message.attachment!.url,
                  type: 'image',
                  name: message.attachment!.name,
                })
              }
              className="mb-1.5 -mx-1.5 -mt-0.5 rounded-xl overflow-hidden cursor-pointer"
            >
              <img
                src={message.attachment.url}
                alt={message.attachment.name}
                className="max-h-72 w-full object-cover"
              />
            </div>
          )}

          {/* Video Attachment */}
          {message.type === 'video' && message.attachment && (
            <div
              onClick={() =>
                openLightbox({
                  url: message.attachment!.url,
                  type: 'video',
                  name: message.attachment!.name,
                })
              }
              className="relative mb-1.5 -mx-1.5 -mt-0.5 rounded-xl overflow-hidden cursor-pointer bg-black"
            >
              <video src={message.attachment.url} className="max-h-72 w-full object-cover" />
              <div className="absolute inset-0 flex items-center justify-center bg-black/25">
                <div className="w-12 h-12 rounded-full bg-black/60 text-white flex items-center justify-center">
                  <Play className="w-5 h-5 ml-0.5" />
                </div>
              </div>
            </div>
          )}

          {/* Document Attachment */}
          {message.type === 'document' && message.attachment && (
            <a
              href={message.attachment.url}
              download={message.attachment.name}
              className="flex items-center gap-3 p-2 mb-1 rounded-xl bg-black/[0.04] dark:bg-white/10 hover:bg-black/[0.08] transition"
            >
              <div className="w-10 h-10 rounded-xl bg-tg-blue text-white flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[13.5px] font-semibold truncate">
                  {message.attachment.name}
                </div>
                <div className="text-[11.5px] text-tg-text-secondary dark:text-white/75">
                  {formatFileSize(message.attachment.size)}
                </div>
              </div>
              <Download className="w-4 h-4 text-tg-text-secondary dark:text-white/80 shrink-0" />
            </a>
          )}

          {/* Voice or Audio Attachment */}
          {(message.type === 'voice' || message.type === 'audio') && message.attachment && (
            <AudioMessageBubble
              attachment={message.attachment}
              isVoice={message.type === 'voice'}
              isOutgoing={isOutgoing}
              messageId={message.id}
              chatId={message.chatId}
            />
          )}

          {/* Text + Inline Meta */}
          {message.text && (
            <div className="text-[14.5px] leading-[1.38] whitespace-pre-wrap break-words select-text-msg">
              {message.text}
              <span className="inline-block w-16" />
            </div>
          )}

          {/* Reactions */}
          {message.reactions.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1.5 mb-0.5">
              {message.reactions.map((r) => {
                const reactedByMe = r.userIds.includes(currentUserId);
                return (
                  <button
                    key={r.emoji}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleReaction(r.emoji);
                    }}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[12px] font-medium transition ${
                      reactedByMe
                        ? 'bg-tg-blue text-white'
                        : 'bg-black/[0.06] dark:bg-white/15 text-tg-text-primary dark:text-white hover:bg-black/10'
                    }`}
                  >
                    <span>{r.emoji}</span>
                    <span>{r.userIds.length}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Timestamp & Read Receipts */}
          <div
            className={`flex items-center justify-end gap-1 text-[11px] leading-none mt-0.5 ${
              isOutgoing
                ? 'text-[#4FAE4E] dark:text-white/75'
                : 'text-tg-text-secondary dark:text-tg-text-dark-secondary'
            }`}
          >
            {message.isEdited && <span className="italic mr-0.5">edited</span>}
            <span>{formatMessageTime(message.createdAt)}</span>
            {isOutgoing && (
              <span>
                {message.status === 'read' ? (
                  <CheckCheck className="w-3.5 h-3.5" />
                ) : (
                  <Check className="w-3.5 h-3.5" />
                )}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Context Menu */}
      {menuPos && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setMenuPos(null)} />
          <div
            style={{ top: menuPos.y, left: menuPos.x }}
            className="fixed z-50 w-52 bg-white dark:bg-tg-bg-dark rounded-2xl shadow-tg-modal border border-tg-border-light dark:border-tg-border-dark py-1.5 animate-tg-pop"
          >
            {/* Quick Reactions Row */}
            <div className="flex items-center justify-between px-2.5 py-1.5 border-b border-tg-border-light dark:border-tg-border-dark mb-1">
              {QUICK_REACTIONS.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => {
                    onToggleReaction(emoji);
                    setMenuPos(null);
                  }}
                  className="text-[18px] hover:scale-125 transition-transform px-0.5"
                >
                  {emoji}
                </button>
              ))}
            </div>

            <ContextItem
              icon={<Reply className="w-4 h-4" />}
              label="Reply"
              onClick={() => {
                onReply();
                setMenuPos(null);
              }}
            />
            <ContextItem
              icon={<Forward className="w-4 h-4" />}
              label="Forward"
              onClick={() => {
                onForward();
                setMenuPos(null);
              }}
            />
            {isOutgoing && message.type === 'text' && (
              <ContextItem
                icon={<Edit3 className="w-4 h-4" />}
                label="Edit"
                onClick={() => {
                  onEdit();
                  setMenuPos(null);
                }}
              />
            )}
            {message.text && (
              <ContextItem
                icon={<Copy className="w-4 h-4" />}
                label="Copy Text"
                onClick={handleCopy}
              />
            )}
            <ContextItem
              icon={<Pin className="w-4 h-4" />}
              label={message.isPinned ? 'Unpin' : 'Pin'}
              onClick={() => {
                onPin();
                setMenuPos(null);
              }}
            />
            <ContextItem
              icon={<CheckSquare className="w-4 h-4" />}
              label="Select"
              onClick={() => {
                onToggleSelect();
                setMenuPos(null);
              }}
            />
            <ContextItem
              icon={<Trash2 className="w-4 h-4 text-red-500" />}
              label="Delete"
              danger
              onClick={() => {
                onDelete();
                setMenuPos(null);
              }}
            />
          </div>
        </>
      )}
    </>
  );
};

const ContextItem: React.FC<{
  icon: React.ReactNode;
  label: string;
  danger?: boolean;
  onClick: () => void;
}> = ({ icon, label, danger, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-3.5 py-2 text-[13.5px] hover:bg-black/5 dark:hover:bg-white/5 transition ${
      danger ? 'text-red-500' : 'text-tg-text-primary dark:text-white'
    }`}
  >
    <span className={danger ? 'text-red-500' : 'text-tg-text-secondary'}>{icon}</span>
    <span>{label}</span>
  </button>
);
