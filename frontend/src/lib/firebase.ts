// frontend/src/lib/firebase.ts
import { initializeApp, getApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";

// ★ 動的参照は使わない（Next の env 置換が効かないため）
function required(value: string | undefined, name: string): string {
  if (!value) throw new Error(`[firebase] Missing env: ${name}`);
  return value;
}

const apiKey = required(process.env.NEXT_PUBLIC_FIREBASE_API_KEY, "NEXT_PUBLIC_FIREBASE_API_KEY");
const authDomain = required(
  process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
);
const projectId = required(
  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
);

// 任意（未設定でもOK）
const storageBucket = process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET;
const messagingSenderId = process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID;
const appId = process.env.NEXT_PUBLIC_FIREBASE_APP_ID;

const firebaseConfig = {
  apiKey,
  authDomain,
  projectId,
  ...(storageBucket ? { storageBucket } : {}),
  ...(messagingSenderId ? { messagingSenderId } : {}),
  ...(appId ? { appId } : {}),
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
