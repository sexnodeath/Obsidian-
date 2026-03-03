import { useMemo } from 'react';
import { calculateMonthStats } from '../lib/stats';
import { useWorkStore } from '../model/workStore';

const DEFAULT_RATES = [
    { id: 0, from: 0, to: 99.99, rate: 31.25 },
    { id: 1, from: 100, to: 109.99, rate: 31.75 },
    { id: 2, from: 110, to: 119.99, rate: 32.4 },
    { id: 3, from: 120, to: 129.99, rate: 34.2 },
    { id: 4, from: 130, to: 139.99, rate: 36.36 },
    { id: 5, from: 140, to: 149.99, rate: 38.88 },
    { id: 6, from: 150, to: 159.99, rate: 41.04 },
    { id: 7, from: 160, to: 169.99, rate: 43.2 },
    { id: 8, from: 170, to: 179.99, rate: 44.64 },
    { id: 9, from: 180, to: 189.99, rate: 46.08 },
    { id: 10, from: 190, to: 199.99, rate: 46.8 },
    { id: 11, from: 200, to: 209.99, rate: 47.52 },
    { id: 12, from: 210, to: 219.99, rate: 48.24 },
    { id: 13, from: 220, to: 229.99, rate: 48.96 },
    { id: 14, from: 230, to: 239.99, rate: 49.68 },
    { id: 15, from: 240, to: 999.99, rate: 50.40 },
];

const DEFAULT_SETTINGS = {
    currency: 'PLN',
    mainCurrency: 'PLN',
    secondaryCurrency: 'USD',
    hourlyRate: 31.75,
    theme: 'dark',
    goals: [
        { id: 1, title: "", targetAmount: 0 },
        { id: 2, title: "", targetAmount: 0 },
        { id: 3, title: "", targetAmount: 0 }
    ]
};

export function useWorkEntity(date = new Date()) {
    const { workLogs, settings: fbSettings, rates: fbRates, isDataLoaded, ...actions } = useWorkStore();

    const data = useMemo(() => {
        const settings = Object.keys(fbSettings).length > 0 ? { ...DEFAULT_SETTINGS, ...fbSettings } : DEFAULT_SETTINGS;
        const rates = fbRates && fbRates.length > 0 ? fbRates : DEFAULT_RATES;

        return {
            workLogs, // It's already in the { 'yyyy-MM-dd': log } format from Firestore
            settings,
            rates
        };
    }, [fbSettings, fbRates, workLogs]);

    const stats = useMemo(() => calculateMonthStats(date, data), [date, data]);

    const financialStats = useMemo(() => {
        const kpi = stats.averageCartonsPerHour || 0;
        const baseRate = data.settings?.hourlyRate || 31.75;

        const rateObj = data.rates?.find(r => kpi >= parseFloat(r.from) && kpi <= parseFloat(r.to));
        const currentRate = rateObj ? parseFloat(rateObj.rate) : baseRate;

        const rawBalance = Math.round(stats.totalHours * currentRate);

        return { currentRate, rawBalance, mainBalance: rawBalance };
    }, [stats.totalHours, stats.averageCartonsPerHour, data.rates, data.settings]);

    return {
        ...data,
        stats,
        ...financialStats,
        ...actions,
        isDataLoaded,
        resetRates: async () => {
            await actions.updateRates(DEFAULT_RATES);
        }
    };
}
