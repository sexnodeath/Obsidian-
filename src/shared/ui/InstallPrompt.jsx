import { useState, useEffect } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import { X, Download, Share, PlusSquare } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export const InstallPrompt = () => {
    const { t } = useTranslation();
    const [deferredPrompt, setDeferredPrompt] = useState(null);
    const [platform, setPlatform] = useState(null); // 'android' | 'ios' | null
    const [showPrompt, setShowPrompt] = useState(false);

    useEffect(() => {
        // 1. Показываем только если юзер прошел онбординг (чтобы не спамить сразу)
        const hasSeenGuide = localStorage.getItem('obsidian_guide_seen');
        if (!hasSeenGuide) return;

        // 2. Если уже установлено как standalone — ничего не показываем
        const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
        if (isStandalone) return;

        // 3. Если пользователь вручную закрыл баннер ранее — не беспокоим его
        const isDismissed = localStorage.getItem('obsidian_install_prompt_dismissed');
        if (isDismissed) return;

        // Ловим нативное предложение об установке (Android / Chrome Desktop)
        const handleBeforeInstallPrompt = (e) => {
            e.preventDefault(); // Отменяем автоматический показ системного тултипа
            setDeferredPrompt(e);
            setPlatform('android');

            // Небольшая задержка, чтобы юзер успел освоиться на экране
            setTimeout(() => setShowPrompt(true), 3000);
        };

        window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

        // Детектим iOS (Safari / Chrome на iPhone/iPad)
        const userAgent = window.navigator.userAgent.toLowerCase();
        const isIOS = /iphone|ipad|ipod/.test(userAgent);

        if (isIOS && !isStandalone) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setPlatform('ios');
            setTimeout(() => setShowPrompt(true), 3000);
        }

        return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    }, []);

    const handleInstallClick = async () => {
        if (!deferredPrompt) return;

        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;

        if (outcome === 'accepted') {
            setShowPrompt(false);
            localStorage.setItem('obsidian_install_prompt_dismissed', 'true');
        }

        setDeferredPrompt(null);
    };

    const handleDismiss = () => {
        setShowPrompt(false);
        // Запоминаем, что юзер отказался
        localStorage.setItem('obsidian_install_prompt_dismissed', 'true');
    };

    if (!showPrompt || !platform) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ y: 150, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 150, opacity: 0 }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="fixed bottom-6 left-4 right-4 z-[9999] flex flex-col items-center"
            >
                <div className="w-full max-w-sm relative cosmic-surface rounded-3xl p-5 border border-white/20 shadow-[0_10px_40px_rgba(0,0,0,0.8)] backdrop-blur-3xl overflow-hidden before:absolute before:inset-0 before:bg-gradient-to-tr before:from-white/5 before:to-transparent before:pointer-events-none">

                    {/* Кнопка закрытия */}
                    <button
                        onClick={handleDismiss}
                        className="absolute top-3 right-3 p-2 text-white/40 hover:text-white transition-colors rounded-full hover:bg-white/10 z-10"
                    >
                        <X size={18} />
                    </button>

                    <div className="flex gap-4 items-start relative z-10">
                        {/* Иконка (светящийся кристалл или системная) */}
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-white/20 to-white/5 border border-white/30 flex items-center justify-center shrink-0 shadow-[0_0_15px_rgba(255,255,255,0.1)]">
                            <Download className="text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.8)]" size={24} />
                        </div>

                        <div className="flex-1 pr-6">
                            <h3 className="text-white font-bold text-lg leading-tight mb-1">
                                {t('install.title')}
                            </h3>
                            <p className="text-white/60 text-xs font-light leading-relaxed mb-4">
                                {platform === 'android' ? t('install.androidDesc') : t('install.iosDesc')}
                            </p>

                            {platform === 'android' ? (
                                <motion.button
                                    whileTap={{ scale: 0.95 }}
                                    onClick={handleInstallClick}
                                    className="w-full btn-cosmic py-3 rounded-xl text-xs font-black uppercase tracking-widest text-white shadow-[0_0_20px_rgba(255,255,255,0.2)]"
                                >
                                    {t('install.installBtn')}
                                </motion.button>
                            ) : (
                                <div className="flex items-center gap-3 bg-black/40 rounded-xl p-3 border border-white/10">
                                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-white/10 text-white">
                                        <Share size={14} />
                                    </div>
                                    <span className="text-white/40 text-xs flex-1 text-center font-bold tracking-widest">➜</span>
                                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-white/10 text-white">
                                        <PlusSquare size={14} />
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </motion.div>
        </AnimatePresence>
    );
};
