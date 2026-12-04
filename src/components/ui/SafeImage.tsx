import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { cn } from '../../utils/format';

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackLabel?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className,
  fallbackLabel,
  loading = 'lazy',
  ...props
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt || fallbackLabel || 'Handmade craft preview'}
        className={cn(
          'flex flex-col items-center justify-center bg-gradient-to-br from-[#EEE5F5] via-[#FFF9F3] to-[#F5DDE6] text-[#54264F] p-4 text-center border border-[#54264F]/10',
          className
        )}
      >
        <Sparkles className="w-6 h-6 mb-2 opacity-70" />
        <span className="font-serif text-xs font-medium tracking-wide max-w-[160px] leading-snug">
          {fallbackLabel || alt || 'Made By Many Artisan Craft'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      onError={() => setFailed(true)}
      className={className}
      {...props}
    />
  );
};
