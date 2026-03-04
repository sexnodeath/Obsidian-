import { create } from 'zustand';
import { signInAnonymously } from 'firebase/auth';
import { doc, setDoc, getDoc, deleteDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { auth, db } from '../../../shared/api/firebase';
import { useWorkStore } from '../../work/model/workStore';

/**
 * Генерирует SHA-256 хэш из строки.
 * @param {string} raw — исходная строка (username + pin)
 * @returns {Promise<string>} hex-строка хэша
 */
async function generateHash(raw) {
    const encoder = new TextEncoder();
    const data = encoder.encode(raw);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Legacy-хэш (charCodeAt) — для обратной совместимости.
 * TODO: удалить после полной миграции всех пользователей (~апрель 2026)
 */
function generateLegacyHash(raw) {
    let hash = '';
    for (let i = 0; i < raw.length; i++) {
        hash += raw.charCodeAt(i).toString(16);
    }
    return hash;
}

/**
 * Мигрирует данные пользователя со старого хэша на новый в Firestore.
 * Переносит: admin_users, users/{hash}/workLogs, leaderboard.
 */
async function migrateUserData(legacyHash, newHash, username, pin) {
    try {
        // 1. Перенос workLogs
        const logsSnap = await getDocs(collection(db, `users/${legacyHash}/workLogs`));
        for (const logDoc of logsSnap.docs) {
            await setDoc(doc(db, `users/${newHash}/workLogs`, logDoc.id), logDoc.data());
        }

        // 2. Перенос settings
        const settingsDoc = await getDoc(doc(db, `users/${legacyHash}/settings`, 'current'));
        if (settingsDoc.exists()) {
            await setDoc(doc(db, `users/${newHash}/settings`, 'current'), settingsDoc.data());
        }

        // 3. Перенос rates
        const ratesDoc = await getDoc(doc(db, `users/${legacyHash}/settings`, 'rates'));
        if (ratesDoc.exists()) {
            await setDoc(doc(db, `users/${newHash}/settings`, 'rates'), ratesDoc.data());
        }

        // 4. Перенос leaderboard entry
        const lbDoc = await getDoc(doc(db, 'leaderboard', legacyHash));
        if (lbDoc.exists()) {
            await setDoc(doc(db, 'leaderboard', newHash), { ...lbDoc.data(), hash: newHash });
            await deleteDoc(doc(db, 'leaderboard', legacyHash));
        }

        // 4.5. Перенос leaderboard_current entry
        const lbCurrentDoc = await getDoc(doc(db, 'leaderboard_current', legacyHash));
        if (lbCurrentDoc.exists()) {
            await setDoc(doc(db, 'leaderboard_current', newHash), lbCurrentDoc.data());
            await deleteDoc(doc(db, 'leaderboard_current', legacyHash));
        }

        // 5. Обновить admin_users: создать новый, удалить старый
        await setDoc(doc(db, 'admin_users', newHash), {
            username,
            pin,
            hash: newHash,
            migratedFrom: legacyHash,
            lastLogin: new Date().toISOString(),
        });
        await deleteDoc(doc(db, 'admin_users', legacyHash));

    } catch (err) {
        console.error('Migration failed (non-blocking):', err);
    }
}

export const useAuthStore = create((set) => ({
    userHash: localStorage.getItem('userHash') || null,
    isAuthenticated: !!localStorage.getItem('userHash'),
    isLoading: false,
    error: null,

    login: async (username, pin) => {
        set({ isLoading: true, error: null });
        try {
            const cleanUsername = username.trim();
            const cleanPin = pin.trim();
            const raw = `${cleanUsername.toLowerCase()}_${cleanPin}`;
            const newHash = await generateHash(raw);
            const legacyHash = generateLegacyHash(raw);

            // Проверка на занятый никнейм (или неверный PIN)
            try {
                const q = query(
                    collection(db, 'admin_users'),
                    where('username', '==', cleanUsername)
                );
                const querySnapshot = await getDocs(q);

                const existingUser = querySnapshot.docs.find(
                    (d) => d.data().username?.toLowerCase() === cleanUsername.toLowerCase()
                );

                if (existingUser) {
                    const existingId = existingUser.id;
                    // Разрешаем если ID совпадает с новым ИЛИ legacy хэшем
                    if (existingId !== newHash && existingId !== legacyHash) {
                        throw new Error('Имя профиля уже занято или указан неверный PIN-код');
                    }
                }
            } catch (validationErr) {
                if (validationErr.message === 'Имя профиля уже занято или указан неверный PIN-код') {
                    throw validationErr;
                }
                console.error('Validation check failed, proceeding...', validationErr);
            }

            try {
                await signInAnonymously(auth);
            } catch (firebaseErr) {
                throw new Error(`Auth failed: ${firebaseErr.message} (code: ${firebaseErr.code})`);
            }

            // Fallback-миграция: проверяем есть ли данные под legacy хэшем
            let finalHash = newHash;
            const legacyDoc = await getDoc(doc(db, 'admin_users', legacyHash));

            if (legacyDoc.exists() && legacyHash !== newHash) {
                // Пользователь зарегистрирован под старым хэшем → мигрируем
                await migrateUserData(legacyHash, newHash, cleanUsername, cleanPin);
                finalHash = newHash;
            } else {
                // Обычная запись recovery backup
                try {
                    await setDoc(doc(db, 'admin_users', newHash), {
                        username: cleanUsername,
                        pin: cleanPin,
                        hash: newHash,
                        lastLogin: new Date().toISOString(),
                    }, { merge: true });
                } catch (backupErr) {
                    console.error('Failed to save admin recovery backup:', backupErr);
                }
            }

            // Обновить localStorage если был legacy хэш
            const storedHash = localStorage.getItem('userHash');
            if (storedHash === legacyHash && legacyHash !== newHash) {
                localStorage.setItem('userHash', finalHash);
            } else {
                localStorage.setItem('userHash', finalHash);
            }

            set({ userHash: finalHash, isAuthenticated: true, isLoading: false });
            useWorkStore.getState().initializeSubscriptions(finalHash);
        } catch (error) {
            set({ error: error.message || 'Ошибка синхронизации', isLoading: false });
        }
    },

    logout: () => {
        localStorage.removeItem('userHash');
        set({ userHash: null, isAuthenticated: false });
        useWorkStore.getState().clearSubscriptions();
    },
}));

