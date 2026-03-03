import React from 'react';
import { motion, AnimatePresence } from 'framer-motion'; // eslint-disable-line no-unused-vars
import { X } from 'lucide-react';
import { createPortal } from 'react-dom';

export function Modal({ isOpen, onClose, title, children }) {
    if (!isOpen) return null;

    return createPortal(
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center font-['Outfit']">
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="absolute inset-0 bg-black/80 backdrop-blur-md"
                        onClick={() => { onClose(); }}
                    />

                    {/* Content */}
                    <motion.div
                        initial={{ y: "100%", opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: "100%", opacity: 0 }}
                        transition={{ type: "spring", damping: 25, stiffness: 300 }}
                        className="cosmic-surface w-full max-w-sm rounded-t-[32px] sm:rounded-[40px] p-6 shadow-[0_-20px_40px_rgba(0,0,0,0.8)] relative border-t-2 border-color-info/30 sm:border-2 sm:border-color-info/30 z-10 pb-12 overflow-hidden"
                        onClick={e => e.stopPropagation()}
                    >
                        {/* Glow Background inside modal */}
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[200%] h-32 bg-color-info/10 blur-[50px] pointer-events-none" />

                        <div className="flex justify-between items-center mb-8 relative z-10">
                            <h2 className="text-2xl font-light tracking-tight text-white">{title}</h2>
                            <button onClick={() => { onClose(); }} className="w-10 h-10 rounded-full flex items-center justify-center cosmic-surface hover:border-color-info/50 active:scale-90 transition-all group">
                                <X size={20} className="text-white/60 group-hover:text-white" />
                            </button>
                        </div>
                        <div className="relative z-10">
                            {children}
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>,
        document.body
    );
}

