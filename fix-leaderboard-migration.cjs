const admin = require('firebase-admin');
const serviceAccount = require('./firebase-admin.json.json');

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function fixMigration() {
    console.log('--- Debug DB State ---');
    try {
        const lbCurrentSnap = await db.collection('leaderboard_current').get();
        const lbNames = [];
        lbCurrentSnap.forEach((doc) => {
            lbNames.push({ id: doc.id, name: doc.data().name });
        });

        const adminSnap = await db.collection('admin_users').get();
        const adminUsers = [];
        adminSnap.forEach((doc) => {
            adminUsers.push({ id: doc.id, username: doc.data().username, migratedFrom: doc.data().migratedFrom || null });
        });

        console.log("Leaderboard profiles:");
        lbNames.forEach(l => console.log(`- Name: ${l.name} | ID: ${l.id}`));

        console.log("\nAdmin users:");
        adminUsers.forEach(a => console.log(`- Username: ${a.username} | ID: ${a.id} | migratedFrom: ${a.migratedFrom}`));

    } catch (error) {
        console.error(error);
    } finally {
        process.exit();
    }
}

fixMigration();
