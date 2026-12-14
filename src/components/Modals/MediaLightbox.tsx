import React from 'react';
import { X, Download } from 'lucide-react';
import { useUIStore } from '../../store/useUIStore';

export const MediaLightbox: React.FC = () => {
  const { activeModal, lightboxMedia, openModal } = useUIStore();

  if (activeModal !== 'lightbox' || !lightboxMedia) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-center p-4 animate-tg-pop"
      onClick={() => openModal(null)}
    >
      <div
        className="w-full max-w-4xl flex items-center justify-between mb-3"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="text-white/90 text-[14px] font-medium truncate">
          {lightboxMedia.name || 'Media Preview'}
        </span>
        <div className="flex items-center gap-2">
          <a
            href={lightboxMedia.url}
            download={lightboxMedia.name || 'download'}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
            title="Download"
          >
            <Download className="w-5 h-5" />
          </a>
          <button
            onClick={() => openModal(null)}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div
        className="max-w-4xl max-h-[82vh] flex items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        {lightboxMedia.type === 'video' ? (
          <video
            src={lightboxMedia.url}
            controls
            autoPlay
            className="max-h-[80vh] max-w-full rounded-xl"
          />
        ) : (
          <img
            src={lightboxMedia.url}
            alt={lightboxMedia.name}
            className="max-h-[80vh] max-w-full rounded-xl object-contain"
          />
        )}
      </div>
    </div>
  );
};
