import { motion } from 'framer-motion';
import { AnimatedAmount } from '../../../shared/ui/AnimatedAmount';

export function LeaderboardUserRow({ currentUser }) {
    if (!currentUser) return null;

    return (
        <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black via-black/90 to-transparent pointer-events-none">
            <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="bg-white text-black shadow-[0_0_40px_rgba(255,255,255,0.2)] rounded-[28px] p-5 flex items-center pointer-events-auto"
            >
                <div className="w-10 text-xl font-black text-center tracking-tighter">
                    {currentUser.rank}
                </div>

                <div className="w-12 h-12 rounded-full border border-black/10 bg-black/5 flex items-center justify-center mx-3 shrink-0">
                    <div className="w-6 h-6 bg-black/20 rounded-full" />
                </div>

                <div className="flex-1 flex flex-col justify-center min-w-0">
                    <span className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40">Вы</span>
                    <span className="font-black text-[13px] uppercase tracking-[0.1em] truncate pr-2">
                        {currentUser.name}
                    </span>
                </div>

                <div className="flex items-center gap-6 pr-2">
                    <div className="text-[11px] font-bold opacity-40 uppercase tracking-widest">
                        {currentUser.boxes || 0}
                    </div>
                    <div className="text-2xl font-light tracking-tighter w-12 text-right">
                        <AnimatedAmount value={currentUser.kpi} />
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
