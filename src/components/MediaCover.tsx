import { useState } from 'react';
import { Film } from 'lucide-react';

interface MediaCoverProps {
  src: string | null | undefined;
  alt: string;
  accentColor?: string | null;
  fit?: 'cover' | 'natural';
  className?: string;
}

export function MediaCover({
  src,
  alt,
  accentColor,
  fit = 'cover',
  className = '',
}: MediaCoverProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center overflow-hidden bg-slate-200 p-3 text-center dark:bg-slate-800 ${
          fit === 'natural' ? 'aspect-[5/7] w-full' : ''
        } ${className}`}
        style={
          accentColor
            ? {
                backgroundImage: `linear-gradient(155deg, ${accentColor}26 0%, rgba(15, 23, 42, 0.08) 100%)`,
              }
            : undefined
        }
      >
        <Film className="mb-2 h-6 w-6 text-slate-400 dark:text-slate-500" aria-hidden="true" />
        <span className="line-clamp-3 text-xs font-medium text-slate-600 dark:text-slate-300">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={
        fit === 'natural'
          ? `block h-auto w-full ${className}`
          : `object-cover ${className}`
      }
    />
  );
}
