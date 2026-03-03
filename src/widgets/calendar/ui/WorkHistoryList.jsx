import { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { format, startOfMonth, endOfMonth, eachDayOfInterval } from 'date-fns';
import { Sun, Moon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../../shared/lib/utils';
import { AnimatedAmount } from '../../../shared/ui/AnimatedAmount';
import { getShiftType } from './WorkCalendar';

export function WorkHistoryList({ currentDate, workLogs, settings, displayedHourlyRate, onDayClick, dateLocale }) {
    const { t } = useTranslation();

    const daysInMonth = useMemo(() => {
        const start = startOfMonth(currentDate);
        const end = endOfMonth(currentDate);
        return eachDayOfInterval({ start, end });
    }, [currentDate]);

    const loggedDays = daysInMonth
        .slice()
        .reverse()
        .filter((d) => {
            const l = workLogs[format(d, 'yyyy-MM-dd')];
            return l?.hours != null && l.hours !== '' && !l?.isOff;
        });

    return (
        <div className="space-y-4 px-6 pb-12">
            <div className="px-2 text-[10px] font-black text-white uppercase tracking-[0.3em] opacity-30 mt-4 mb-2">
                {t('history.shifts', 'История смен')}
            </div>

            <AnimatePresence>
                {loggedDays.map((date, index) => {
                    const log = workLogs[format(date, 'yyyy-MM-dd')];
                    const earnings = Math.round((parseFloat(log.hours) || 0) * displayedHourlyRate);
                    const type = getShiftType(date, workLogs);

                    return (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                            key={date.toString()}
                            onClick={() => onDayClick(date)}
                            className="cosmic-surface p-5 rounded-[28px] flex items-center justify-between active:scale-[0.98] transition-all cursor-pointer hover:border-color-info/50"
                        >
                            <div className="flex items-center gap-5">
                                <div
                                    className={cn(
                                        'w-14 h-14 rounded-[20px] flex items-center justify-center shadow-2xl transition-all duration-500 border',
                                        type === 'night'
                                            ? 'bg-violet-500/10 text-violet-400 border-violet-500/20 shadow-violet-500/10'
                                            : 'bg-white/10 text-white border-white/20 shadow-white/10'
                                    )}
                                >
                                    {type === 'night' ? <Moon size={22} strokeWidth={1.5} /> : <Sun size={22} strokeWidth={1.5} />}
                                </div>
                                <div>
                                    <div className="font-light text-xl capitalize tracking-tight">
                                        {format(date, 'd MMMM', { locale: dateLocale })}
                                    </div>
                                    <div className="text-[11px] uppercase tracking-widest flex gap-2 mt-2 opacity-50">
                                        <span className="flex items-center gap-1.5 bg-white/10 px-3 py-1 rounded-xl">
                                            <span className="font-bold">{log.hours}</span> {t('common.h', 'ч')}
                                        </span>
                                        <span className="flex items-center gap-1.5 bg-white/10 px-3 py-1 rounded-xl">
                                            <span className="font-bold">{log.cartons}</span> {t('common.c', 'к')}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="font-light text-2xl tracking-tighter flex items-center justify-end gap-1.5">
                                    +<AnimatedAmount value={earnings} />
                                    <span className="text-[10px] opacity-30 font-black tracking-widest">
                                        {settings?.mainCurrency || 'PLN'}
                                    </span>
                                </div>
                            </div>
                        </motion.div>
                    );
                })}
            </AnimatePresence>
        </div>
    );
}
