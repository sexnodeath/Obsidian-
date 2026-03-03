import React from 'react';
import { cn } from '../lib/utils';
import { BoxSelect } from 'lucide-react'; // Default icon

export function EmptyState({
    title = 'Нет данных',
    description = 'Здесь пока ничего нет',
    children,
    className
}) {
    return (
        <div className={cn(
            'flex flex-col items-center justify-center py-12 px-4 text-center w-full',
            'animate-fade-in',
            className
        )}>
            <div className="relative mb-4 group">
                {/* 
                 Анимация "дыхания" (pulse) на прозрачность и масштаб. 
                 Очень легкая для мобильных.
                */}
                <div className="absolute inset-0 bg-accent/20 blur-xl rounded-full scale-150 animate-pulse transition-opacity duration-1000 opacity-50"></div>

                <div className="relative w-20 h-20 rounded-2xl flex items-center justify-center bg-surface border border-white/5 shadow-lg">
                    <BoxSelect size={32} className="text-accent/80" />
                </div>
            </div>

            <h3 className="text-lg font-bold text-text-primary mb-1 mt-2">
                {title}
            </h3>
            <p className="text-sm text-text-secondary max-w-[250px] mx-auto opacity-80 leading-relaxed mb-4">
                {description}
            </p>

            {children && (
                <div className="mt-2">
                    {children}
                </div>
            )}
        </div>
    );
}
