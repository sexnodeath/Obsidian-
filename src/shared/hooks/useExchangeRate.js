import { useState, useEffect } from 'react';

export function useExchangeRate(base = 'PLN', target = 'UAH') {
    const [rate, setRate] = useState(() => {
        try {
            const saved = localStorage.getItem(`rate_${base}_${target}`);
            if (saved) {
                const { value, timestamp } = JSON.parse(saved);
                // Cache valid for 12 hours
                if (Date.now() - timestamp < 12 * 60 * 60 * 1000) {
                    return value;
                }
            }
        } catch { /* ignore */ }
        return null;
    });

    useEffect(() => {
        // Prevent fetch if we have fresh data, unless rate is null (initial load or expired)
        // But the useState initializer handled the cache.
        // We can re-fetch in background to update cache if connection exists.

        const fetchRate = async () => {
            try {
                // Using exchangerate-api (Free, solid uptime, CORS friendly)
                const res = await fetch(`https://api.exchangerate-api.com/v4/latest/${base}`);
                if (!res.ok) throw new Error('Currency API unavailable');

                const data = await res.json();
                const newRate = data.rates[target];

                if (newRate) {
                    setRate(newRate);
                    localStorage.setItem(`rate_${base}_${target}`, JSON.stringify({
                        value: newRate,
                        timestamp: Date.now()
                    }));
                }
            } catch (error) {
                console.warn('Currency update failed, using fallback/cache:', error);
            }
        };

        fetchRate();
    }, [base, target]);

    return rate;
}
