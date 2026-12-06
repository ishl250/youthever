import React, { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';
import { cn } from '@/src/lib/utils';

interface ResponsiveImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  fallbackTitle?: string;
  aspectClassName?: string;
}

export function ResponsiveImage({
  src,
  alt,
  fallbackTitle,
  className,
  aspectClassName,
  loading = 'lazy',
  decoding = 'async',
  draggable = false,
  ...props
}: ResponsiveImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          'flex flex-col items-center justify-center bg-[#E3EFE7] text-[#174B3A] p-6 text-center',
          aspectClassName,
          className
        )}
      >
        <BookOpen className="h-8 w-8 mb-2 opacity-75" aria-hidden="true" />
        {fallbackTitle && (
          <span className="font-display text-sm font-semibold max-w-[24ch]">{fallbackTitle}</span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={loading}
      decoding={decoding}
      draggable={draggable}
      onError={() => setFailed(true)}
      className={cn('object-cover', className)}
      {...props}
    />
  );
}
