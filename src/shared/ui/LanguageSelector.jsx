import { Check } from 'lucide-react';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import { cn } from '../lib/utils';

export const LanguageSelector = ({ currentLang, onChange }) => (
    <div className="rounded-[24px] overflow-hidden mx-6 cosmic-surface">
        {['ru', 'uk'].map((lang, idx) => (
            <motion.div
                whileTap={{ backgroundColor: "rgba(255,255,255,0.1)" }}
                key={lang}
                onClick={() => onChange(lang)}
                className={cn("flex items-center justify-between p-5 cursor-pointer border-white/10 transition-colors", idx !== 1 && "border-b")}
            >
                <span className="font-light text-lg capitalize">
                    {lang === 'ru' ? 'Русский' : 'Українська'}
                </span>
                {currentLang === lang && <Check size={20} className="text-white" strokeWidth={2} />}
            </motion.div>
        ))}
    </div>
);
