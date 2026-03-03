import { collection, getDocs, doc, setDoc } from 'firebase/firestore';
import { db } from '../api/firebase';

const BACKUP_VERSION = 2;

/**
 * Экспортирует данные текущего пользователя из Firestore в JSON-файл.
 */
export async function exportBackup() {
    const userHash = localStorage.getItem('userHash');
    if (!userHash) return false;

    try {
        const logsSnap = await getDocs(collection(db, `users/${userHash}/workLogs`));
        const workLogs = {};
        logsSnap.forEach((d) => { workLogs[d.id] = d.data(); });

        const data = {
            meta: {
                date: new Date().toISOString(),
                version: BACKUP_VERSION,
                userHash,
            },
            data: { workLogs },
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = `obsidian-backup-${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        return true;
    } catch (e) {
        console.error('Export failed:', e);
        return false;
    }
}

/**
 * Импортирует данные из JSON-файла бэкапа в Firestore.
 */
export async function importBackup(file) {
    const userHash = localStorage.getItem('userHash');
    if (!userHash) throw new Error('Not authenticated');

    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = async (e) => {
            try {
                const backup = JSON.parse(e.target.result);
                if (!backup.meta || !backup.data) throw new Error('Invalid backup file');

                const { workLogs } = backup.data;
                if (workLogs) {
                    const writes = Object.entries(workLogs).map(([dateStr, logData]) =>
                        setDoc(doc(db, `users/${userHash}/workLogs`, dateStr), logData, { merge: true })
                    );
                    await Promise.all(writes);
                }

                resolve(true);
            } catch (err) {
                console.error('Import failed:', err);
                reject(err);
            }
        };

        reader.onerror = () => reject(new Error('File read error'));
        reader.readAsText(file);
    });
}

