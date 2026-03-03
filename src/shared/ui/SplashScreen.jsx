
import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion'; // eslint-disable-line no-unused-vars
import { useTranslation } from 'react-i18next';
import { ObsidianCrystal } from './ObsidianCrystal';

export const SplashScreen = ({ onComplete }) => {
    const { t } = useTranslation();
    const [isVisible, setIsVisible] = useState(true);

    useEffect(() => {
        // Hide splash screen after 1.8 seconds (allows animation to play)
        const timer = setTimeout(() => {
            setIsVisible(false);
        }, 1800);

        return () => clearTimeout(timer);
    }, []);

    const handleExitComplete = () => {
        if (onComplete) {
            onComplete();
        }
    };

    return (
        <AnimatePresence onExitComplete={handleExitComplete}>
            {isVisible && (
                <motion.div
                    key="splash"
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5, ease: "easeInOut" }}
                    className="fixed inset-0 z-[9999] bg-black text-white flex flex-col items-center justify-center font-['Outfit']"
                >
                    {/* Background Glow */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 0.4, scale: 1 }}
                        transition={{ duration: 1.5, ease: "easeOut" }}
                        className="absolute inset-0 flex items-center justify-center -z-10"
                    >
                        <div className="w-[80vw] h-[80vw] max-w-[500px] max-h-[500px] bg-[radial-gradient(circle_at_center,_#222222_0%,_transparent_60%)]" />
                    </motion.div>

                    {/* Crystal Logo */}
                    <motion.div
                        initial={{ scale: 0.8, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, ease: "backOut" }}
                        className="w-32 h-32 mb-8 relative flex items-center justify-center"
                    >
                        <div className="absolute inset-0 scale-[0.4]">
                            <ObsidianCrystal />
                        </div>
                    </motion.div>

                    {/* Welcome Text */}
                    <motion.h1
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.4, ease: "easeOut" }}
                        className="text-2xl font-light tracking-wider"
                    >
                        {t('onboarding.welcome')}
                    </motion.h1>

                    {/* Decorative Line */}
                    <motion.div
                        initial={{ width: 0, opacity: 0 }}
                        animate={{ width: "40px", opacity: 0.5 }}
                        transition={{ duration: 0.6, delay: 0.8 }}
                        className="h-[1px] bg-white mt-6"
                    />
                </motion.div>
            )}
        </AnimatePresence>
    );
};
