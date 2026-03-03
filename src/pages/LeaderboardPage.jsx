import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { useSwipeable } from 'react-swipeable';
import { useLeaderboardStore } from '../entities/leaderboard/model/leaderboardStore';
import { LeaderboardPodium } from '../widgets/leaderboard/ui/LeaderboardPodium';
import { LeaderboardList } from '../widgets/leaderboard/ui/LeaderboardList';
import { LeaderboardUserRow } from '../widgets/leaderboard/ui/LeaderboardUserRow';
import { LeaderboardOnboarding } from '../features/leaderboard/ui/LeaderboardOnboarding';

export default function LeaderboardPage() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { leaders, isOnboarded, hasQualified, isLoading, initialize, clearSubscription, subscribeToTop } =
        useLeaderboardStore();

    useEffect(() => {
        initialize();
        return () => clearSubscription();
    }, [initialize, clearSubscription]);

    useEffect(() => {
        if (isOnboarded) subscribeToTop('kpi');
    }, [isOnboarded, subscribeToTop]);

    const displayLeaders = [...leaders]
        .filter((l) => l.hasQualified && l.isPublic !== false)
        .map((l, index) => ({ ...l, rank: index + 1 }));

    const top3 = displayLeaders.slice(0, 3);
    const others = displayLeaders.slice(3);


    const userHash = localStorage.getItem('userHash');
    const currentUser = displayLeaders.find((l) => l.id === userHash);

    const swipeHandlers = useSwipeable({
        onSwipedDown: () => navigate('/'),
        preventDefaultTouchmoveEvent: true,
        trackMouse: true,
    });


    return (
        <motion.div
            {...swipeHandlers}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            transition={{ type: 'spring', damping: 25, stiffness: 120 }}
            className="fixed inset-0 bg-transparent text-white font-['Outfit'] overflow-hidden flex flex-col select-none"
        >
            {/* Ambient glow */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-40">
                <div className="w-[150vw] h-[150vw] bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.05)_0%,_transparent_50%)]" />
            </div>

            <div className="relative z-10 flex flex-col h-full w-full max-w-xl mx-auto pt-12 px-6">
                {/* Header */}
                <div className="flex flex-col items-center mb-6 relative">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.3 }}
                        className="absolute -top-6 flex flex-col items-center"
                    >
                        <ChevronDown size={14} />
                        <span className="text-[10px] uppercase tracking-[0.3em] mt-1 font-light opacity-80">Swipe Down</span>
                    </motion.div>

                    <h1 className="text-3xl font-light tracking-[0.4em] text-center mt-8 drop-shadow-[0_0_20px_rgba(255,255,255,0.2)]">
                        LEADER<span className="font-bold">BOARD</span>
                    </h1>
                </div>

                <AnimatePresence>
                    {!isLoading && !isOnboarded && <LeaderboardOnboarding />}
                </AnimatePresence>

                {/* Main content */}
                {!isLoading && isOnboarded && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, ease: 'easeOut' }}
                        className="flex-1 flex flex-col min-h-0"
                    >
                        {/* Qualification warning */}
                        {!hasQualified && (
                            <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-4 mb-4 mt-2">
                                <span className="text-sm font-bold text-white/90 block mb-1 uppercase tracking-wider">
                                    {t('leaderboard.qualificationFailed')}
                                </span>
                                <span className="text-xs text-white/70 font-light leading-relaxed">
                                    {t('leaderboard.qualificationHint')}
                                </span>
                            </div>
                        )}

                        <div className="flex justify-between mb-2 px-6">
                            <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40">{t('leaderboard.participant')}</span>
                            <div className="flex gap-8">
                                <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40">{t('leaderboard.boxes')}</span>
                                <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40 w-12 text-right">{t('leaderboard.kpi')}</span>
                            </div>
                        </div>

                        {/* List */}
                        <div className="flex-1 overflow-y-auto pb-24 hide-scrollbar flex flex-col relative">
                            {isLoading ? (
                                <div className="flex flex-col gap-4 mt-10">
                                    {[1, 2, 3, 4, 5].map((s) => (
                                        <div key={s} className="h-16 rounded-2xl bg-white/5 animate-pulse border border-white/5 mx-2" />
                                    ))}
                                </div>
                            ) : (
                                <>
                                    <LeaderboardPodium top3={top3} />
                                    <LeaderboardList others={others} />
                                    {displayLeaders.length === 0 && (
                                        <div className="flex-1 flex flex-col items-center justify-center text-white/30 text-center font-light mt-10">
                                            <p className="tracking-widest uppercase text-sm mb-2">{t('leaderboard.empty')}</p>
                                            <p className="text-[10px] opacity-60 uppercase tracking-widest">
                                                {t('leaderboard.noParticipants')}
                                            </p>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>

                        {!isLoading && <LeaderboardUserRow currentUser={currentUser} />}
                    </motion.div>
                )}
            </div>
        </motion.div>
    );
}
