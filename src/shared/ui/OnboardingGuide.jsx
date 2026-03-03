import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion'; // eslint-disable-line no-unused-vars
import { useTranslation } from 'react-i18next';
import { useSwipeable } from 'react-swipeable';
import { Settings, Check, X, Bell, ChevronLeft, ChevronRight, ArrowDownUp, Target } from 'lucide-react';
import { createPortal } from 'react-dom';
import { ObsidianCrystal } from './ObsidianCrystal';

export const OnboardingGuide = ({ onComplete, onClose }) => {
    const { t } = useTranslation();
    const [isVisible, setIsVisible] = useState(false);
    const [pageIndex, setPageIndex] = useState(0); // 0: Intro, 1: Gestures, 2: Calendar, 3: Settings, 4: Goals, 5: Sync

    useEffect(() => {
        const hasSeen = localStorage.getItem('obsidian_guide_seen');
        if (!hasSeen) {
            setTimeout(() => setIsVisible(true), 0);
        } else {
            onComplete && onComplete();
        }
    }, [onComplete]);

    const handleComplete = () => {
        localStorage.setItem('obsidian_guide_seen', 'true');
        setIsVisible(false);
        setTimeout(() => {
            onComplete && onComplete();
            if (onClose) onClose();
        }, 500);
    };

    const swipeHandlers = useSwipeable({
        onSwipedLeft: () => {
            if (pageIndex < 5) setPageIndex(pageIndex + 1);
        },
        onSwipedRight: () => {
            if (pageIndex > 0) setPageIndex(pageIndex - 1);
        },
        trackMouse: true
    });

    if (!isVisible) return null;

    return createPortal(
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8 }}
                className="fixed inset-0 z-[5000] bg-black/90 backdrop-blur-xl text-white flex flex-col items-center justify-center font-['Outfit'] select-none overflow-hidden"
                {...swipeHandlers}
            >
                {/* Background Aura */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-30">
                    <div className="w-[120vw] h-[120vw] bg-purple-900/20 aurora-halo rounded-full mix-blend-screen blur-[100px]" />
                </div>

                <div className="absolute top-12 left-0 right-0 flex justify-center gap-4 z-50">
                    {[0, 1, 2, 3, 4, 5].map(idx => (
                        <div key={idx} className={`w-3 h-1 rounded-full transition-all duration-500 ${pageIndex === idx ? 'bg-white w-8 shadow-[0_0_10px_rgba(255,255,255,0.8)]' : 'bg-white/20'}`} />
                    ))}
                </div>

                <motion.div
                    animate={{ x: `-${pageIndex * 100}%` }}
                    transition={{ type: "spring", damping: 30, stiffness: 200, mass: 0.8 }}
                    className="flex w-full h-full"
                >
                    {/* PAGE 1: INTRO */}
                    <div className="min-w-full h-full flex flex-col items-center justify-center px-8 text-center relative z-10">
                        <motion.div
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ delay: 0.2, duration: 1 }}
                            className="mb-10 opacity-80"
                        >
                            <ObsidianCrystal />
                        </motion.div>
                        <h2 className="text-3xl font-light mb-4 tracking-[-0.05em] drop-shadow-lg">{t('onboarding.page1Title', 'Ваш кристалл продуктивности')}</h2>
                        <p className="text-sm font-light leading-loose opacity-60 max-w-[320px]">
                            {t('onboarding.page1Desc', 'Obsidian создан для предельной ясности. Отслеживайте часы работы, рассчитывайте премии за смену и держите свою мотивацию на максимуме.')}
                        </p>
                    </div>

                    {/* PAGE 2: GESTURES */}
                    <div className="min-w-full h-full flex flex-col items-center justify-center px-8 text-center relative z-10 pt-10">
                        <h2 className="text-3xl font-light mb-12 tracking-[-0.05em]">{t('onboarding.page2Title', 'Управление жестами')}</h2>

                        <div className="flex flex-col gap-10 w-full max-w-[320px] text-left">
                            <div className="flex items-center gap-5 group">
                                <div className="w-14 h-14 rounded-[20px] cosmic-surface flex items-center justify-center border border-white/10 group-hover:border-white/30 transition-all">
                                    <ArrowDownUp size={24} className="text-white opacity-80" />
                                </div>
                                <p className="text-sm opacity-60 font-light flex-1 leading-relaxed">
                                    {t('onboarding.gestureVertical', 'Свайп вниз открывает Календарь. Свайп вверх вызывает общий Рейтинг.')}
                                </p>
                            </div>

                            <div className="flex items-center gap-5 group">
                                <div className="w-14 h-14 rounded-[20px] cosmic-surface flex flex-col items-center justify-center border border-white/10 group-hover:border-white/30 transition-all">
                                    <div className="flex">
                                        <ChevronLeft size={16} className="text-white opacity-60" />
                                        <ChevronRight size={16} className="text-white opacity-60" />
                                    </div>
                                </div>
                                <p className="text-sm opacity-60 font-light flex-1 leading-relaxed">
                                    {t('onboarding.gestureTabs', 'Свайпы влево и вправо переключают KPI, Часы и Баланс.')}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* PAGE 3: CALENDAR */}
                    <div className="min-w-full h-full flex flex-col items-center justify-center px-8 text-center relative z-10 pt-10">
                        <motion.div
                            initial={{ scale: 0.8, opacity: 0 }}
                            whileInView={{ scale: 1, opacity: 1 }}
                            className="w-24 h-24 mb-10 rounded-[28px] cosmic-surface border border-white/20 flex items-center justify-center relative shadow-[0_0_30px_rgba(255,255,255,0.1)]"
                        >
                            <Bell size={36} className="text-white opacity-80" />
                            <div className="absolute -top-2 -right-2 w-6 h-6 bg-white rounded-full flex items-center justify-center">
                                <Check size={14} className="text-black" strokeWidth={3} />
                            </div>
                        </motion.div>
                        <h2 className="text-3xl font-light mb-4 tracking-[-0.05em]">{t('onboarding.page4Title', 'Календарь Смен')}</h2>
                        <p className="text-sm font-light leading-loose opacity-60 max-w-[320px]">
                            {t('onboarding.page4Desc', 'Свайп вниз на главном экране — и вы в Центре Управления. Нажимайте на любой день, чтобы записать часы или отметить выходной.')}
                        </p>
                    </div>

                    {/* PAGE 4: SETTINGS */}
                    <div className="min-w-full h-full flex flex-col items-center justify-center px-8 text-center relative z-10 pt-10">
                        <motion.div
                            initial={{ scale: 0.8, opacity: 0 }}
                            whileInView={{ scale: 1, opacity: 1 }}
                            className="w-24 h-24 mb-10 rounded-[28px] cosmic-surface border border-white/20 flex items-center justify-center relative shadow-[0_0_30px_rgba(255,255,255,0.1)]"
                        >
                            <Settings size={36} className="text-white opacity-80" />
                        </motion.div>
                        <h2 className="text-3xl font-light mb-4 tracking-[-0.05em]">{t('onboarding.page5Title', 'Гибкие Настройки')}</h2>
                        <p className="text-sm font-light leading-loose opacity-60 max-w-[320px]">
                            {t('onboarding.page5Desc', 'Obsidian подстраивается под вас. Установите свои ставки оплаты и выберите язык в меню настроек.')}
                        </p>
                    </div>

                    {/* PAGE 5: GOALS */}
                    <div className="min-w-full h-full flex flex-col items-center justify-center px-8 text-center relative z-10 pt-10">
                        <motion.div
                            initial={{ scale: 0.8, opacity: 0 }}
                            whileInView={{ scale: 1, opacity: 1 }}
                            className="w-24 h-24 mb-10 rounded-[28px] cosmic-surface border border-white/20 flex items-center justify-center relative shadow-[0_0_30px_rgba(255,255,255,0.1)]"
                        >
                            <Target size={36} className="text-white opacity-80" />
                        </motion.div>
                        <h2 className="text-3xl font-light mb-4 tracking-[-0.05em]">{t('onboarding.pageGoalsTitle', 'Орбиты Целей')}</h2>
                        <p className="text-sm font-light leading-loose opacity-60 max-w-[320px]">
                            {t('onboarding.pageGoalsDesc', 'Задавайте финансовые цели в настройках. Они появятся в виде орбитальных колец вокруг кристалла, наглядно отображая ваш прогресс.')}
                        </p>
                    </div>

                    {/* PAGE 6: SYNC & START */}
                    <div className="min-w-full h-full flex flex-col items-center justify-center px-8 text-center relative z-10 pt-10">
                        <motion.div
                            initial={{ scale: 0.8, opacity: 0 }}
                            whileInView={{ scale: 1, opacity: 1 }}
                            transition={{ duration: 0.5 }}
                            className="w-24 h-24 mb-10 rounded-full cosmic-surface border border-white/20 flex items-center justify-center relative shadow-[0_0_30px_rgba(255,255,255,0.1)]"
                        >
                            <div className="absolute inset-0 bg-white/5 rounded-full animate-pulse-gentle" />
                            <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center">
                                <div className="w-6 h-6 bg-white rounded-full animate-pulse" />
                            </div>
                        </motion.div>

                        <h2 className="text-3xl font-light mb-4 tracking-[-0.05em]">{t('onboarding.page3Title', 'Obsidian Cloud')}</h2>
                        <p className="text-sm font-light leading-loose opacity-60 max-w-[320px] mb-16">
                            {t('onboarding.page3Desc', 'Ваш профиль и все записанные смены надежно защищены и автоматически синхронизируются с облаком.')}
                        </p>

                        <motion.button
                            whileTap={{ scale: 0.95 }}
                            onClick={() => { handleComplete(); }}
                            className="w-full max-w-[320px] btn-cosmic py-5 rounded-[24px] font-black uppercase tracking-[0.2em] shadow-[0_0_20px_rgba(255,255,255,0.15)] flex justify-center items-center gap-3 active:scale-95 transition-all text-sm"
                        >
                            <Check size={18} strokeWidth={3} />
                            {t('onboarding.finishButton', 'Инициализировать')}
                        </motion.button>
                    </div>
                </motion.div>

                {/* Navigation Hint */}
                {pageIndex < 5 && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="absolute bottom-12 text-[10px] font-black uppercase tracking-[0.2em] text-white/30 flex items-center gap-2 animate-pulse"
                    >
                        {t('onboarding.swipeHint', 'Свайп влево')} <ChevronRight size={14} />
                    </motion.div>
                )}
            </motion.div>
        </AnimatePresence>,
        document.body
    );
};
