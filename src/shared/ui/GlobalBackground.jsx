import React from 'react';
import { useLocation } from 'react-router-dom';

export function GlobalBackground() {
    const location = useLocation();
    const isHome = location.pathname === '/';

    return (
        <div className="fixed inset-0 flex items-center justify-center -z-30 pointer-events-none overflow-hidden bg-black">

            {/* The Black Hole Container - opacity transitions instead of blur to prevent GPU overheating */}
            <div className={`absolute inset-0 flex items-center justify-center transition-opacity duration-1000 ${isHome ? 'opacity-100' : 'opacity-30'}`}>

                {/* High-quality Static Background Image provided by user */}
                <img
                    src="/black_hole_bg.png"
                    alt="Black Hole"
                    className="w-[100vw] h-[100vh] object-cover opacity-100"
                />

            </div>
        </div>
    );
}
