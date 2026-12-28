import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import * as firebaseAuth from 'firebase/auth';
import type { Auth } from 'firebase/auth';

// The project's tsconfig points firebase/auth at the React Native typings. On web,
// Metro bundles Firebase's browser build, so read its browser-only exports with
// the browser typings.
const {
  browserLocalPersistence,
  browserPopupRedirectResolver,
  getAuth,
  indexedDBLocalPersistence,
  initializeAuth,
} = firebaseAuth as unknown as typeof import('@firebase/auth-browser-types');

import { isFirebaseClientConfigured, publicConfig } from '@/config/env';

export type FirebaseAuthInitResult =
  | { readonly status: 'ready'; readonly auth: Auth }
  | { readonly status: 'unconfigured' }
  | { readonly status: 'error'; readonly message: string };

let cachedAuth: Auth | null = null;

/**
 * Web build of the Masari Firebase Auth initializer. Uses the Firebase Web SDK's
 * own browser persistence (IndexedDB, falling back to localStorage) and the popup
 * resolver needed for Google sign-in in Chrome and Safari.
 */
export function initializeMasariFirebaseAuth(): FirebaseAuthInitResult {
  if (!isFirebaseClientConfigured(publicConfig)) {
    return { status: 'unconfigured' };
  }
  if (cachedAuth !== null) {
    return { status: 'ready', auth: cachedAuth };
  }

  try {
    const existingApps = getApps();
    const app: FirebaseApp =
      existingApps.length > 0
        ? getApp()
        : initializeApp({
            apiKey: publicConfig.firebase.apiKey,
            authDomain: publicConfig.firebase.authDomain || undefined,
            projectId: publicConfig.firebase.projectId,
            storageBucket: publicConfig.firebase.storageBucket || undefined,
            messagingSenderId: publicConfig.firebase.messagingSenderId || undefined,
            appId: publicConfig.firebase.appId,
          });

    try {
      cachedAuth = initializeAuth(app, {
        persistence: [indexedDBLocalPersistence, browserLocalPersistence],
        popupRedirectResolver: browserPopupRedirectResolver,
      }) as unknown as Auth;
    } catch {
      cachedAuth = getAuth(app) as unknown as Auth;
    }
    return { status: 'ready', auth: cachedAuth };
  } catch {
    return {
      status: 'error',
      message: 'Failed to initialize Firebase Authentication.',
    };
  }
}

export function getPreparedFirebaseAuth(): Auth | null {
  const res = initializeMasariFirebaseAuth();
  return res.status === 'ready' ? res.auth : null;
}
