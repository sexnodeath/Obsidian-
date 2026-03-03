import { differenceInCalendarWeeks, getDay, format } from 'date-fns';

/**
 * Определяет тип смены для даты: 'day', 'night', 'free', 'off'
 * @param {Date} date - Дата проверки
 * @param {Object} workLogs - Объект логов работы (чтобы проверить явные выходные)
 */
export const getShiftType = (date, workLogs = {}) => {
    const dateStr = format(date, 'yyyy-MM-dd');

    // 1. Явный выходной (пользователь сам поставил)
    if (workLogs[dateStr]?.isOff) return 'off';

    const day = getDay(date); // 0 = Sunday, 6 = Saturday

    // 2. Суббота всегда выходной
    if (day === 6) return 'free';

    // 3. Расчет по неделям (Anchor: Jan 4 2026)
    const anchor = new Date(2026, 0, 4);
    const weeksDiff = differenceInCalendarWeeks(date, anchor, { weekStartsOn: 0 });
    const isNightWeek = weeksDiff % 2 === 0;

    // В ночную неделю пятница (5) - выходной
    if (isNightWeek) return day === 5 ? 'off' : 'night';

    return 'day';
};

/**
 * Вычисляет время начала и конца смены
 * @param {string} type - 'day' | 'night'
 * @param {number} hours - Отработано часов
 */
export const calculateShiftTimes = (type, hours) => {
    if (!hours) return { start: '', end: '' };

    let startHour = type === 'day' ? 14 : 22; // 14:00 или 22:00
    let endHour = startHour + hours;

    // Форматирование времени
    const formatTime = (h) => {
        // Нормализация (24+2 = 02:00, 24+5 = 05:00)
        const normalized = h >= 24 ? h - 24 : h;
        // Дробные часы (6.5 -> 06:30)
        const hrs = Math.floor(normalized);
        const mins = Math.round((normalized - hrs) * 60);
        return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
    };

    return {
        start: formatTime(startHour),
        end: formatTime(endHour)
    };
};
