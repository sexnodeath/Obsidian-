const admin = require('firebase-admin');
const serviceAccount = require('./firebase-admin.json.json');

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function runAudit() {
    console.log('🚀 Начинаю аудит проекта Obsidian...');

    try {
        // 1. Проверка коллекции admin_users
        console.log('\n--- [Коллекция: admin_users] ---');
        const adminSnapshot = await db.collection('admin_users').get();
        console.log(`Найдено администраторов: ${adminSnapshot.size}`);
        adminSnapshot.forEach(doc => {
            const data = doc.data();
            console.log(`- Пользователь: ${data.username} (Хэш: ${data.hash.substring(0, 8)}...)`);
        });

        // 2. Проверка коллекции пользователей в лидерборде
        console.log('\n--- [Коллекция: leaderboard_current] ---');
        const leaderSnapshot = await db.collection('leaderboard_current').get();
        console.log(`Всего записей в лидерборде: ${leaderSnapshot.size}`);

        let corrupted = 0;
        leaderSnapshot.forEach(doc => {
            const data = doc.data();
            // Базовая проверка на наличие критических полей
            if (!data.name || data.kpi === undefined || data.hours === undefined) {
                console.warn(`⚠️ Битые данные у ID: ${doc.id}`);
                corrupted++;
            }
        });

        if (corrupted === 0) {
            console.log('✅ Все данные в лидерборде структурно корректны.');
        } else {
            console.log(`❌ Найдено битых записей: ${corrupted}`);
        }

        // 3. Общая статистика
        console.log('\n--- [Итог] ---');
        console.log('Анализ завершен успешно.');

    } catch (error) {
        console.error('🔴 Ошибка при выполнении аудита:', error);
    } finally {
        process.exit();
    }
}

runAudit();
