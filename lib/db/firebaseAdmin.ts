import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore, type Firestore } from "firebase-admin/firestore";

/**
 * Normalizes a Firebase service-account private key from env vars:
 * strips optional surrounding quotes and converts escaped `\n` into real newlines.
 */
export function parsePrivateKey(raw?: string): string {
  if (!raw) return "";
  let key = raw.trim();
  if (
    (key.startsWith('"') && key.endsWith('"')) ||
    (key.startsWith("'") && key.endsWith("'"))
  ) {
    key = key.slice(1, -1);
  }
  return key.replace(/\\n/g, "\n");
}

export function hasFirebaseConfig(): boolean {
  return Boolean(
    process.env.FIREBASE_PROJECT_ID?.trim() &&
      process.env.FIREBASE_CLIENT_EMAIL?.trim() &&
      process.env.FIREBASE_PRIVATE_KEY?.trim()
  );
}

/**
 * Lazily initializes Firebase Admin SDK once per process and returns Firestore,
 * or null if credentials are not configured. Never throws at import time.
 */
export function getFirestoreDb(): Firestore | null {
  if (!hasFirebaseConfig()) {
    return null;
  }

  const projectId = process.env.FIREBASE_PROJECT_ID!.trim();
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL!.trim();
  const privateKey = parsePrivateKey(process.env.FIREBASE_PRIVATE_KEY);

  if (!privateKey) {
    return null;
  }

  if (getApps().length === 0) {
    initializeApp({
      credential: cert({
        projectId,
        clientEmail,
        privateKey,
      }),
    });
  }

  return getFirestore();
}
