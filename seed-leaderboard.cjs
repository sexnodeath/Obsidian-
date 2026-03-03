const admin = require('firebase-admin');
const serviceAccount = require('./firebase-admin.json.json');

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

const mockLeaders = [
    { name: 'SUPERNOVA_01', kpi: 156, hours: 140, boxes: 21840, hasQualified: true, isPublic: true },
    { name: 'GALAXY_RUNNER', kpi: 142, hours: 120, boxes: 17040, hasQualified: true, isPublic: true },
    { name: 'CELESTIAL_VOID', kpi: 138, hours: 110, boxes: 15180, hasQualified: true, isPublic: true },
    { name: 'ASTEROID_MINER', kpi: 125, hours: 90, boxes: 11250, hasQualified: true, isPublic: true },
    { name: 'NEBULA_PILOT', kpi: 110, hours: 85, boxes: 9350, hasQualified: true, isPublic: true },
    { name: 'QUASAR_PULSE', kpi: 95, hours: 40, boxes: 3800, hasQualified: true, isPublic: true },
    { name: 'DARK_MATTER', kpi: 88, hours: 35, boxes: 3080, hasQualified: true, isPublic: true },
    { name: 'ORBITAL_EYE', kpi: 75, hours: 25, boxes: 1875, hasQualified: true, isPublic: true },
    { name: 'COMET_TRACE', kpi: 60, hours: 10, boxes: 600, hasQualified: true, isPublic: true },
    { name: 'STAR_DUST', kpi: 45, hours: 9, boxes: 405, hasQualified: true, isPublic: true }
];

async function seedData() {
    console.log('🌱 Начинаю наполнение лидерборда тестовыми данными...');

    const batch = db.batch();

    mockLeaders.forEach((leader, index) => {
        // Используем фиксированные ID для тестов
        const docRef = db.collection('leaderboard_current').doc(`mock_user_${index}`);
        batch.set(docRef, {
            ...leader,
            joinedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        });
    });

    try {
        await batch.commit();
        console.log('✅ Данные успешно засеяны. Теперь в лидерборде 10 участников.');
    } catch (error) {
        console.error('🔴 Ошибка при наполнении:', error);
    } finally {
        process.exit();
    }
}

seedData();
