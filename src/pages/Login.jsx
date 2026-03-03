import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../entities/auth/model/authStore';
import { ObsidianCrystal } from '../shared/ui/ObsidianCrystal';

export default function Login() {
    const { t } = useTranslation();
    const login = useAuthStore(state => state.login);
    const isLoading = useAuthStore(state => state.isLoading);
    const error = useAuthStore(state => state.error);

    const [username, setUsername] = useState('');
    const [pin, setPin] = useState('');
    const [showPin, setShowPin] = useState(false);
    const [validationError, setValidationError] = useState('');

    const handleLogin = (e) => {
        if (e) e.preventDefault();
        setValidationError('');

        const cleanUsername = username.trim();
        const cleanPin = pin.trim();

        if (cleanUsername.length < 3) {
            setValidationError(t('login.nameTooShort'));
            return;
        }

        if (cleanPin.length < 4) {
            setValidationError(t('login.pinTooShort'));
            return;
        }

        login(cleanUsername, cleanPin);
    };

    const toggleShowPin = () => {
        setShowPin(!showPin);
    };

    return (
        <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-text-primary animate-fade-in relative overflow-hidden font-['Outfit']">
            {/* Background gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-black to-neutral-900 pointer-events-none z-0" />

            {/* BACKGROUND CRYSTAL */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20 scale-150 -z-10">
                <ObsidianCrystal />
            </div>

            <div className="relative w-full max-w-sm flex flex-col items-center gap-8 pointer-events-auto" style={{ zIndex: 10 }}>

                <div className="text-center space-y-2 mb-4">
                    <h1 className="text-4xl font-black tracking-[0.3em] text-white/90 uppercase drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]">{t('login.title')}</h1>
                    <p className="text-xs font-black tracking-widest text-text-secondary uppercase opacity-50">{t('login.subtitle')}</p>
                </div>

                <div className="w-full space-y-4">
                    <div>
                        <input
                            type="text"
                            placeholder={t('login.usernamePlaceholder')}
                            className="w-full rounded-2xl px-6 py-4 text-center tracking-widest font-light text-lg cosmic-input"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                        />
                    </div>
                    <div className="relative">
                        <input
                            type={showPin ? "text" : "password"}
                            placeholder={t('login.pinPlaceholder')}
                            inputMode="numeric"
                            className="w-full rounded-2xl px-6 py-4 text-center tracking-widest text-2xl font-light placeholder:text-lg cosmic-input"
                            value={pin}
                            onChange={(e) => setPin(e.target.value)}
                        />
                        <button
                            type="button"
                            onClick={toggleShowPin}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-color-info transition-colors p-2"
                        >
                            {showPin ? <EyeOff size={20} /> : <Eye size={20} />}
                        </button>
                    </div>

                    {(validationError || error) && (
                        <motion.p
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-white opacity-80 text-center text-[10px] font-bold uppercase tracking-widest px-4 pt-2 shadow-[0_0_15px_rgba(255,255,255,0.3)]"
                        >
                            {validationError || error}
                        </motion.p>
                    )}

                    <button
                        type="button"
                        onClick={handleLogin}
                        disabled={isLoading}
                        className="w-full font-bold text-lg py-4 rounded-2xl uppercase tracking-wider disabled:opacity-50 mt-4 h-16 pointer-events-auto z-20 btn-cosmic flex items-center justify-center"
                    >
                        {isLoading ? (
                            <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                        ) : t('login.submit')}
                    </button>
                    <p className="text-xs text-text-secondary text-center opacity-50 mt-6 px-4">
                        {t('login.hint')}
                    </p>
                </div>
            </div>
        </div>
    );
}
