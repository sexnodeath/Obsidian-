import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, History } from 'lucide-react';
import { format, addMonths, subMonths } from 'date-fns';
import { ru, enUS, uk } from 'date-fns/locale';
import { useTranslation } from 'react-i18next';
import { useSwipeable } from 'react-swipeable';
import { useWorkEntity } from '../entities/work/hooks/useWorkEntity';
import { useNavigate } from 'react-router-dom';
import { useUIStore } from '../shared/model/uiStore';
import { WorkCalendar } from '../widgets/calendar/ui/WorkCalendar';
import { WorkHistoryList } from '../widgets/calendar/ui/WorkHistoryList';
import { WorkLogModal } from '../features/worklog/ui/WorkLogModal';

export default function WorkDays() {
    const { t, i18n } = useTranslation();
    const showToast = useUIStore((state) => state.showToast);
    const navigate = useNavigate();

    const [currentDate, setCurrentDate] = useState(new Date());
    const { workLogs, settings, saveWorkLog, deleteWorkLog, stats, rates } = useWorkEntity(currentDate);

    const [selectedDate, setSelectedDate] = useState(new Date());
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [hours, setHours] = useState('');
    const [cartons, setCartons] = useState('');
    const [isOff, setIsOff] = useState(false);

    const dateLocale = useMemo(() => {
        switch (i18n.language) {
            case 'ru': return ru;
            case 'uk': return uk;
            case 'en': return enUS;
            default: return ru;
        }
    }, [i18n.language]);

    const displayedHourlyRate = useMemo(() => {
        const kpi = stats.averageCartonsPerHour || 0;
        const defaultRate = settings?.hourlyRate || 0;
        if (!kpi) return defaultRate;
        const rateObj = rates?.find((r) => kpi >= parseFloat(r.from) && kpi < parseFloat(r.to));
        return rateObj ? parseFloat(rateObj.rate) : defaultRate;
    }, [stats.averageCartonsPerHour, settings?.hourlyRate, rates]);

    const handlers = useSwipeable({
        onSwipedLeft: () => setCurrentDate((d) => addMonths(d, 1)),
        onSwipedRight: () => setCurrentDate((d) => subMonths(d, 1)),
        preventDefaultTouchmoveEvent: true,
        trackMouse: true,
    });

    const handleDayClick = (date) => {
        setSelectedDate(date);
        const dateStr = format(date, 'yyyy-MM-dd');
        const log = workLogs[dateStr];
        setHours(log?.hours || '');
        setCartons(log?.cartons || '');
        setIsOff(log?.isOff || false);
        setIsModalOpen(true);
    };

    const handleSave = () => {
        if (!isOff) {
            const h = parseFloat(hours);
            const c = parseFloat(cartons);
            if (isNaN(h) || h < 0 || h > 24) return showToast(t('errors.invalidHours', 'Укажите корректное количество часов'), 'error');
            if (isNaN(c) || c < 0 || c > 9999) return showToast(t('errors.invalidCartons', 'Количество коробок выглядит подозрительно'), 'error');
        }
        const dateStr = format(selectedDate, 'yyyy-MM-dd');
        saveWorkLog(dateStr, { hours: isOff ? '' : hours, cartons: isOff ? '' : cartons, isOff });
        showToast(t('common.saved', 'Сохранено'), 'success');
        setIsModalOpen(false);
    };

    const handleDelete = () => {
        deleteWorkLog(format(selectedDate, 'yyyy-MM-dd'));
        showToast(t('common.deleted', 'Удалено'), 'info');
        setIsModalOpen(false);
    };

    return (
        <div className="fixed inset-0 bg-transparent text-white overflow-y-auto overflow-x-hidden font-['Outfit'] pb-32" {...handlers}>
            <div className="relative z-10 max-w-xl mx-auto min-h-screen">
                {/* Header */}
                <div className="flex items-center justify-between px-6 pt-10 sticky top-0 z-40 pb-4 backdrop-blur-2xl bg-black/40 border-b border-white/10">
                    <button
                        onClick={() => navigate(-1)}
                        className="w-11 h-11 flex items-center justify-center rounded-full cosmic-surface hover:border-color-info/50 active:scale-90 transition-all text-white"
                    >
                        <ChevronLeft size={22} strokeWidth={1.5} />
                    </button>

                    <div className="flex items-center gap-4 py-1 pr-2 pl-2 rounded-[24px] shadow-2xl cosmic-surface">
                        <button onClick={() => setCurrentDate((d) => subMonths(d, 1))} className="w-10 h-10 flex items-center justify-center rounded-[20px] hover:bg-white/10 active:scale-90 transition-all text-white/70">
                            <ChevronLeft size={18} strokeWidth={2} />
                        </button>
                        <span className="font-light capitalize text-base tracking-widest min-w-[120px] text-center text-white border-transparent">
                            {format(currentDate, 'LLLL', { locale: dateLocale })}
                        </span>
                        <button onClick={() => setCurrentDate((d) => addMonths(d, 1))} className="w-10 h-10 flex items-center justify-center rounded-[20px] hover:bg-white/10 active:scale-90 transition-all text-white/70">
                            <ChevronRight size={18} strokeWidth={2} />
                        </button>
                    </div>

                    <button onClick={() => navigate('/history')} className="w-11 h-11 flex items-center justify-center rounded-full cosmic-surface text-white/50 active:scale-90 transition-all hover:bg-white/10 hover:text-white/80">
                        <History size={18} />
                    </button>
                </div>

                <WorkCalendar
                    currentDate={currentDate}
                    workLogs={workLogs}
                    selectedDate={selectedDate}
                    isModalOpen={isModalOpen}
                    onDayClick={handleDayClick}
                />

                <WorkHistoryList
                    currentDate={currentDate}
                    workLogs={workLogs}
                    settings={settings}
                    displayedHourlyRate={displayedHourlyRate}
                    onDayClick={handleDayClick}
                    dateLocale={dateLocale}
                />
            </div>

            <WorkLogModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                selectedDate={selectedDate}
                dateLocale={dateLocale}
                hours={hours}
                setHours={setHours}
                cartons={cartons}
                setCartons={setCartons}
                isOff={isOff}
                setIsOff={setIsOff}
                onSave={handleSave}
                onDelete={handleDelete}
                workLogs={workLogs}
                showToast={showToast}
            />
        </div>
    );
}
