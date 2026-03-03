import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, addMonths, subMonths, isSameDay, differenceInCalendarWeeks } from 'date-fns';
import { useTranslation } from 'react-i18next';
import { cn } from '../../../shared/lib/utils';

// Якорь для расчёта цикла ночных смен (4 января 2026 — первое воскресенье цикла)
const SHIFT_CYCLE_ANCHOR = new Date(2026, 0, 4);

export const getShiftType = (date, workLogs) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    if (workLogs[dateStr]?.isOff) return 'off';
    const day = getDay(date);
    if (day === 6) return 'free';
    const weeksDiff = differenceInCalendarWeeks(date, SHIFT_CYCLE_ANCHOR, { weekStartsOn: 0 });
    const isNightWeek = weeksDiff % 2 === 0;
    if (isNightWeek) return day === 5 ? 'off' : 'night';
    return 'day';
};

const getDayStyle = (date, selectedDate, isModalOpen, workLogs) => {
    const isToday = isSameDay(date, new Date());
    const isSelected = isSameDay(date, selectedDate);
    const type = getShiftType(date, workLogs);
    const log = workLogs[format(date, 'yyyy-MM-dd')];
    const hasLog = log?.hours > 0;
    const isOffLoc = log?.isOff;

    let base =
        'relative flex flex-col items-center justify-center rounded-[20px] transition-all duration-300 aspect-square w-full overflow-hidden text-base border ';

    if (isSelected && isModalOpen) base += 'scale-105 z-20 ring-2 ring-color-info shadow-[0_0_20px_var(--color-info)] border-transparent ';
    else base += 'border-transparent ';

    if (isOffLoc) base += 'bg-color-error/20 text-color-error font-bold border-color-error/20 ';
    else if (type === 'day') {
        base += 'bg-white/5 text-white/70 ';
        if (hasLog) base += 'font-bold bg-white/10 text-white shadow-[0_0_15px_rgba(255,255,255,0.2)] border-white/20 ';
    } else if (type === 'night') {
        base += 'bg-violet-500/10 text-violet-400 ';
        if (hasLog) base += 'font-bold bg-violet-500/30 text-white shadow-[0_0_15px_rgba(139,92,246,0.3)] border-violet-500/30 ';
    } else {
        base += 'text-white/30 ';
    }

    if (isToday && !isSelected) {
        base += 'border-color-info/60 shadow-[0_0_12px_var(--color-info)] ring-1 ring-color-info/20 animate-pulse-gentle ';
    }

    return base;
};

export function WorkCalendar({ currentDate, workLogs, selectedDate, isModalOpen, onDayClick }) {
    const { t, i18n } = useTranslation();

    const monthStart = useMemo(() => startOfMonth(currentDate), [currentDate]);
    const monthEnd = useMemo(() => endOfMonth(currentDate), [currentDate]);
    const daysInMonth = useMemo(() => eachDayOfInterval({ start: monthStart, end: monthEnd }), [monthStart, monthEnd]);

    const startDay = getDay(monthStart);
    const offset = startDay === 0 ? 6 : startDay - 1;

    const daysOfWeek = [
        t('days.mon', 'Пн'), t('days.tue', 'Вт'), t('days.wed', 'Ср'), t('days.thu', 'Чт'),
        t('days.fri', 'Пт'), t('days.sat', 'Сб'), t('days.sun', 'Вс'),
    ];

    return (
        <div className="px-6 py-6 animate-fade-in">
            <div className="cosmic-surface rounded-[32px] p-6 shadow-2xl">
                <div className="grid grid-cols-7 mb-6 text-center">
                    {daysOfWeek.map((d) => (
                        <div key={d} className="text-[12px] font-black text-white uppercase tracking-[0.2em] opacity-40">
                            {d}
                        </div>
                    ))}
                </div>
                <div className="grid grid-cols-7 gap-y-4 gap-x-2">
                    {[...Array(offset)].map((_, i) => <div key={`empty-${i}`} />)}
                    {daysInMonth.map((date) => {
                        const log = workLogs[format(date, 'yyyy-MM-dd')];
                        const hasLog = log?.hours != null && log.hours !== '' && !log?.isOff;

                        return (
                            <motion.button
                                whileTap={{ scale: 0.9 }}
                                key={date.toString()}
                                onClick={() => onDayClick(date)}
                                className={getDayStyle(date, selectedDate, isModalOpen, workLogs)}
                            >
                                <span className={cn('leading-none', hasLog ? 'text-base font-medium' : 'text-base font-light opacity-80')}>
                                    {format(date, 'd')}
                                </span>
                                {hasLog && (
                                    <div className="absolute bottom-2 w-full flex justify-center">
                                        <div className="w-1 h-1 rounded-full bg-white" />
                                    </div>
                                )}
                            </motion.button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
