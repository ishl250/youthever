import React, { useState } from 'react';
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
  ...props
}: ResponsiveImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          'flex flex-col items-center justify-center bg-[#DCE9E1] text-[#174B3A] p-6 text-center',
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
      onError={() => setFailed(true)}
      className={cn('object-cover', className)}
      {...props}
    />
  );
}
