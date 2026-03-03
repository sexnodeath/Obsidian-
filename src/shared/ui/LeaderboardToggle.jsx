// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import { cn } from '../lib/utils';
import { useLeaderboardStore } from '../../entities/leaderboard/model/leaderboardStore';
import { useUIStore } from '../model/uiStore';
import { useNavigate } from 'react-router-dom';

export const LeaderboardToggle = ({ logs }) => {
    const { isOnboarded, isPublic, setLeaderboardVisibility } = useLeaderboardStore();
    const showToast = useUIStore(state => state.showToast);
    const navigate = useNavigate();

    const isVisible = isOnboarded && isPublic !== false;

    return (
        <div className="p-5 flex items-center justify-between border-b border-white/10 transition-colors">
            <div className="flex flex-col">
                <span className="font-light text-lg">Гонка Лидеров</span>
                <span className="text-xs text-white/40 mt-1 max-w-[200px]">
                    {isVisible ? 'Ваша статистика открыта' : 'Статистика скрыта'}
                </span>
            </div>
            <button
                onClick={async () => {
                    if (isVisible) {
                        await setLeaderboardVisibility(false);
                        showToast('Статистика скрыта из Ладдера', 'info');
                    } else {
                        try {
                            // Если уже онбордед, просто включаем видимость
                            if (isOnboarded) {
                                await setLeaderboardVisibility(true);
                                showToast('Вы вернулись в Гонку Лидеров!', 'success');
                            } else {
                                // Если нет, пробуем тихий "вход" через сохраненный ник или логи
                                await optInLeaderboard(logs);
                                showToast('Гонка Лидеров активирована!', 'success');
                            }
                        } catch (e) {
                            // Manual onboarding fallback
                            navigate('/leaderboard');
                        }
                    }
                }}
                className={cn("w-12 h-6 rounded-full relative transition-colors duration-300 flex items-center shrink-0", isVisible ? "bg-white/40" : "bg-white/10")}
            >
                <motion.div
                    animate={{ x: isVisible ? 26 : 2 }}
                    className="w-5 h-5 bg-white rounded-full shadow-sm"
                />
            </button>
        </div>
    );
};
