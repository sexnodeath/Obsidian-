import { format } from 'date-fns';

export const calculateMonthStats = (date, { workLogs }) => {
    let workDaysCount = 0;
    let totalHours = 0;
    let totalCartons = 0;
    let dailyStats = [];

    if (workLogs) {
        Object.entries(workLogs).forEach(([dateStr, log]) => {
            const d = new Date(dateStr);
            if (!isNaN(d) && d.getFullYear() === date.getFullYear() && d.getMonth() === date.getMonth()) {
                if (!log.isOff) {
                    workDaysCount++;
                    const hours = parseFloat(log.hours || 0);
                    const cartons = parseFloat(log.cartons || 0);

                    totalHours += hours;
                    totalCartons += cartons;

                    if (hours > 0) {
                        const dailyAvg = cartons / hours;
                        dailyStats.push({
                            day: d.getDate(),
                            kph: Math.round(dailyAvg),
                            dateStr: format(d, 'dd.MM'),
                            fullDate: d
                        });
                    }
                }
            }
        });
    }

    dailyStats.sort((a, b) => a.day - b.day);

    const averageCartonsPerHour = totalHours > 0 ? parseFloat((totalCartons / totalHours).toFixed(2)) : 0;

    return {
        workDaysCount,
        totalHours: parseFloat(totalHours.toFixed(2)),
        totalCartons: Math.round(totalCartons),
        averageCartonsPerHour,
        dailyStats
    };
};
