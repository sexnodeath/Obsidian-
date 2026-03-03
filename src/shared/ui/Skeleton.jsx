import React from 'react';
import { cn } from '../lib/utils';

export function Skeleton({ className, rounded = 'rounded-xl', ...props }) {
    return (
        <div
            className={cn(
                'relative overflow-hidden bg-white/5 border border-white/5',
                rounded,
                className
            )}
            {...props}
        >
            <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent animate-[shimmer_1.5s_infinite]" />
        </div>
    );
}

export function SkeletonText({ lines = 1, className, gap = 'gap-2' }) {
    return (
        <div className={cn('flex flex-col w-full', gap, className)}>
            {Array.from({ length: lines }).map((_, i) => (
                <Skeleton
                    key={i}
                    className={cn(
                        'h-4 w-full',
                        i === lines - 1 && lines > 1 ? 'w-2/3' : '' // Последняя строка короче
                    )}
                />
            ))}
        </div>
    );
}
