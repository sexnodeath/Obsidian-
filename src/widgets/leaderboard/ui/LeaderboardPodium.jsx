import { motion } from 'framer-motion';
import { Trophy } from 'lucide-react';
import { AnimatedAmount } from '../../../shared/ui/AnimatedAmount';

const getRankColor = (rank) => {
    if (rank === 1) return 'text-white drop-shadow-[0_0_15px_rgba(255,255,255,1)] font-black';
    if (rank === 2) return 'text-white/80 drop-shadow-[0_0_10px_rgba(255,255,255,0.6)] font-bold';
    if (rank === 3) return 'text-white/60 drop-shadow-[0_0_8px_rgba(255,255,255,0.4)] font-bold';
    return 'text-white/40 font-medium';
};

export function LeaderboardPodium({ top3 }) {
    if (!top3.length) return null;

    return (
        <div className="flex items-start justify-center mb-12 h-60 gap-4 mt-8">
            {[top3[1], top3[0], top3[2]].filter(Boolean).map((leader) => {
                const isFirst = leader.rank === 1;
                const isSecond = leader.rank === 2;

                const size = isFirst ? 'w-32 h-32' : 'w-24 h-24';
                const avatarSize = isFirst ? 'w-24 h-24' : 'w-16 h-16';
                const margin = isFirst ? 'mt-0' : 'mt-8';

                return (
                    <motion.div
                        key={'podium-' + leader.id}
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{
                            type: 'spring',
                            damping: 15,
                            stiffness: 100,
                            delay: isFirst ? 0 : 0.2,
                        }}
                        className={`flex flex-col items-center flex-1 ${margin}`}
                    >
                        {/* Circle Avatar Frame */}
                        <div className={`relative flex items-center justify-center rounded-full border-2 border-white/20 bg-white/5 ${size} mb-4`}>
                            <div className={`rounded-full bg-white/10 flex items-center justify-center border border-white/40 ${avatarSize}`}>
                                <div className="w-1/2 h-1/2 bg-white/20 rounded-full" />
                            </div>

                            {/* Rank Badge */}
                            <div className="absolute -bottom-2 bg-white text-black text-[12px] font-black w-6 h-6 rounded-full flex items-center justify-center shadow-[0_0_15px_rgba(255,255,255,0.5)]">
                                {leader.rank}
                            </div>
                        </div>

                        {/* Leader Info */}
                        <div className="flex flex-col items-center text-center">
                            <div className="text-[10px] text-white/40 font-bold uppercase tracking-widest mb-1">
                                {leader.boxes || 0}
                            </div>
                            <div className="text-xl font-light tracking-tighter text-white mb-1">
                                <AnimatedAmount value={leader.kpi} />
                            </div>
                            <div className="text-[9px] font-black uppercase tracking-[0.2em] text-white/90 max-w-[80px] truncate">
                                {leader.name}
                            </div>
                        </div>
                    </motion.div>
                );
            })}
        </div>
    );
}
