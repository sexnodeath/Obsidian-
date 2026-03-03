import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion'; // eslint-disable-line no-unused-vars

export function OrbitalRing({ goals, currentBalance, currency }) {
    const [hoveredIndex, setHoveredIndex] = useState(null);

    // Сортируем цели по цене: от дешевой (ближе к центру) к дорогой
    const sortedGoals = [...goals]
        .filter(g => g.targetAmount > 0 && g.title.trim() !== '')
        .sort((a, b) => a.targetAmount - b.targetAmount);

    if (sortedGoals.length === 0) return null;

    // Космические параметры орбит (Black Hole Accretion Disk Style - Monochrome)
    // Цвета строгие Ч/Б, радиусы сохранены
    const orbitConfig = [
        { radius: 150, strokeWidth: 12, color: '#dddddd', glowOpacity: 0.5, activeColor: '#ffffff' }, // Внутреннее кольцо (событийный горизонт)
        { radius: 190, strokeWidth: 20, color: '#888888', glowOpacity: 0.35, activeColor: '#cccccc' }, // Среднее кольцо
        { radius: 240, strokeWidth: 28, color: '#444444', glowOpacity: 0.25, activeColor: '#999999' }  // Внешнее кольцо (глубина)
    ];

    return (
        <>
            {/* SVG Контейнер для всех орбит (z-index: -20, чтобы быть СЗАДИ кристалла) */}
            <svg
                className="absolute top-1/2 left-1/2 w-[800px] h-[800px] overflow-visible pointer-events-none"
                style={{ zIndex: -20, transform: 'translate(-50%, -50%)' }}
            >

                {/* Фильтры для мягкого неонового свечения (Deep Space Glow) */}
                <defs>
                    <filter id="glow-strong" x="-50%" y="-50%" width="200%" height="200%">
                        <feGaussianBlur stdDeviation="15" result="coloredBlur" />
                        <feMerge>
                            <feMergeNode in="coloredBlur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                    <filter id="glow-soft" x="-50%" y="-50%" width="200%" height="200%">
                        <feGaussianBlur stdDeviation="30" result="coloredBlur" />
                        <feMerge>
                            <feMergeNode in="coloredBlur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                </defs>

                {sortedGoals.map((goal, index) => {
                    const conf = orbitConfig[index % orbitConfig.length];
                    const circumference = 2 * Math.PI * conf.radius;
                    // Исправление: если цель 0, процент 0, чтобы избежать деления на ноль.
                    const safeTarget = goal.targetAmount > 0 ? goal.targetAmount : 1;
                    const percent = Math.min(100, Math.max(0, (currentBalance / safeTarget) * 100));
                    const strokeDashoffset = circumference - (percent / 100) * circumference;

                    return (
                        <g key={goal.id}>
                            {/* Сам Аккреционный диск - ВСЕГДА СВЕТИТСЯ */}
                            <circle
                                cx="400"
                                cy="400"
                                r={conf.radius}
                                fill="none"
                                stroke={conf.color}
                                strokeOpacity={conf.glowOpacity}
                                strokeWidth={conf.strokeWidth}
                                filter={`url(#${index === 0 ? 'glow-strong' : 'glow-soft'})`}
                            />

                            {/* Активная орбита (Прогресс - сверхъяркое раскаленное ядро внутри диска) */}
                            <motion.circle
                                cx="400"
                                cy="400"
                                r={conf.radius}
                                fill="none"
                                stroke={conf.activeColor}
                                strokeWidth={conf.strokeWidth * 0.4} // Тонкая яркая линия внутри диска
                                strokeLinecap="round"
                                strokeOpacity="1"
                                strokeDasharray={circumference}
                                initial={{ strokeDashoffset: circumference }}
                                animate={{ strokeDashoffset }}
                                transition={{ duration: 3, ease: "easeOut" }}
                                style={{
                                    transformOrigin: "400px 400px",
                                    rotate: -90 // Начинать заполнение сверху (12 часов)
                                }}
                            />

                            {/* Интерактивная невидимая толстая зона для тапа (кликабелен ТОЛЬКО сам контур, а не центр) */}
                            <circle
                                cx="400"
                                cy="400"
                                r={conf.radius}
                                fill="none"
                                stroke="transparent"
                                strokeWidth="60" // Огромная зона
                                className="pointer-events-auto cursor-pointer"
                                style={{ pointerEvents: 'stroke', WebkitTapHighlightColor: 'transparent' }}
                                onPointerDown={(e) => {
                                    e.stopPropagation();
                                    setHoveredIndex(hoveredIndex === index ? null : index);
                                }}
                            />
                        </g>
                    );
                })}
            </svg>

            {/* Glassmorphism Тултипы - ПОВЕРХ ВСЕГО МИРА (z-[100]) */}
            <AnimatePresence>
                {hoveredIndex !== null && sortedGoals[hoveredIndex] && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 10, x: "-50%" }}
                        animate={{ opacity: 1, scale: 1, y: 0, x: "-50%" }}
                        exit={{ opacity: 0, scale: 0.9, y: 10, x: "-50%" }}
                        transition={{ duration: 0.2 }}
                        className="absolute top-1/2 left-1/2 z-[100] px-5 py-3 rounded-2xl cosmic-surface backdrop-blur-xl shadow-[0_0_30px_rgba(255,255,255,0.05)] pointer-events-auto cursor-pointer"
                        style={{
                            marginTop: `${orbitConfig[hoveredIndex].radius + 20}px`
                        }}
                        onPointerDown={(e) => {
                            e.stopPropagation();
                            setHoveredIndex(null);
                        }}
                    >
                        <div className="flex flex-col items-center gap-1">
                            <span className="text-xs font-black uppercase tracking-[0.2em] text-white/50">
                                {sortedGoals[hoveredIndex].title}
                            </span>
                            <span className="text-sm font-light text-white">
                                {currentBalance} / {sortedGoals[hoveredIndex].targetAmount} <span className="opacity-50 text-xs">{currency}</span>
                            </span>

                            {/* Процент */}
                            <span className="text-[10px] font-black text-white/30 pt-1">
                                {Math.floor(Math.min(100, Math.max(0, (currentBalance / sortedGoals[hoveredIndex].targetAmount) * 100)))}%
                            </span>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
