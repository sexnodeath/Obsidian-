import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Calendar, Wallet, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { ru, enUS, uk } from 'date-fns/locale';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { useWorkEntity } from '../entities/work/hooks/useWorkEntity';
import { calculateMonthStats } from '../entities/work/lib/stats';
import { AnimatedAmount } from '../shared/ui/AnimatedAmount';
import { EmptyState } from '../shared/ui/EmptyState';

export default function History() {
    const { t, i18n } = useTranslation();
    const navigate = useNavigate();
    const { workLogs, settings, rates } = useWorkEntity();
    const data = { workLogs, settings, rates };

    const dateLocale = useMemo(() => {
        switch (i18n.language) {
            case 'ru': return ru;
            case 'uk': return uk;
            case 'en': return enUS;
            default: return ru;
        }
    }, [i18n.language]);

    const months = useMemo(() => {
        if (!workLogs) return [];
        const uniqueMonths = new Set(
            Object.keys(workLogs)
                .filter(dateStr => !isNaN(new Date(dateStr)))
                .map(dateStr => format(new Date(dateStr), 'yyyy-MM-01'))
        );
        return Array.from(uniqueMonths)
            .sort((a, b) => new Date(b) - new Date(a))
            .map(dateStr => new Date(dateStr));
    }, [workLogs]);

    const mainCurrency = settings?.mainCurrency || 'PLN';

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            transition={{ type: "spring", damping: 25, stiffness: 120 }}
            className="fixed inset-0 bg-transparent text-white overflow-y-auto overflow-x-hidden font-['Outfit'] pb-32"
        >

            {/* Sticky Header */}
            <div className="sticky top-0 z-40 flex items-center gap-4 px-6 pt-10 pb-4 backdrop-blur-2xl bg-black/50 border-b border-white/10">
                <button
                    onClick={() => navigate(-1)}
                    className="w-11 h-11 flex items-center justify-center rounded-full bg-white/5 border border-white/10 active:scale-90 transition-all text-white"
                >
                    <ChevronLeft size={22} strokeWidth={1.5} />
                </button>
                <div>
                    <h1 className="text-2xl font-light tracking-tight">{t('history.title', 'История')}</h1>
                    <p className="text-[11px] font-black uppercase tracking-[0.3em] text-white/50 mt-0.5">
                        {months.length > 0 ? t('history.monthsCount', { count: months.length }) : t('history.noData', 'нет данных')}
                    </p>
                </div>
            </div>

            <div className="relative max-w-xl mx-auto px-6 py-6 space-y-4">

                {months.length === 0 ? (
                    <div className="pt-20">
                        <EmptyState
                            icon={Calendar}
                            title={t('history.emptyTitle', 'Пока тихо')}
                            description={t('history.emptyDesc', 'Первая смена — и история начнётся.')}
                        />
                    </div>
                ) : (
                    months.map((monthDate, index) => {
                        const stats = calculateMonthStats(monthDate, data);
                        const kpi = stats.averageCartonsPerHour || 0;
                        const defaultRate = settings?.hourlyRate || 0;
                        let currentRate = defaultRate;

                        if (kpi) {
                            const rateObj = rates?.find(r => kpi >= parseFloat(r.from) && kpi < parseFloat(r.to));
                            if (rateObj) currentRate = parseFloat(rateObj.rate);
                        }

                        const monthlyEarnings = Math.round(stats.totalHours * currentRate);

                        return (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 16 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.06, duration: 0.35 }}
                                className="cosmic-surface rounded-[28px] p-5 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.5)]"
                            >
                                {/* Month header */}
                                <div className="flex justify-between items-center mb-5">
                                    <h3 className="text-lg font-light capitalize tracking-tight text-white">
                                        {format(monthDate, 'LLLL yyyy', { locale: dateLocale })}
                                    </h3>
                                    <div className="text-[11px] font-black uppercase tracking-[0.2em] text-white/60 bg-white/5 border border-white/10 px-3 py-1.5 rounded-xl">
                                        {stats.workDaysCount} {t('history.shifts', 'смен')}
                                    </div>
                                </div>

                                {/* Stats row */}
                                <div className="grid grid-cols-2 gap-3">
                                    {/* Earnings */}
                                    <div className="bg-white/5 rounded-[20px] p-4 border border-white/10">
                                        <div className="flex items-center gap-2 mb-2">
                                            <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center">
                                                <Wallet size={12} className="text-white/60" />
                                            </div>
                                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/50">{t('history.salary', 'Зарплата')}</span>
                                        </div>
                                        <div className="flex items-baseline gap-1">
                                            <span className="text-xl font-light text-white tracking-tighter">
                                                <AnimatedAmount value={monthlyEarnings} />
                                            </span>
                                            <span className="text-[11px] font-black text-white/50">{mainCurrency}</span>
                                        </div>
                                    </div>

                                    {/* Hours */}
                                    <div className="bg-white/5 rounded-[20px] p-4 border border-white/10">
                                        <div className="flex items-center gap-2 mb-2">
                                            <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center">
                                                <Clock size={12} className="text-white/60" />
                                            </div>
                                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/50">{t('history.hours', 'Часов')}</span>
                                        </div>
                                        <div className="text-xl font-light text-white tracking-tighter">
                                            {stats.totalHours}
                                        </div>
                                    </div>
                                </div>

                                {/* KPI badge */}
                                {stats.averageCartonsPerHour > 0 && (
                                    <div className="mt-3 flex items-center gap-2">
                                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">KPI</span>
                                        <span className="text-xs font-bold text-white/60 bg-white/5 border border-white/10 px-2.5 py-1 rounded-lg">
                                            {stats.averageCartonsPerHour}
                                        </span>
                                        <span className="text-[10px] text-white/40 uppercase tracking-widest">{t('history.cph', 'к/ч')}</span>
                                    </div>
                                )}
                            </motion.div>
                        );
                    })
                )}
            </div>
        </motion.div>
    );
}
