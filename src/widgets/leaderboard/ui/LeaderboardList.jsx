import { motion } from 'framer-motion';
import { AnimatedAmount } from '../../../shared/ui/AnimatedAmount';

const getRankColor = (rank) => {
    if (rank === 1) return 'text-white drop-shadow-[0_0_15px_rgba(255,255,255,1)] font-black';
    if (rank === 2) return 'text-white/80 drop-shadow-[0_0_10px_rgba(255,255,255,0.6)] font-bold';
    if (rank === 3) return 'text-white/60 drop-shadow-[0_0_8px_rgba(255,255,255,0.4)] font-bold';
    return 'text-white/40 font-medium';
};

export function LeaderboardList({ others }) {
    if (!others.length) return null;

    return (
        <div className="flex flex-col gap-1 px-4">
            {others.map((leader, i) => (
                <motion.div
                    key={leader.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className="flex items-center p-3 rounded-[24px] bg-white/[0.03] border border-white/5 relative group hover:bg-white/[0.08] transition-all duration-300"
                >
                    <div className="w-8 text-[12px] font-black text-center text-white/40">
                        {leader.rank}
                    </div>

                    <div className="w-10 h-10 rounded-full border border-white/20 bg-white/5 flex items-center justify-center mx-3 shrink-0">
                        <div className="w-5 h-5 bg-white/20 rounded-full" />
                    </div>

                    <div className="flex-1 flex flex-col justify-center min-w-0">
                        <span className="font-black text-[11px] uppercase tracking-[0.1em] text-white/90 truncate pr-2">
                            {leader.name}
                        </span>
                    </div>

                    <div className="flex items-center gap-6 pr-2">
                        <div className="text-[10px] font-bold text-white/40 uppercase tracking-widest">
                            {leader.boxes || 0}
                        </div>
                        <div className="text-xl font-light tracking-tighter text-white w-12 text-right">
                            <AnimatedAmount value={leader.kpi} />
                        </div>
                    </div>
                </motion.div>
            ))}
        </div>
    );
}
