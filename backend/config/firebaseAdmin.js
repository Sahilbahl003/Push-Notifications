import admin from 'firebase-admin';
import dotenv from 'dotenv';

dotenv.config();

function getServiceAccount() {
    if (process.env.FIREBASE_SERVICE_ACCOUNT) {
        return JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
    }

    if (
        process.env.FIREBASE_PROJECT_ID &&
        process.env.FIREBASE_CLIENT_EMAIL &&
        process.env.FIREBASE_PRIVATE_KEY
    ) {
        return {
            projectId: process.env.FIREBASE_PROJECT_ID,
            clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
            privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
        };
    }

    return null;
}

const serviceAccount = getServiceAccount();
const canUseApplicationDefault = Boolean(process.env.GOOGLE_APPLICATION_CREDENTIALS);

if (!admin.apps.length && (serviceAccount || canUseApplicationDefault)) {
    if (serviceAccount) {
        admin.initializeApp({
            credential: admin.credential.cert(serviceAccount),
        });
    } else {
        admin.initializeApp({
            credential: admin.credential.applicationDefault(),
        });
    }
}

export const firebaseMessaging = admin.apps.length ? admin.messaging() : null;
