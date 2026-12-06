import { hasFirebaseConfig } from "./firebaseAdmin";
import { FirestoreStore } from "./firestoreStore";
import { getSharedMemoryStore } from "./memoryStore";
import type { Store } from "./store";

let cachedFirestoreStore: FirestoreStore | null = null;

export function getStore(): Store {
  if (hasFirebaseConfig()) {
    if (!cachedFirestoreStore) {
      cachedFirestoreStore = new FirestoreStore();
    }
    return cachedFirestoreStore;
  }
  return getSharedMemoryStore();
}

export interface StoreCallResult<T> {
  data: T;
  storage: "cloud" | "local";
  degraded: boolean;
}

/**
 * Executes a store operation using Firestore when configured, falling back
 * transparently to the in-memory store if Firestore errors at runtime.
 */
export async function runWithStoreFallback<T>(
  operation: (store: Store) => Promise<T>
): Promise<StoreCallResult<T>> {
  const primary = getStore();
  if (primary.mode === "local") {
    const data = await operation(primary);
    return { data, storage: "local", degraded: false };
  }

  try {
    const data = await operation(primary);
    return { data, storage: "cloud", degraded: false };
  } catch {
    const fallback = getSharedMemoryStore();
    const data = await operation(fallback);
    return { data, storage: "local", degraded: true };
  }
}
