import React, { useState } from 'react';

const EMOJI_CATEGORIES = [
  {
    name: 'Smileys',
    emojis: ['😀', '😃', '😄', '😁', '😆', '😅', '🤣', '😂', '🙂', '😉', '😊', '😇', '🥰', '😍', '🤩', '😘', '😋', '😜', '🤪', '🤨', '🧐', '🤓', '😎', '🥳', '😏', '😒', '😔', '😢', '😭', '😤', '🤯', '😳', '🥺', '😴'],
  },
  {
    name: 'Gestures',
    emojis: ['👍', '👎', '👌', '✌️', '🤞', '🤟', '🤘', '🤙', '👋', '🙌', '👏', '🤝', '🙏', '💪', '🫶', '❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🔥', '✨', '🎉', '🚀', '💯', '⚡'],
  },
  {
    name: 'Music & Tech',
    emojis: ['🎵', '🎶', '🎧', '🎤', '🎸', '🎹', '💻', '📱', '📷', '🎥', '📁', '📌', '🔔', '🔒', '☕', '🍕', '🌍', '🌙', '⭐', '☀️'],
  },
];

interface EmojiPickerProps {
  onSelect: (emoji: string) => void;
  onClose: () => void;
}

export const EmojiPicker: React.FC<EmojiPickerProps> = ({ onSelect, onClose }) => {
  const [activeTab, setActiveTab] = useState(0);

  return (
    <>
      <div className="fixed inset-0 z-30" onClick={onClose} />
      <div className="absolute bottom-14 left-0 z-40 w-[300px] bg-white dark:bg-tg-bg-dark rounded-2xl shadow-tg-modal border border-tg-border-light dark:border-tg-border-dark overflow-hidden animate-tg-pop">
        <div className="flex border-b border-tg-border-light dark:border-tg-border-dark px-2 pt-2 gap-1">
          {EMOJI_CATEGORIES.map((cat, idx) => (
            <button
              key={cat.name}
              onClick={() => setActiveTab(idx)}
              className={`px-2.5 py-1.5 text-[12px] font-semibold rounded-t-lg transition ${
                activeTab === idx
                  ? 'text-tg-blue border-b-2 border-tg-blue'
                  : 'text-tg-text-secondary dark:text-tg-text-dark-secondary hover:text-tg-text-primary'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="p-2.5 grid grid-cols-7 gap-1 max-h-[210px] overflow-y-auto">
          {EMOJI_CATEGORIES[activeTab].emojis.map((emoji) => (
            <button
              key={emoji}
              onClick={() => onSelect(emoji)}
              className="h-9 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 text-[21px] flex items-center justify-center transition-transform active:scale-90"
            >
              {emoji}
            </button>
          ))}
        </div>
      </div>
    </>
  );
};
