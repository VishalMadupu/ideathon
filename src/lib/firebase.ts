import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import firebaseAppletConfig from "../../firebase-applet-config.json";

// Use provisioned firebase applet config if present, with graceful fallbacks
const firebaseConfig = {
  apiKey: (firebaseAppletConfig as any).apiKey || import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyDemoKeyForJournalStudio_2026",
  authDomain: (firebaseAppletConfig as any).authDomain || import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "cohort3-506210.firebaseapp.com",
  projectId: (firebaseAppletConfig as any).projectId || import.meta.env.VITE_FIREBASE_PROJECT_ID || "cohort3-506210",
  storageBucket: (firebaseAppletConfig as any).storageBucket || import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "cohort3-506210.appspot.com",
  messagingSenderId: (firebaseAppletConfig as any).messagingSenderId || import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "754778126518",
  appId: (firebaseAppletConfig as any).appId || import.meta.env.VITE_FIREBASE_APP_ID || "1:754778126518:web:abcdef123456",
};

export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
