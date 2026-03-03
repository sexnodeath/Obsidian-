const admin = require('firebase-admin');
const serviceAccount = require('./firebase-admin.json.json');

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function deleteMockData() {
    console.log('🧹 Начинаю удаление тестовых данных...');

    const leaderboardRef = db.collection('leaderboard_current');
    const snapshot = await leaderboardRef.get();

    const batch = db.batch();
    let count = 0;

    snapshot.forEach(doc => {
        // Удаляем только те, что начинаются с нашего mock-префикса
        if (doc.id.startsWith('mock_user_')) {
            batch.delete(doc.ref);
            count++;
        }
    });

    if (count === 0) {
        console.log('ℹ️ Тестовые данные не найдены.');
        process.exit();
    }

    try {
        await batch.commit();
        console.log(`✅ Успешно удалено ${count} тестовых записей.`);
    } catch (error) {
        console.error('🔴 Ошибка при удалении:', error);
    } finally {
        process.exit();
    }
}

deleteMockData();
