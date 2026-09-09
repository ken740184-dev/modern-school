import { firebaseConfig } from '@/firebase/config';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

let firebaseApp: FirebaseApp;
let auth: ReturnType<typeof getAuth> | null = null;
let firestore: ReturnType<typeof getFirestore> | null = null;
let storage: ReturnType<typeof getStorage> | null = null;

export function initializeFirebase() {
  if (typeof window !== 'undefined') {
    if (!getApps().length) {
        try {
            firebaseApp = initializeApp(firebaseConfig);
        } catch (e) {
            console.error("Firebase initialization error", e);
            return { firebaseApp: null, auth: null, firestore: null, storage: null };
        }
    } else {
        firebaseApp = getApp();
    }

    auth = getAuth(firebaseApp);
    firestore = getFirestore(firebaseApp);
    storage = getStorage(firebaseApp);
  }
  
  return { firebaseApp, auth, firestore, storage };
}

// Initialize on module load if on client
if (typeof window !== 'undefined') {
    initializeFirebase();
}

export { firebaseApp, auth, firestore, storage, firestore as db };

export * from './provider';
export * from './client-provider';

