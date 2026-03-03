import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { useTranslation } from 'react-i18next';
import { Modal } from '../../../shared/ui/Modal';

// Singularity Styled NumberInput
const NumberInput = ({ value, onChange, placeholder, suffix, max, allowDecimals, onInvalidInput }) => (
    <div className="cosmic-input h-20 rounded-[28px] flex items-center justify-between px-6 group transition-all duration-300 shadow-xl overflow-hidden relative">
        <span className="text-white/40 font-black text-[10px] uppercase tracking-[0.2em]">{suffix}</span>
        <input
            type="text"
            inputMode="decimal"
            value={value || ''}
            onChange={(e) => {
                let rawValue = e.target.value.replace(',', '.');
                if (rawValue === '') return onChange('');
                if (allowDecimals) {
                    if (!/^\d*\.?\d*$/.test(rawValue)) return;
                    const parts = rawValue.split('.');
                    if (parts.length === 2 && parts[1].length > 1) return;
                } else {
                    if (!/^\d*$/.test(rawValue)) return;
                }
                if (parseFloat(rawValue) > max) {
                    if (onInvalidInput) onInvalidInput();
                    return;
                }
                onChange(rawValue);
            }}
            onKeyDown={(e) => {
                if (['e', 'E', '+', '-'].includes(e.key)) e.preventDefault();
            }}
            className="w-[60%] text-right bg-transparent text-4xl font-light outline-none text-white placeholder:text-white/20 tracking-tighter"
            placeholder={placeholder || '0'}
        />
    </div>
);

export function WorkLogModal({ isOpen, onClose, selectedDate, dateLocale, hours, setHours, cartons, setCartons, isOff, setIsOff, onSave, onDelete, workLogs, showToast }) {
    const { t } = useTranslation();

    const dateStr = selectedDate ? format(selectedDate, 'yyyy-MM-dd') : '';
    const hasExistingLog = workLogs[dateStr]?.hours || workLogs[dateStr]?.isOff;

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={selectedDate ? format(selectedDate, 'd MMMM', { locale: dateLocale }) : ''}
        >
            <div className="space-y-6 pt-2">
                {/* Day-off toggle */}
                <div className="flex justify-between items-center p-5 bg-white/5 rounded-[24px] border border-white/10">
                    <span className="font-medium text-lg text-white/80">{t('modal.dayOff', 'Выходной')}</span>
                    <button
                        onClick={() => setIsOff(!isOff)}
                        className={`w-14 h-8 rounded-full p-1 transition-all duration-300 relative ${isOff ? 'bg-red-500/80 shadow-[0_0_15px_rgba(239,68,68,0.5)]' : 'bg-white/10'
                            }`}
                    >
                        <div
                            className={`w-6 h-6 bg-white rounded-full shadow-sm transition-all duration-300 absolute top-1 ${isOff ? 'left-[calc(100%-28px)]' : 'left-1'
                                }`}
                        />
                    </button>
                </div>

                {!isOff && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-4">
                        <NumberInput
                            placeholder="0"
                            value={hours}
                            onChange={setHours}
                            suffix={t('modal.hours', 'Часы')}
                            max={12}
                            allowDecimals={true}
                            onInvalidInput={() => showToast(t('errors.maxHours', 'Максимум 12 часов за смену'), 'error')}
                        />
                        <NumberInput
                            placeholder="0"
                            value={cartons}
                            onChange={setCartons}
                            suffix={t('modal.cartons', 'Коробки')}
                            max={9999}
                            allowDecimals={false}
                            onInvalidInput={() => showToast(t('errors.maxCartons', 'Это уже рекорд — не больше 9 999'), 'error')}
                        />
                    </motion.div>
                )}

                <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={onSave}
                    className="w-full btn-cosmic font-black uppercase tracking-[0.2em] text-[13px] py-5 rounded-[24px] mt-4 transition-transform"
                >
                    {t('common.save', 'Записать смену')}
                </motion.button>

                {hasExistingLog && (
                    <button
                        onClick={onDelete}
                        className="w-full text-red-500 font-bold text-xs uppercase tracking-widest py-3 mt-2 opacity-60 hover:opacity-100 transition-opacity"
                    >
                        {t('modal.delete', 'Убрать этот день')}
                    </button>
                )}
            </div>
        </Modal>
    );
}
