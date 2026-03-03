import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion'; // eslint-disable-line no-unused-vars
import { useNavigate } from 'react-router-dom';
import { Settings, ChevronDown, ChevronUp, User, Globe, Trophy, Target } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '../shared/lib/utils';
import { useWorkEntity } from '../entities/work/hooks/useWorkEntity';
import { ObsidianCrystal } from '../shared/ui/ObsidianCrystal';
import { OrbitalRing } from '../shared/ui/OrbitalRing';
import { AnimatedAmount } from '../shared/ui/AnimatedAmount';
import { useSwipeable } from 'react-swipeable';

export default function SingularityPage() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const today = new Date();
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);

    // JARVIS: Using optimized data layer (Phase 3 + Phase 4)
    const { stats, mainBalance, settings } = useWorkEntity(today);

    // Horizontal Swiper State
    const [pageIndex, setPageIndex] = useState(1); // 0: Hours, 1: Balance, 2: KPI

    // Root swipe handlers for gestures
    const swipeHandlers = useSwipeable({
        onSwipedDown: () => {
            navigate('/days');
        },
        onSwipedUp: () => {
            navigate('/leaderboard');
        },
        onSwipedLeft: () => {
            if (pageIndex < 2) {
                setPageIndex(pageIndex + 1);
            }
        },
        onSwipedRight: () => {
            if (pageIndex > 0) {
                setPageIndex(pageIndex - 1);
            }
        },
        preventDefaultTouchmoveEvent: true,
        trackMouse: true
    });
    return (
        <motion.div
            {...swipeHandlers}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            transition={{ type: "spring", damping: 25, stiffness: 120 }}
            className="fixed inset-0 bg-transparent text-white overflow-hidden flex flex-col items-center justify-center font-['Outfit'] select-none"
        >

            {/* BACKGROUND ARTEFACT (Orbital Rings) - ПОЗАДИ КРИСТАЛЛА, ТУЛТИПЫ ПОВЕРХ */}
            <OrbitalRing
                goals={settings?.goals || []}
                currentBalance={mainBalance}
                currency={settings?.mainCurrency || 'PLN'}
            />

            {/* BACKGROUND ARTEFACT (Obsidian Star) - СПЕРЕДИ */}
            <div className="absolute inset-0 flex items-center justify-center -z-10 pointer-events-none">
                <ObsidianCrystal kpi={stats.averageCartonsPerHour} />
            </div>

            {/* TOP BAR / SETTINGS MENU */}
            <div className="absolute top-10 left-0 right-0 px-8 flex justify-end items-start z-[100]">
                <div className="flex flex-col items-end gap-3">
                    <motion.button
                        whileTap={{ scale: 0.9 }}
                        onClick={() => setIsSettingsOpen(!isSettingsOpen)}
                        className={cn(
                            "p-3 rounded-2xl transition-all duration-300",
                            isSettingsOpen ? "bg-white text-black" : "cosmic-surface opacity-60 hover:opacity-100 text-white"
                        )}
                    >
                        <Settings size={22} strokeWidth={1.5} />
                    </motion.button>

                    <AnimatePresence>
                        {isSettingsOpen && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.8, y: -20, filter: 'blur(10px)' }}
                                animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
                                exit={{ opacity: 0, scale: 0.8, y: -20, filter: 'blur(10px)' }}
                                className="flex flex-col gap-3"
                            >
                                {/* 1. User Settings (Rates) */}
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => navigate('/settings', { state: { category: 'user' } })}
                                    className="p-3 cosmic-surface rounded-xl flex items-center justify-center hover:border-white/30 transition-all group"
                                    title="Rates"
                                >
                                    <User size={18} strokeWidth={2} className="text-white/60 group-hover:text-white" />
                                </motion.button>

                                {/* 2. Main Settings (Language) */}
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => navigate('/settings', { state: { category: 'main' } })}
                                    className="p-3 cosmic-surface rounded-xl flex items-center justify-center hover:border-white/30 transition-all group"
                                    title="General"
                                >
                                    <Globe size={18} strokeWidth={2} className="text-white/60 group-hover:text-white" />
                                </motion.button>

                                {/* 3. Goals Settings */}
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => navigate('/settings', { state: { category: 'goals' } })}
                                    className="p-3 cosmic-surface rounded-xl flex items-center justify-center hover:border-white/30 transition-all group"
                                    title="Goals"
                                >
                                    <Target size={18} strokeWidth={2} className="text-white/60 group-hover:text-white" />
                                </motion.button>

                                {/* 4. Ladder Settings */}
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => navigate('/settings', { state: { category: 'ladder' } })}
                                    className="p-3 cosmic-surface rounded-xl flex items-center justify-center hover:border-white/30 transition-all group"
                                    title="Leaderboard"
                                >
                                    <Trophy size={18} strokeWidth={2} className="text-white/60 group-hover:text-white" />
                                </motion.button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {/* GESTURAL CONTENT STACK */}
            <motion.div
                animate={{ x: `-${pageIndex * 100}%` }}
                transition={{ type: "spring", damping: 25, stiffness: 120, mass: 0.8 }}
                className="flex w-full h-full pointer-events-none"
            >
                {/* 0. HOURS */}
                <div className="min-w-full h-full flex flex-col items-center justify-center text-center px-10">
                    <span className="text-[10px] font-black uppercase tracking-[0.4em] text-white/70 mb-2">[ {t('singularity.timeInvested')} ]</span>
                    <div className="text-7xl font-light tracking-tighter mb-2 text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]">
                        <AnimatedAmount value={stats.totalHours} />
                    </div>
                    <span className="text-sm font-light uppercase tracking-[0.2em] text-white/50">{t('singularity.hoursRecorded')}</span>
                </div>

                {/* 1. BALANCE (Center) */}
                <div
                    className="min-w-full h-full flex flex-col items-center justify-center text-center px-10 relative"
                >
                    <div className="flex flex-col items-center">
                        <span className="text-[10px] font-black uppercase tracking-[0.4em] text-white/70 mb-2">[ {t('singularity.pureBalance')} ]</span>
                        <div
                            className="text-8xl font-light tracking-tighter mb-2 flex flex-row items-start justify-center gap-1 text-white organic-pulse"
                            style={{ textShadow: '0 0 60px rgba(255,255,255,0.35), 0 0 20px rgba(255,255,255,0.15)' }}
                        >
                            <AnimatedAmount value={mainBalance} />
                            <span className="text-2xl text-white/60 font-light mt-2 tracking-widest">PLN</span>
                        </div>
                        <span className="text-sm font-light uppercase tracking-[0.2em] text-white/50">{t('singularity.monthlyTotal')}</span>
                    </div>

                    {/* Hint for Swipe Up (Leaderboard) */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.2 }}
                        className="absolute top-24 flex flex-col items-center gap-2"
                    >
                        <ChevronUp size={16} />
                        <span className="text-[10px] uppercase tracking-[0.3em]">Leaderboard</span>
                    </motion.div>

                    {/* Hint for Swipe Down (Calendar) */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.2 }}
                        className="absolute bottom-16 flex flex-col items-center gap-2"
                    >
                        <span className="text-[10px] uppercase tracking-[0.3em]">{t('singularity.swipeDown')}</span>
                        <ChevronDown size={16} />
                    </motion.div>
                </div>

                {/* 2. KPI */}
                <div className="min-w-full h-full flex flex-col items-center justify-center text-center px-10">
                    <span className="text-[10px] font-black uppercase tracking-[0.4em] text-white/70 mb-2">[ {t('singularity.performance')} ]</span>
                    <div
                        className="text-7xl font-light tracking-tighter mb-2 text-white organic-pulse"
                        style={{ textShadow: stats.averageCartonsPerHour >= 120 ? '0 0 40px rgba(255,255,255,0.6)' : 'none' }}
                    >
                        <span>
                            <AnimatedAmount value={stats.averageCartonsPerHour} />
                        </span>
                    </div>
                    <span className="text-sm font-light uppercase tracking-[0.2em] text-white/50">{t('singularity.cartonsPerHour')}</span>
                </div>
            </motion.div>

        </motion.div>
    );
}
