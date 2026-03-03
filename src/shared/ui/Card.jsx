import React from 'react';
import { motion } from 'framer-motion'; // eslint-disable-line no-unused-vars
import { cn } from '../lib/utils';

export function Card({ children, className, onClick, noPadding = false, delay = 0 }) {
    return (
        <motion.div
            onClick={onClick}
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
                duration: 0.8,
                delay: delay * 0.1,
                ease: [0.16, 1, 0.3, 1]
            }}
            whileHover={onClick ? {
                y: -5,
                scale: 1.015,
                transition: { type: "spring", stiffness: 400, damping: 10 }
            } : {}}
            whileTap={onClick ? { scale: 0.97 } : {}}
            className={cn(
                "bg-surface rounded-[32px] overflow-hidden relative border border-border group",
                !noPadding && "p-6 sm:p-8",
                onClick && "cursor-pointer",
                className
            )}
        >
            {/* Border Beam Effect */}
            {onClick && (
                <div className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-700">
                    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent to-transparent" />
                </div>
            )}
            {children}
        </motion.div>
    );
}
