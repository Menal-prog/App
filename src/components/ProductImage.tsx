import { Shirt } from 'lucide-react';
import { useState } from 'react';

interface ProductImageProps {
  src: string;
  alt: string;
  label?: string;
  className?: string;
}

export function ProductImage({ src, alt, label, className = '' }: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-stone-100 to-stone-200 text-stone-500 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Shirt className="h-8 w-8 stroke-[1.25] text-stone-400" aria-hidden="true" />
        {label && <span className="mt-2 px-4 text-center text-xs font-medium text-stone-500">{label}</span>}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
