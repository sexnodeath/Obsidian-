import { create } from 'zustand';
import { collection, doc, setDoc, getDoc, getDocs, onSnapshot, query, where, orderBy, limit, deleteDoc } from 'firebase/firestore';
import { db } from '../../../shared/api/firebase';
import { startOfMonth, endOfMonth, isWithinInterval, parseISO } from 'date-fns';

export const useLeaderboardStore = create((set, get) => ({
    leaders: [],
    currentUserRank: null,
    isOnboarded: false,
    nickname: '',
    hasQualified: false, // >= 8 hours this month
    isLoading: true,
    _unsub: null,

    // Инициализация (только проверка юзера)
    initialize: async () => {
        const userHash = localStorage.getItem('userHash');
        if (!userHash) {
            set({ isLoading: false });
            return;
        }

        // Проверяем, есть ли пользователь уже в лидерборде (онбординг пройден)
        const userDocRef = doc(db, 'leaderboard_current', userHash);
        const userDoc = await getDoc(userDocRef);

        if (userDoc.exists()) {
            set({
                isOnboarded: true,
                nickname: userDoc.data().name,
                hasQualified: userDoc.data().hasQualified || false,
                isPublic: userDoc.data().isPublic !== false,
                isLoading: false
            });
        } else {
            set({ isOnboarded: false, nickname: '', hasQualified: false, isLoading: false });
        }
    },

    // Подписка на Топ-100 с динамической сортировкой (kpi, hours, boxes)
    subscribeToTop: (field) => {
        get().clearSubscription();
        set({ isLoading: true });

        const q = query(
            collection(db, 'leaderboard_current'),
            orderBy(field, 'desc'),
            limit(100)
        );

        const unsub = onSnapshot(q, (snapshot) => {
            const newLeaders = [];
            snapshot.forEach((docSnap) => {
                newLeaders.push({ id: docSnap.id, ...docSnap.data() });
            });

            // Назначаем ранги и вычисляем тиры
            const totalCount = newLeaders.length;
            const leadersWithRanks = newLeaders.map((l, index) => {
                const rank = index + 1;
                let tier = 'event_horizon';

                if (rank <= 10) tier = 'singularity';
                else if (rank <= totalCount * 0.3) tier = 'photon_sphere';
                else if (rank <= totalCount * 0.7) tier = 'accretion_disk';

                return { ...l, rank, tier };
            });

            set({ leaders: leadersWithRanks, isLoading: false });
        }, (error) => {
            console.error("Leaderboard sync error:", error);
            set({ isLoading: false });
        });

        set({ _unsub: unsub });
    },

    clearSubscription: () => {
        const unsub = get()._unsub;
        if (unsub) unsub();
        set({ _unsub: null });
    },

    // Геттер: возвращает текущего пользователя из отфильтрованного списка лидеров
    getCurrentUser: () => {
        const userHash = localStorage.getItem('userHash');
        if (!userHash) return null;
        const { leaders } = get();
        const displayLeaders = leaders
            .filter((l) => l.hasQualified && l.isPublic !== false)
            .map((l, index) => ({ ...l, rank: index + 1 }));
        return displayLeaders.find((l) => l.id === userHash) || null;
    },

    joinLeaderboard: async (nickname) => {
        const userHash = localStorage.getItem('userHash');
        if (!userHash) return;

        set({ isLoading: true });

        // Check for duplicate nickname
        const q = query(
            collection(db, 'leaderboard_current'),
            where('name', '==', nickname)
        );
        const querySnapshot = await getDocs(q);

        // If nickname exists and it's not the current user's document
        const isDuplicate = !querySnapshot.empty && querySnapshot.docs.some(d => d.id !== userHash);

        if (isDuplicate) {
            set({ isLoading: false });
            throw new Error('nickname_taken');
        }

        set({ isOnboarded: true, nickname, isLoading: true });

        // Backup for Opt-In toggles
        localStorage.setItem('obsidian_leaderboard_nickname', nickname);

        // Создаем базовый документ (статистика обновится при syncUserStats)
        await setDoc(doc(db, 'leaderboard_current', userHash), {
            name: nickname,
            kpi: 0,
            hours: 0,
            boxes: 0,
            hasQualified: false,
            isPublic: true,
            joinedAt: new Date().toISOString()
        }, { merge: true });

        set({ isLoading: false });
    },

    updateNickname: async (newNickname) => {
        const userHash = localStorage.getItem('userHash');
        if (!userHash) return;

        set({ isLoading: true });

        // Check for duplicate nickname
        const q = query(
            collection(db, 'leaderboard_current'),
            where('name', '==', newNickname)
        );
        const querySnapshot = await getDocs(q);
        const isDuplicate = !querySnapshot.empty && querySnapshot.docs.some(d => d.id !== userHash);

        if (isDuplicate) {
            set({ isLoading: false });
            throw new Error('nickname_taken');
        }

        await setDoc(doc(db, 'leaderboard_current', userHash), {
            name: newNickname,
            updatedAt: new Date().toISOString()
        }, { merge: true });

        set({ nickname: newNickname, isLoading: false });
    },

    setLeaderboardVisibility: async (visible) => {
        const userHash = localStorage.getItem('userHash');
        if (!userHash) return;

        set({ isLoading: true });
        try {
            await setDoc(doc(db, 'leaderboard_current', userHash), {
                isPublic: visible,
                updatedAt: new Date().toISOString()
            }, { merge: true });

            set({ isPublic: visible });

            // Если включаем обратно, пробуем подтянуть никнейм из дока если его нет в стейте
            if (visible && !get().nickname) {
                const docSnap = await getDoc(doc(db, 'leaderboard_current', userHash));
                if (docSnap.exists()) {
                    set({ nickname: docSnap.data().name, isOnboarded: true });
                }
            }
        } catch (error) {
            console.error("Visibility toggle error:", error);
        } finally {
            set({ isLoading: false });
        }
    },

    // Оставляем этот метод для первичного входа или сложной синхронизации
    optInLeaderboard: async (workLogs) => {
        let userHash = localStorage.getItem('userHash');
        if (!userHash) return;

        // Если не инициализировано, пробуем загрузить
        if (!get().isOnboarded) {
            await get().initialize();
        }

        const savedNickname = localStorage.getItem('obsidian_leaderboard_nickname');

        // Если даже после инициализации не онбордед и нет сохраненного ника - тогда ошибка
        if (!get().isOnboarded && !savedNickname) {
            throw new Error('no_nickname_saved');
        }

        if (!get().isOnboarded) {
            await get().joinLeaderboard(savedNickname);
        }

        if (workLogs) {
            await get().syncUserStatsToLeaderboard(workLogs);
        }

        await get().setLeaderboardVisibility(true);
    },

    // Синхронизация локальных логов пользователя с Лидербордом
    syncUserStatsToLeaderboard: async (workLogs) => {
        const userHash = localStorage.getItem('userHash');
        const { isOnboarded, nickname } = get();

        // Синхронизируем только если пользователь вступил в гонку
        if (!userHash || !isOnboarded) return;

        // Фильтруем логи за ТЕКУЩИЙ МЕСЯЦ
        const now = new Date();
        const monthStart = startOfMonth(now);
        const monthEnd = endOfMonth(now);

        let totalHours = 0;
        let totalBoxes = 0;

        Object.values(workLogs).forEach(log => {
            const logDate = parseISO(log.date);
            if (isWithinInterval(logDate, { start: monthStart, end: monthEnd })) {
                totalHours += parseFloat(log.hours || 0);
                totalBoxes += parseInt(log.cartons || 0);
            }
        });

        // Расчет KPI
        const kpi = totalHours > 0 ? Math.round(totalBoxes / totalHours) : 0;
        const hasQualified = totalHours >= 8;

        const roundedHours = Math.round(totalHours * 10) / 10;

        // Получаем текущий документ для сохранения старого ранга
        const userDocRef = doc(db, 'leaderboard_current', userHash);
        const userDoc = await getDoc(userDocRef);
        const previousRank = userDoc.exists() ? userDoc.data().rank : null;

        set({ hasQualified });

        await setDoc(userDocRef, {
            name: nickname,
            kpi: kpi,
            hours: roundedHours,
            boxes: totalBoxes,
            hasQualified: hasQualified,
            previousRank: previousRank || null,
            updatedAt: new Date().toISOString()
        }, { merge: true });
    },

    generateTestLeaders: async (count = 10) => {
        const names = [
            'NEO', 'TRINITY', 'MORPHEUS', 'SMITH', 'GHOST',
            'BLADE', 'CYPHER', 'ORACLE', 'NIOBE', 'DOZER',
            'TANK', 'MOUSE', 'APOC', 'SWITCH', 'Viper'
        ];

        for (let i = 0; i < count; i++) {
            const randomId = 'test_user_' + Math.random().toString(36).substr(2, 9);
            const randomName = names[i % names.length] + '_' + Math.floor(Math.random() * 99);
            const randomHours = 8 + Math.floor(Math.random() * 40);
            const randomBoxes = randomHours * (80 + Math.floor(Math.random() * 100));
            const kpi = Math.round(randomBoxes / randomHours);

            await setDoc(doc(db, 'leaderboard_current', randomId), {
                name: randomName,
                kpi: kpi,
                hours: randomHours,
                boxes: randomBoxes,
                hasQualified: true,
                isPublic: true,
                joinedAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            });
        }
    },

    removeTestLeaders: async () => {
        set({ isLoading: true });
        try {
            const snapshot = await getDocs(collection(db, 'leaderboard_current'));
            const deletePromises = [];
            snapshot.forEach((docSnapshot) => {
                // Delete docs that start with 'test_user_'
                if (docSnapshot.id.startsWith('test_user_')) {
                    deletePromises.push(deleteDoc(doc(db, 'leaderboard_current', docSnapshot.id)));
                }
            });
            await Promise.all(deletePromises);
            console.log(`Deleted ${deletePromises.length} test users`);
        } catch (error) {
            console.error("Failed to remove test leaders:", error);
        } finally {
            set({ isLoading: false });
        }
    }
}));
