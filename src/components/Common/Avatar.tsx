import React from 'react';
import { Bookmark } from 'lucide-react';
import { getInitials } from '../../utils/formatters';

interface AvatarProps {
  name: string;
  src?: string;
  color?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  online?: boolean;
  isSaved?: boolean;
  className?: string;
}

const SIZE_MAP = {
  xs: 'w-7 h-7 text-[11px]',
  sm: 'w-9 h-9 text-xs',
  md: 'w-[46px] h-[46px] text-[15px]',
  lg: 'w-14 h-14 text-lg',
  xl: 'w-20 h-20 text-2xl',
};

export const Avatar: React.FC<AvatarProps> = ({
  name,
  src,
  color = '#3390EC',
  size = 'md',
  online = false,
  isSaved = false,
  className = '',
}) => {
  const sizeClass = SIZE_MAP[size];

  return (
    <div className={`relative inline-flex shrink-0 ${className}`}>
      {isSaved ? (
        <div
          className={`${sizeClass} rounded-full bg-tg-blue flex items-center justify-center text-white font-semibold select-none`}
        >
          <Bookmark className={size === 'sm' ? 'w-4 h-4 fill-white' : 'w-5 h-5 fill-white'} />
        </div>
      ) : src ? (
        <img
          src={src}
          alt={name}
          className={`${sizeClass} rounded-full object-cover select-none`}
        />
      ) : (
        <div
          style={{ backgroundColor: color }}
          className={`${sizeClass} rounded-full flex items-center justify-center text-white font-semibold select-none tracking-tight`}
        >
          {getInitials(name)}
        </div>
      )}

      {online && !isSaved && (
        <span
          className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-tg-green-online border-2 border-white dark:border-tg-bg-dark"
          title="Online"
        />
      )}
    </div>
  );
};
