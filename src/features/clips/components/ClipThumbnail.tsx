import { useState } from 'react';

export interface ClipThumbnailProps {
    src: string;
    alt?: string;
    isAboveFold?: boolean;
    isPriority?: boolean;
}

export function ClipThumbnail({ src, alt = '', isAboveFold = false, isPriority = false }: ClipThumbnailProps) {
    const [isLoaded, setIsLoaded] = useState(false);

    return (
        <div className="relative aspect-video w-full overflow-hidden bg-bg-secondary">
            {!isLoaded && (
                <div className="absolute inset-0 animate-pulse bg-text-main/5" />
            )}
            <img
                src={src}
                alt={alt}
                loading={isAboveFold ? 'eager' : 'lazy'}
                fetchPriority={isPriority ? 'high' : undefined}
                onLoad={() => setIsLoaded(true)}
                className={`aspect-video w-full object-cover transition-all duration-500 ease-out group-hover/card:scale-105 group-hover/card:brightness-[0.9] ${
                    isLoaded ? 'opacity-100 scale-100 blur-0' : 'opacity-0 scale-95 blur-[2px]'
                }`}
            />
        </div>
    );
}