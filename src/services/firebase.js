/**
 * Firebase Configuration & Initialization
 * Exports auth, db (Firestore), and storage instances.
 * Reads credentials from environment variables (.env).
 */
import { initializeApp } from 'firebase/app';
import { getAuth, setPersistence, browserLocalPersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
    measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

/** True when real Firebase credentials are configured */
export const isFirebaseConfigured = !!firebaseConfig.apiKey && firebaseConfig.apiKey !== 'demo-key';

let app, auth, db, storage;

try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    // Keep user logged in until explicit logout (survives browser close)
    setPersistence(auth, browserLocalPersistence);
    db = getFirestore(app);
    storage = getStorage(app);
} catch (err) {
    console.warn('Firebase initialization failed:', err.message);
    console.warn('The app will run in demo mode. Configure .env for full functionality.');
}

export { auth, db, storage };
export default app;
