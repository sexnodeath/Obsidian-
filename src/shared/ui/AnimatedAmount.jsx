import React, { useEffect, useState } from 'react';

export function AnimatedAmount({ value, duration = 1000, prefix = '', suffix = '', className = '' }) {
    const [displayValue, setDisplayValue] = useState(parseFloat(value) || 0);

    useEffect(() => {
        let startTime = null;
        const startValue = displayValue;
        const endValue = parseFloat(value) || 0;

        if (startValue === endValue) return;

        let animationFrameId;

        const animate = (timestamp) => {
            if (!startTime) startTime = timestamp;
            const progress = Math.min((timestamp - startTime) / duration, 1);

            // Easing function: easeOutExpo (очень плавно замедляется в конце)
            const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
            // Добавляем микро-оттяжку (overshoot effect - пружина) для премиальности
            const springEase = ease + 0.02 * Math.sin(progress * Math.PI);

            const current = startValue + (endValue - startValue) * springEase;

            setDisplayValue(current);

            // Add ultra-light haptic tick if whole number changes (Precision Ticker)
            if (Math.floor(displayValue) !== Math.floor(current)) {
                try {
                    if (window.navigator?.vibrate) {
                        window.navigator.vibrate(2);
                    }
                } catch { /* ignore */ }
            }

            if (progress < 1) {
                animationFrameId = requestAnimationFrame(animate);
            } else {
                setDisplayValue(endValue);
            }
        };

        animationFrameId = requestAnimationFrame(animate);

        return () => {
            if (animationFrameId) cancelAnimationFrame(animationFrameId);
        };
    }, [value, duration]); // eslint-disable-line react-hooks/exhaustive-deps

    const formatted = Number.isInteger(parseFloat(value))
        ? Math.round(displayValue)
        : displayValue.toFixed(2);

    return (
        <span className={className}>
            {prefix}{formatted}{suffix}
        </span>
    );
}
