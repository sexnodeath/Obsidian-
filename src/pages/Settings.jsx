import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Trash2, Plus, ChevronRight, LogOut, Globe, Edit2, Target } from 'lucide-react';
import { cn } from '../shared/lib/utils';
import { useUIStore } from '../shared/model/uiStore';
import { useAuthStore } from '../entities/auth/model/authStore';
import { useWorkEntity } from '../entities/work/hooks/useWorkEntity';
import { useThemeStore } from '../entities/session/model/themeStore';
import { subMonths, format, eachDayOfInterval, startOfMonth, endOfMonth, isWeekend } from 'date-fns';
import { ObsidianCrystal } from '../shared/ui/ObsidianCrystal';
import { useLeaderboardStore } from '../entities/leaderboard/model/leaderboardStore';
import { useWorkStore } from '../entities/work/model/workStore';

import { SectionHeader } from '../shared/ui/SectionHeader';
import { LanguageSelector } from '../shared/ui/LanguageSelector';
import { LeaderboardToggle } from '../shared/ui/LeaderboardToggle';

export default function Settings() {
    const { t, i18n } = useTranslation();
    const navigate = useNavigate();
    const showToast = useUIStore(state => state.showToast);
    const { setTheme } = useThemeStore();
    const location = useLocation();
    const [expandedCategory, setExpandedCategory] = useState(location.state?.category || null);
    const logout = useAuthStore(state => state.logout);
    const logs = useWorkStore(state => state.logs);

    // Подключение стора Ладдера
    const {
        initialize: initLeaderboard,
        nickname: currentNickname,
        isPublic,
        updateNickname,
        setLeaderboardVisibility,
        generateTestLeaders,
        removeTestLeaders
    } = useLeaderboardStore();

    const [isEditingNickname, setIsEditingNickname] = useState(false);
    const [newNickname, setNewNickname] = useState('');
    const [nicknameError, setNicknameError] = useState('');

    useEffect(() => {
        if (currentNickname) setNewNickname(currentNickname);
    }, [currentNickname]);

    useEffect(() => {
        initLeaderboard();
    }, [initLeaderboard]);

    const { settings, rates: savedRates, updateSettings, updateRates, resetRates, saveWorkLog } = useWorkEntity();
    const [localRates, setLocalRates] = useState([]);
    const [localSettings, setLocalSettings] = useState({});

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        if (savedRates) setLocalRates(savedRates);
    }, [savedRates]);

    const [isInitialized, setIsInitialized] = useState(false);

    useEffect(() => {
        if (settings && !isInitialized) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setLocalSettings({
                language: i18n.language || 'ru',
                theme: 'dark', // Forced dark for singularity
                goals: [
                    { id: 1, title: "", targetAmount: 0 },
                    { id: 2, title: "", targetAmount: 0 },
                    { id: 3, title: "", targetAmount: 0 }
                ],
                ...settings,
                secondaryCurrency: null, // Forced null
            });
            setIsInitialized(true);
        }
    }, [settings, i18n.language, isInitialized]);

    useEffect(() => {
        setTheme('dark');
        const metaThemeColor = document.querySelector('meta[name="theme-color"]');
        if (metaThemeColor) metaThemeColor.setAttribute('content', '#000000');
    }, [setTheme]);

    const handleRateChange = useCallback((id, field, value) => {
        setLocalRates(prev => prev.map(r => r.id === id ? { ...r, [field]: value } : r));
    }, []);

    const addRate = useCallback(() => {
        setLocalRates(prev => [...prev, { id: Date.now(), from: '', to: '', rate: '' }]);
    }, []);

    const deleteRate = useCallback((id) => {
        setLocalRates(prev => prev.filter(r => r.id !== id));
    }, []);

    const saveAll = useCallback(async () => {
        await updateSettings({
            ...localSettings,
            theme: 'dark',
            mainCurrency: 'PLN',
            secondaryCurrency: null
        });
        await updateRates(localRates);
        i18n.changeLanguage(localSettings.language);
        showToast(t('settings.saved', 'Настройки сохранены'), 'success');
    }, [localRates, localSettings, updateRates, updateSettings, i18n, showToast, t]);

    const updateLocalSetting = useCallback((key, value) => {
        setLocalSettings(prev => ({ ...prev, [key]: value }));
    }, []);

    const hasChanges = useMemo(() => {
        return (settings && JSON.stringify(localSettings) !== JSON.stringify({
            language: i18n.language || 'ru',
            theme: 'dark',
            ...settings,
            secondaryCurrency: null,
        })) || JSON.stringify(localRates) !== JSON.stringify(savedRates);
    }, [settings, localSettings, i18n.language, localRates, savedRates]);

    const handleUpdateNickname = async () => {
        if (newNickname.trim() === currentNickname) {
            setIsEditingNickname(false);
            return;
        }
        if (newNickname.trim().length <= 2) {
            setNicknameError(t('errors.nicknameTooShort', 'Минимум 3 символа'));
            return;
        }

        setNicknameError('');
        try {
            await updateNickname(newNickname.trim().toUpperCase());
            setIsEditingNickname(false);
            showToast(t('settings.nicknameUpdated', 'Никнейм обновлен'), 'success');
        } catch (error) {
            if (error.message === 'nickname_taken') {
                setNicknameError(t('errors.nicknameTaken', 'Никнейм занят'));
            } else {
                setNicknameError(t('errors.error', 'Ошибка'));
            }
        }
    };

    const handleLogout = useCallback(() => {
        logout();
        navigate('/', { replace: true });
    }, [logout, navigate]);

    const generateDemoData = async () => {
        if (!confirm('Это добавит тестовые данные за последние 3 месяца. Продолжить?')) return;
        const today = new Date();
        const months = [subMonths(today, 1), subMonths(today, 2), subMonths(today, 3)];
        for (const monthDate of months) {
            const start = startOfMonth(monthDate);
            const end = endOfMonth(monthDate);
            const days = eachDayOfInterval({ start, end });
            for (const day of days) {
                if (Math.random() > 0.8 || (isWeekend(day) && Math.random() > 0.3)) continue;
                const randomHours = 8 + Math.floor(Math.random() * 5);
                const randomCartons = randomHours * (100 + Math.floor(Math.random() * 50));
                await saveWorkLog(format(day, 'yyyy-MM-dd'), { hours: randomHours, cartons: randomCartons, isOff: false });
            }
        }
        showToast('Демо данные загружены!', 'success');
    };

    const toggleCategory = (category) => {
        setExpandedCategory(prev => prev === category ? null : category);
    };

    return (
        <div className="fixed inset-0 bg-transparent text-white overflow-y-auto overflow-x-hidden font-['Outfit'] pb-32">

            {/* BACKGROUND ARTEFACT */}
            <div className="fixed inset-0 flex items-center justify-center pointer-events-none z-0 opacity-20">
                <ObsidianCrystal />
            </div>

            <div className="relative z-10 max-w-xl mx-auto pt-10">

                {/* Header */}
                <div className="flex items-center gap-4 px-6 mb-8">
                    <motion.button
                        whileTap={{ scale: 0.9 }}
                        onClick={() => { navigate(-1); }}
                        className="w-11 h-11 flex items-center justify-center rounded-full cosmic-surface hover:border-white/30 transition-colors"
                    >
                        <ChevronLeft size={22} strokeWidth={1.5} />
                    </motion.button>
                    <h1 className="text-3xl font-light tracking-tight">{t('settings.title')}</h1>
                </div>

                {/* Hierarchical Categories */}
                <div className="px-6 space-y-4">

                    {/* 1. ПОЛЬЗОВАТЕЛЬСКИЕ (СТАВКИ) */}
                    <div className="cosmic-surface rounded-[28px] overflow-hidden border border-white/5">
                        <motion.button
                            whileTap={{ scale: 0.99 }}
                            onClick={() => setExpandedCategory(expandedCategory === 'user' ? null : 'user')}
                            className="w-full flex items-center justify-between p-6 transition-colors hover:bg-white/5"
                        >
                            <span className="text-xl font-light">{t('settings.userSettings', 'Пользовательские')}</span>
                            <motion.div animate={{ rotate: expandedCategory === 'user' ? 90 : 0 }}>
                                <ChevronRight size={20} className="text-white/40" />
                            </motion.div>
                        </motion.button>

                        <motion.div
                            initial={false}
                            animate={{ height: expandedCategory === 'user' ? 'auto' : 0, opacity: expandedCategory === 'user' ? 1 : 0 }}
                            className="overflow-hidden"
                        >
                            <div className="p-6 pt-0 space-y-6">
                                <SectionHeader title={t('settings.ratesSetup')} />
                                <div className="flex justify-between items-center mb-4">
                                    <motion.button whileTap={{ scale: 0.95 }} onClick={() => { if (confirm(t('settings.resetConfirm', 'Сбросить ставки?'))) { resetRates(); } }} className="bg-black/40 text-white/50 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 border border-white/10">
                                        <Trash2 size={14} /> {t('settings.reset')}
                                    </motion.button>
                                    <motion.button whileTap={{ scale: 0.95 }} onClick={addRate} className="btn-cosmic px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                                        <Plus size={14} strokeWidth={3} /> {t('settings.add')}
                                    </motion.button>
                                </div>

                                <div className="space-y-3">
                                    {localRates.map((rate, index) => (
                                        <div key={rate.id} className="bg-black/40 p-3 rounded-2xl flex items-center gap-3 border border-white/5">
                                            <div className="min-w-[24px] h-6 rounded-full bg-white/5 flex items-center justify-center text-[9px] font-black text-white/40">
                                                {index + 1}
                                            </div>
                                            <div className="flex-[2] flex flex-col">
                                                <div className="flex items-center cosmic-input rounded-xl overflow-hidden h-10 p-0 border-none bg-white/5">
                                                    <input
                                                        type="number"
                                                        value={rate.from}
                                                        onChange={(e) => handleRateChange(rate.id, 'from', e.target.value)}
                                                        className="w-1/2 bg-transparent h-full text-center font-light text-base outline-none"
                                                    />
                                                    <div className="w-[1px] h-4 bg-white/10"></div>
                                                    <input
                                                        type="number"
                                                        value={rate.to}
                                                        onChange={(e) => handleRateChange(rate.id, 'to', e.target.value)}
                                                        className="w-1/2 bg-transparent h-full text-center font-light text-base outline-none"
                                                    />
                                                </div>
                                            </div>
                                            <div className="flex-1">
                                                <div className="cosmic-input rounded-xl overflow-hidden h-10 flex items-center bg-white/5 border-none">
                                                    <input
                                                        type="number"
                                                        value={rate.rate}
                                                        onChange={(e) => handleRateChange(rate.id, 'rate', e.target.value)}
                                                        className="w-full bg-transparent h-full text-center font-light text-base outline-none"
                                                    />
                                                </div>
                                            </div>
                                            <motion.button whileTap={{ scale: 0.8 }} onClick={() => deleteRate(rate.id)} className="text-white/20 hover:text-error transition-colors">
                                                <Trash2 size={16} />
                                            </motion.button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    </div>

                    {/* 2. Язык */}
                    <div className="flex flex-col gap-2">
                        <motion.button
                            whileTap={{ scale: 0.98 }}
                            onClick={() => toggleCategory('main')}
                            className={cn(
                                "w-full p-5 rounded-[24px] flex items-center justify-between transition-all duration-500",
                                expandedCategory === 'main' ? "bg-white text-black" : "cosmic-surface text-white hover:border-white/20"
                            )}
                        >
                            <div className="flex items-center gap-4">
                                <div className={cn("p-2 rounded-xl", expandedCategory === 'main' ? "bg-black/5" : "bg-white/5")}>
                                    <Globe size={20} strokeWidth={1.5} />
                                </div>
                                <span className="text-lg font-light tracking-tight">{t('settings.language', 'Язык')}</span>
                            </div>
                            <motion.div
                                animate={{ rotate: expandedCategory === 'main' ? 90 : 0 }}
                                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                            >
                                <ChevronRight size={20} className="opacity-30" />
                            </motion.div>
                        </motion.button>

                        <AnimatePresence>
                            {expandedCategory === 'main' && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0, filter: 'blur(10px)' }}
                                    animate={{ height: 'auto', opacity: 1, filter: 'blur(0px)' }}
                                    exit={{ height: 0, opacity: 0, filter: 'blur(10px)' }}
                                    transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
                                    className="overflow-hidden flex flex-col gap-6 pt-2"
                                >
                                    <LanguageSelector
                                        currentLang={localSettings.language}
                                        onChange={(lang) => updateLocalSetting('language', lang)}
                                    />
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* 2.5. ЦЕЛИ */}
                    <div className="flex flex-col gap-2">
                        <motion.button
                            whileTap={{ scale: 0.98 }}
                            onClick={() => toggleCategory('goals')}
                            className={cn(
                                "w-full p-5 rounded-[24px] flex items-center justify-between transition-all duration-500",
                                expandedCategory === 'goals' ? "bg-white text-black" : "cosmic-surface text-white hover:border-white/20"
                            )}
                        >
                            <div className="flex items-center gap-4">
                                <div className={cn("p-2 rounded-xl", expandedCategory === 'goals' ? "bg-black/5" : "bg-white/5")}>
                                    <Target size={20} strokeWidth={1.5} />
                                </div>
                                <span className="text-lg font-light tracking-tight">{t('settings.goals', 'Цели')}</span>
                            </div>
                            <motion.div
                                animate={{ rotate: expandedCategory === 'goals' ? 90 : 0 }}
                                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                            >
                                <ChevronRight size={20} className="opacity-30" />
                            </motion.div>
                        </motion.button>

                        <AnimatePresence>
                            {expandedCategory === 'goals' && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0, filter: 'blur(10px)' }}
                                    animate={{ height: 'auto', opacity: 1, filter: 'blur(0px)' }}
                                    exit={{ height: 0, opacity: 0, filter: 'blur(10px)' }}
                                    transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
                                    className="overflow-hidden"
                                >
                                    <div className="space-y-3 pt-2">
                                        {(localSettings.goals || []).map((goal, index) => (
                                            <div key={goal.id} className="relative cosmic-surface border border-white/5 rounded-[20px] p-4 flex flex-col gap-3 overflow-hidden group hover:border-white/10 transition-colors">
                                                {/* Header & Title Input */}
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center border border-white/5 shrink-0">
                                                        <Target size={14} className="text-white/40 group-hover:text-white/80 transition-colors" />
                                                    </div>
                                                    <input
                                                        type="text"
                                                        placeholder={`${t('settings.goalLabel', 'Цель')} ${index + 1} (${t('settings.goalTitlePlaceholder', 'Название')})`}
                                                        value={goal.title}
                                                        onChange={(e) => {
                                                            const updated = [...(localSettings.goals || [])];
                                                            updated[index] = { ...updated[index], title: e.target.value };
                                                            updateLocalSetting('goals', updated);
                                                        }}
                                                        className="w-full bg-transparent text-sm text-white font-light tracking-wide outline-none placeholder:text-white/20"
                                                    />
                                                </div>

                                                <div className="h-px w-full bg-white/[0.03]" />

                                                {/* Target Amount */}
                                                <div className="flex items-center justify-between pl-[44px]">
                                                    <span className="text-[10px] uppercase font-black tracking-widest text-white/30">Сумма</span>
                                                    <div className="flex items-center gap-2">
                                                        <input
                                                            type="number"
                                                            placeholder="0"
                                                            value={goal.targetAmount || ''}
                                                            onChange={(e) => {
                                                                const updated = [...(localSettings.goals || [])];
                                                                updated[index] = { ...updated[index], targetAmount: Number(e.target.value) };
                                                                updateLocalSetting('goals', updated);
                                                            }}
                                                            className="w-24 bg-transparent text-right text-sm font-black text-white outline-none placeholder:text-white/20"
                                                        />
                                                        <span className="text-[10px] font-black text-white/30 uppercase">{settings?.mainCurrency || 'PLN'}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                        {/* Подсказка */}
                                        <div className="flex flex-col items-center gap-1 opacity-40 mt-4 mb-2">
                                            <Target size={14} className="text-white" />
                                            <p className="text-[10px] text-white text-center">
                                                {t('settings.goalsHint', 'Цели отображаются как орбитальные кольца на главном экране')}
                                            </p>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* 3. НАСТРОЙКИ ЛАДДЕРА */}
                    <div className="cosmic-surface rounded-[28px] overflow-hidden border border-white/5">
                        <motion.button
                            whileTap={{ scale: 0.99 }}
                            onClick={() => setExpandedCategory(expandedCategory === 'ladder' ? null : 'ladder')}
                            className="w-full flex items-center justify-between p-6 transition-colors hover:bg-white/5"
                        >
                            <span className="text-xl font-light">{t('settings.ladderSettings', 'Настройки ладдера')}</span>
                            <motion.div animate={{ rotate: expandedCategory === 'ladder' ? 90 : 0 }}>
                                <ChevronRight size={20} className="text-white/40" />
                            </motion.div>
                        </motion.button>

                        <motion.div
                            initial={false}
                            animate={{ height: expandedCategory === 'ladder' ? 'auto' : 0, opacity: expandedCategory === 'ladder' ? 1 : 0 }}
                            className="overflow-hidden"
                        >
                            <div className="p-6 pt-0 space-y-6">
                                {/* Leaderboard Profile Settings */}
                                <div className="space-y-4 pt-2">
                                    <div className="flex flex-col gap-2">
                                        <div className="flex items-center justify-between text-[10px] uppercase tracking-widest text-white/40 mb-1">
                                            <span>{t('settings.yourNickname', 'Ваш Никнейм')}</span>
                                            {!isEditingNickname && (
                                                <button
                                                    onClick={() => setIsEditingNickname(true)}
                                                    className="text-white hover:opacity-100 flex items-center gap-1 font-black"
                                                >
                                                    {t('settings.edit', 'Изменить')} <Edit2 size={10} />
                                                </button>
                                            )}
                                        </div>

                                        {isEditingNickname ? (
                                            <div className="flex flex-col gap-2">
                                                <input
                                                    type="text"
                                                    value={newNickname}
                                                    onChange={(e) => {
                                                        setNewNickname(e.target.value.toUpperCase());
                                                        setNicknameError('');
                                                    }}
                                                    className="w-full bg-white/5 border border-white/20 rounded-xl px-4 py-3 text-white outline-none focus:border-white/50 transition-all font-bold tracking-widest"
                                                    autoFocus
                                                />
                                                {nicknameError && (
                                                    <span className="text-[10px] text-error font-black uppercase tracking-tighter">
                                                        {nicknameError}
                                                    </span>
                                                )}
                                                <div className="flex gap-2 mt-1">
                                                    <button
                                                        onClick={handleUpdateNickname}
                                                        className="flex-1 py-3 bg-white text-black rounded-xl text-[10px] font-bold uppercase tracking-widest active:scale-95 transition-transform"
                                                    >
                                                        {t('settings.save')}
                                                    </button>
                                                    <button
                                                        onClick={() => setIsEditingNickname(false)}
                                                        className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-[10px] uppercase tracking-widest active:scale-95 transition-transform"
                                                    >
                                                        {t('common.cancel', 'Отмена')}
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="text-3xl font-bold tracking-[0.2em]">{currentNickname}</div>
                                        )}
                                    </div>

                                    <div className="h-px bg-white/5 my-2" />

                                    <div className="flex flex-col gap-3">
                                        <div className="flex items-center justify-between text-[10px] uppercase tracking-widest text-white/40">
                                            <span>{t('settings.raceParticipation', 'Участие в гонке')}</span>
                                            <span className={cn("font-black", isPublic !== false ? 'text-success' : 'text-white/20')}>
                                                {isPublic !== false ? t('settings.active', 'АКТИВНО') : t('settings.hidden', 'СКРЫТО')}
                                            </span>
                                        </div>

                                        <button
                                            onClick={async () => {
                                                await setLeaderboardVisibility(!isPublic);
                                                showToast(isPublic !== false ? t('settings.hiddenToast', 'Профиль скрыт') : t('settings.returnedToast', 'Вы вернулись в гонку'), 'info');
                                            }}
                                            className={cn(
                                                "w-full py-4 rounded-xl text-[10px] font-bold uppercase tracking-[0.2em] transition-all border",
                                                isPublic !== false
                                                    ? "bg-white/5 border-white/10 text-white/60 hover:text-error hover:border-error/30"
                                                    : "bg-white text-black hover:shadow-[0_0_20px_rgba(255,255,255,0.3)]"
                                            )}
                                        >
                                            {isPublic !== false ? t('settings.hideFromTable', 'Скрыться из таблицы') : t('settings.returnToRace', 'Вернуться в гонку')}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>

                    {/* Кнопки вне аккордеонов */}
                    <div className="space-y-4">
                        <motion.button
                            whileTap={{ scale: 0.98 }}
                            onClick={() => {
                                localStorage.removeItem('obsidian_guide_seen');
                                window.location.href = '/';
                            }}
                            className="w-full flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 transition-colors"
                        >
                            <span className="font-light">{t('settings.replayOnboarding')}</span>
                            <Plus size={18} className="text-white/20" />
                        </motion.button>

                        <motion.button
                            whileTap={{ scale: 0.98 }}
                            onClick={async () => {
                                await removeTestLeaders();
                                showToast('Тестовые участники удалены', 'success');
                            }}
                            className="w-full flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 transition-colors opacity-50"
                        >
                            <span className="font-light text-xs uppercase tracking-widest text-error">Удалить ботов</span>
                            <Globe size={18} className="text-error" />
                        </motion.button>

                        <motion.button
                            whileTap={{ scale: 0.98 }}
                            onClick={handleLogout}
                            className="w-full flex items-center justify-between p-4 rounded-2xl bg-error/10 border border-error/20 text-error hover:bg-error/20 transition-colors"
                        >
                            <span className="font-light">{t('settings.logout')}</span>
                            <LogOut size={18} />
                        </motion.button>
                    </div>

                </div>

                {hasChanges && (
                    <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="fixed bottom-8 left-6 right-6 z-50">
                        <motion.button
                            whileTap={{ scale: 0.95 }}
                            onClick={saveAll}
                            className="w-full btn-cosmic font-black text-sm uppercase tracking-[0.2em] py-5 rounded-[24px] transition-all"
                        >
                            {t('settings.save')}
                        </motion.button>
                    </motion.div>
                )}

            </div>
        </div >
    );
}
