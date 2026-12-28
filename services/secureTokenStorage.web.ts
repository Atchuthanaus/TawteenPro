import {
  createSecureTokenRepository,
  type FirebasePersistenceStorageAdapter,
  type SecureKeyValueDriver,
} from '@/services/securePersistenceCore';

/**
 * Web (Chrome / Safari on Mac) replacement for the Expo SecureStore driver,
 * which has no browser implementation. Browsers have no hardware keychain, so
 * the backend bearer token is kept in sessionStorage: it is cleared when the
 * tab closes and never shared with other origins. The Firebase session itself
 * persists separately in IndexedDB (see lib/firebaseAuth.web.ts), so a new tab
 * re-establishes the backend session from the signed-in Firebase user.
 */
function browserStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.sessionStorage : null;
  } catch {
    return null;
  }
}

const memoryFallback = new Map<string, string>();

const webSessionDriver: SecureKeyValueDriver = {
  async getItem(key: string): Promise<string | null> {
    const store = browserStorage();
    return store ? store.getItem(key) : (memoryFallback.get(key) ?? null);
  },
  async setItem(key: string, value: string): Promise<void> {
    const store = browserStorage();
    if (store) {
      store.setItem(key, value);
    } else {
      memoryFallback.set(key, value);
    }
  },
  async deleteItem(key: string): Promise<void> {
    const store = browserStorage();
    if (store) {
      store.removeItem(key);
    } else {
      memoryFallback.delete(key);
    }
  },
};

const repository = createSecureTokenRepository(webSessionDriver);

export const secureTokenStorage = {
  getAuthToken: () => repository.getAuthToken(),
  setAuthToken: (token: string) => repository.setAuthToken(token),
  clearAuthSession: () => repository.clearAuthSession(),
};

export const secureFirebasePersistenceStorage: FirebasePersistenceStorageAdapter =
  repository.firebasePersistenceStorage;
