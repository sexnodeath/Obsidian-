import { useState } from 'react';
import { motion } from 'framer-motion';
import { Trophy, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLeaderboardStore } from '../../../entities/leaderboard/model/leaderboardStore';

export function LeaderboardOnboarding() {
    const navigate = useNavigate();
    const { joinLeaderboard } = useLeaderboardStore();

    const [localNickname, setLocalNickname] = useState('');
    const [nicknameError, setNicknameError] = useState('');

    const handleJoin = async () => {
        if (localNickname.trim().length <= 2) return;
        setNicknameError('');
        try {
            await joinLeaderboard(localNickname.trim());
        } catch (error) {
            if (error.message === 'nickname_taken') {
                setNicknameError('Этот никнейм уже занят');
            } else {
                setNicknameError('Ошибка регистрации');
            }
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.95, filter: 'blur(10px)' }}
            className="absolute inset-0 z-50 flex items-center justify-center p-6 bg-black/40 backdrop-blur-xl"
        >
            <div className="w-full max-w-sm flex flex-col items-center text-center p-10 bg-white/[0.02] border border-white/10 shadow-[0_0_50px_rgba(255,255,255,0.05)] rounded-[2rem] relative overflow-hidden">
                <button
                    onClick={() => navigate('/')}
                    className="absolute top-4 right-4 text-white/30 hover:text-white transition-colors"
                >
                    <X size={20} />
                </button>

                <Trophy size={48} strokeWidth={1} className="mb-6 opacity-80" />

                <h2 className="text-xl font-light uppercase tracking-[0.2em] mb-3 drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">
                    Гонка Лидеров
                </h2>
                <p className="text-sm opacity-70 mb-10 leading-relaxed font-light tracking-wide">
                    Конец месяца близок. Войди в историю, соревнуясь с лучшими. Твои доходы скрыты, видна только эффективность.
                </p>

                <input
                    type="text"
                    placeholder="NICKNAME"
                    value={localNickname}
                    onChange={(e) => {
                        setLocalNickname(e.target.value.toUpperCase());
                        setNicknameError('');
                    }}
                    className={`w-full bg-black/30 border ${nicknameError
                            ? 'border-white text-white shadow-[0_0_15px_rgba(255,255,255,0.3)]'
                            : 'border-white/20 text-white'
                        } rounded-2xl px-4 py-4 mb-2 text-center text-lg font-medium tracking-[0.2em] outline-none focus:border-white/50 focus:bg-white/5 transition-all shadow-inner`}
                    maxLength={12}
                />

                {nicknameError ? (
                    <p className="text-white opacity-80 text-[10px] uppercase tracking-[0.3em] mb-4 animate-enter font-bold">
                        {nicknameError}
                    </p>
                ) : (
                    <div className="h-4 mb-4" />
                )}

                <button
                    onClick={handleJoin}
                    className={`w-full py-4 rounded-xl uppercase tracking-[0.2em] text-xs font-bold transition-all duration-300 ${localNickname.trim().length > 2
                            ? 'bg-white text-black hover:bg-gray-200 hover:shadow-[0_0_30px_rgba(255,255,255,0.4)]'
                            : 'bg-white/5 text-white/30 border border-white/10 cursor-not-allowed'
                        }`}
                >
                    Вступить в гонку
                </button>
            </div>
        </motion.div>
    );
}
