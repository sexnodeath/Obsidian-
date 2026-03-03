import React from 'react';
import { motion } from 'framer-motion'; // eslint-disable-line no-unused-vars
const shards = [
    { id: 1, angle: 0, scale: 1.2, offset: -50, animDelay: 0.0, animDuration: 6, xDrift: 5 },
    { id: 2, angle: 50, scale: 0.85, offset: -30, animDelay: 1.2, animDuration: 7, xDrift: -3 },
    { id: 3, angle: 110, scale: 1.0, offset: -40, animDelay: 0.5, animDuration: 5, xDrift: 4 },
    { id: 4, angle: 165, scale: 1.1, offset: -60, animDelay: 1.8, animDuration: 8, xDrift: -5 },
    { id: 5, angle: 230, scale: 0.7, offset: -20, animDelay: 0.2, animDuration: 6, xDrift: 2 },
    { id: 6, angle: 295, scale: 1.3, offset: -65, animDelay: 1.5, animDuration: 9, xDrift: -4 },
];

const Shard = ({ config, intensity }) => {
    // Чем выше интенсивность (KPI), тем ближе осколки к центру (меньше offset) и быстрее анимации
    const dynamicOffset = config.offset * (1.5 - intensity * 0.8);
    const dynamicDuration = config.animDuration * (1.2 - intensity * 0.5);

    // Цвет граней становится ярче при высоком KPI
    const leftFacetBase = intensity > 0.5 ? '#3a3a3a' : '#2a2a2a';
    const leftFacetTop = intensity > 0.5 ? '#1a1a1a' : '#0a0a0a';
    const rightFacetBase = intensity > 0.5 ? '#252525' : '#151515';
    const rightFacetTop = intensity > 0.5 ? '#121212' : '#020202';

    return (
        <motion.div
            className="absolute top-1/2 left-1/2 w-[70px] h-[190px] -ml-[35px] -mt-[190px]"
            style={{
                transformOrigin: 'bottom center',
                rotate: config.angle,
                scale: config.scale
            }}
            animate={{
                y: [0, -15 * (0.5 + intensity), 0],
                x: [0, config.xDrift * (0.8 + intensity), 0],
                rotate: [config.angle, config.angle + 2, config.angle - 1, config.angle]
            }}
            transition={{
                duration: dynamicDuration,
                repeat: Infinity,
                ease: "easeInOut",
                delay: config.animDelay,
            }}
        >
            <motion.div
                className="relative w-full h-full preserve-3d"
                animate={{ y: dynamicOffset }}
                transition={{ duration: 2, ease: "easeInOut" }}
            >
                {/* Back core for shadow/solid shape */}
                <div
                    className="absolute inset-0"
                    style={{ clipPath: 'polygon(50% 0%, 100% 60%, 50% 100%, 0% 60%)' }}
                >
                    <div className="absolute inset-0 bg-[#000] blur-sm" />
                </div>

                {/* Left facet (lighter) */}
                <motion.div
                    className="absolute inset-0 opacity-90"
                    style={{
                        clipPath: 'polygon(50% 0%, 50% 100%, 0% 60%)',
                        background: `linear-gradient(to bottom right, ${leftFacetBase}, ${leftFacetTop})`
                    }}
                />

                {/* Right facet (darker) */}
                <motion.div
                    className="absolute inset-0 opacity-90"
                    style={{
                        clipPath: 'polygon(50% 0%, 100% 60%, 50% 100%)',
                        background: `linear-gradient(to bottom left, ${rightFacetBase}, ${rightFacetTop})`
                    }}
                />

                {/* Spine highlight (sharp center ridge) */}
                <div
                    className="absolute inset-0 bg-white/30"
                    style={{ clipPath: 'polygon(49.2% 0%, 50.8% 0%, 50.8% 100%, 49.2% 100%)' }}
                />

                {/* Outer Edge highlight Left */}
                <div
                    className="absolute inset-0 bg-white/10"
                    style={{ clipPath: 'polygon(0% 60%, 2% 58%, 50% 0%, 50% 2%, 2% 60%)' }}
                />

                {/* Inner glints (moving light reflection) */}
                <motion.div
                    animate={{ backgroundPosition: ['-200% 0%', '200% 0%'] }}
                    transition={{ duration: 10 * (1 - intensity * 0.4), repeat: Infinity, ease: "linear", delay: config.animDelay }}
                    className="absolute inset-0 mix-blend-overlay pointer-events-none"
                    style={{
                        opacity: 0.3 + (0.4 * intensity),
                        background: 'linear-gradient(120deg, transparent 30%, rgba(255,255,255,0.6) 50%, transparent 70%)',
                        backgroundSize: '200% 200%',
                        clipPath: 'polygon(50% 0%, 100% 60%, 50% 100%, 0% 60%)'
                    }}
                />
            </motion.div>
        </motion.div>
    );
};

export function ObsidianCrystal({ className = "", kpi = null }) {
    // Расчет интенсивности (0 до 1) на базе KPI (от 300 до 1500)
    const intensity = React.useMemo(() => {
        if (kpi === null || kpi === undefined) return 0.5; // Базовое состояние
        const minKpi = 300;
        const maxKpi = 1500;
        const normalized = (kpi - minKpi) / (maxKpi - minKpi);
        return Math.max(0, Math.min(1, normalized)); // Clamp between 0 and 1
    }, [kpi]);

    return (
        <div className={`relative flex items-center justify-center p-10 w-full max-w-[400px] aspect-square mx-auto ${className}`}>

            {/* Core Glow Center - появляется при высоком KPI */}
            <motion.div
                className="absolute inset-0 flex items-center justify-center -z-10"
                animate={{ opacity: intensity * 0.4, scale: 0.8 + intensity * 0.4 }}
                transition={{ duration: 2 }}
            >
                <div className="w-[150px] h-[150px] bg-color-info rounded-full blur-[70px] mix-blend-screen" />
            </motion.div>

            {/* Main Floating Group */}
            <motion.div
                animate={{
                    y: [0, -10 * (0.5 + intensity), 0],
                    rotate: [-1, 1, -1]
                }}
                transition={{ duration: 12 * (1.2 - intensity * 0.3), repeat: Infinity, ease: "easeInOut" }}
                className="relative w-full h-full"
            >
                {shards.map((config) => (
                    <Shard key={config.id} config={config} intensity={intensity} />
                ))}
            </motion.div>

            <style dangerouslySetInnerHTML={{
                __html: `
                .preserve-3d { transform-style: preserve-3d; }
            `}} />
        </div>
    );
}
