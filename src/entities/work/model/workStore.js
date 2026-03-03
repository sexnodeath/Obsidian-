import { create } from 'zustand';
import { doc, collection, setDoc, deleteDoc, onSnapshot } from 'firebase/firestore';
import { db } from '../../../shared/api/firebase';
import { useLeaderboardStore } from '../../leaderboard/model/leaderboardStore';

export const useWorkStore = create((set, get) => ({
    workLogs: {},
    settings: {},
    rates: [],
    isDataLoaded: false,
    _unsubs: [],

    initializeSubscriptions: (userHash) => {
        get().clearSubscriptions();

        const logsRef = collection(db, `users/${userHash}/workLogs`);
        const settingsRef = doc(db, `users/${userHash}/settings/global`);

        const unsubLogs = onSnapshot(logsRef, { includeMetadataChanges: true }, (snapshot) => {
            const newLogs = {};
            snapshot.forEach(doc => {
                newLogs[doc.id] = doc.data();
            });
            set({ workLogs: newLogs });

            // Синхронизируем только когда данные пришли с сервера (не из кеша).
            // fromCache: true = оптимистичный ответ от локального кеша Firebase,
            // который может быть устаревшим. Дожидаемся подтверждения от сервера.
            if (!snapshot.metadata.fromCache) {
                useLeaderboardStore.getState().syncUserStatsToLeaderboard(newLogs);
            }

        }, (error) => console.error("Logs sync error:", error));

        const unsubSettings = onSnapshot(settingsRef, { includeMetadataChanges: true }, (docSnap) => {
            if (docSnap.exists()) {
                const data = docSnap.data();
                set({ settings: data.settings || {}, rates: data.rates || [] });
            } else {
                set({ settings: {}, rates: [] });
            }
        }, (error) => console.error("Settings sync error:", error));

        set({ _unsubs: [unsubLogs, unsubSettings], isDataLoaded: true });
    },

    clearSubscriptions: () => {
        get()._unsubs.forEach(unsub => unsub());
        set({ _unsubs: [], workLogs: {}, settings: {}, rates: [], isDataLoaded: false });
    },

    updateSettings: async (newSettings) => {
        const userHash = localStorage.getItem('userHash');
        if (!userHash) return;
        const currentRates = get().rates;

        // Optimistic UI update
        set({ settings: newSettings });

        await setDoc(doc(db, `users/${userHash}/settings/global`), { settings: newSettings, rates: currentRates }, { merge: true });
    },

    saveWorkLog: async (dateStr, logData) => {
        const userHash = localStorage.getItem('userHash');
        if (!userHash) return;

        const updatedLog = { date: dateStr, ...logData };

        // Optimistic update
        set((state) => ({
            workLogs: { ...state.workLogs, [dateStr]: updatedLog }
        }));

        // Записываем в Firestore
        await setDoc(doc(db, `users/${userHash}/workLogs`, dateStr), updatedLog);

        // Явно синхронизируем с лидербордом после подтверждённой записи.
        // Не ждём onSnapshot — он может не сработать если isOnboarded ещё false.
        const currentLogs = get().workLogs;
        useLeaderboardStore.getState().syncUserStatsToLeaderboard(currentLogs);
    },

    deleteWorkLog: async (dateStr) => {
        const userHash = localStorage.getItem('userHash');
        if (!userHash) return;

        // Optimistic update
        set((state) => {
            const newLogs = { ...state.workLogs };
            delete newLogs[dateStr];
            return { workLogs: newLogs };
        });

        await deleteDoc(doc(db, `users/${userHash}/workLogs`, dateStr));

        // Явно синхронизируем после удаления
        const currentLogs = get().workLogs;
        useLeaderboardStore.getState().syncUserStatsToLeaderboard(currentLogs);
    },

    updateRates: async (newRates) => {
        const userHash = localStorage.getItem('userHash');
        if (!userHash) return;
        const currentSettings = get().settings;

        // Optimistic UI update
        set({ rates: newRates });

        await setDoc(doc(db, `users/${userHash}/settings/global`), { settings: currentSettings, rates: newRates }, { merge: true });
    }
}));
