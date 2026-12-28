import * as firebaseAuth from 'firebase/auth';

import { isFirebaseClientConfigured, publicConfig, type PublicAppConfig } from '@/config/env';
import { initializeMasariFirebaseAuth } from '@/lib/firebaseAuth';
import { recordAuthDiagnosticStage } from '@/services/authStageLogger';
import type { NativeGoogleSignInOutcome } from '@/services/nativeGoogleSignInCore';
import type { AppLanguage } from '@/types/i18n';

// firebase/auth is typed for React Native in this project; on web Metro bundles the
// browser build, which has signInWithPopup.
const { GoogleAuthProvider, signInWithPopup, signOut } =
  firebaseAuth as unknown as typeof import('@firebase/auth-browser-types');
type BrowserAuth = import('@firebase/auth-browser-types').Auth;

export type GoogleOAuthOutcome = NativeGoogleSignInOutcome;

export interface PerformNativeGoogleOAuthOptions {
  readonly appLanguage?: AppLanguage;
  readonly platform?: string;
  readonly config?: PublicAppConfig;
}

const CANCEL_CODES = new Set([
  'auth/popup-closed-by-user',
  'auth/cancelled-popup-request',
  'auth/user-cancelled',
]);

/**
 * Web build of Google sign-in. The native Google Sign-In SDK has no browser
 * implementation, so this opens Firebase's Google popup and returns the same
 * Google ID/access tokens the native flow returns. The rest of the sign-in
 * (Firebase credential + backend session) is unchanged.
 */
export async function performNativeGoogleOAuth(
  options: PerformNativeGoogleOAuthOptions = {},
): Promise<GoogleOAuthOutcome> {
  const config = options.config ?? publicConfig;
  if (!isFirebaseClientConfigured(config)) {
    return { type: 'unconfigured', reason: 'missing_firebase_config' };
  }
  const init = initializeMasariFirebaseAuth();
  if (init.status !== 'ready') {
    return { type: 'unconfigured', reason: 'missing_firebase_config' };
  }

  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  if (options.appLanguage) {
    init.auth.languageCode = options.appLanguage;
  }

  try {
    const result = await signInWithPopup(init.auth as unknown as BrowserAuth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    const idToken = credential?.idToken ?? null;
    if (!idToken) {
      return {
        type: 'error',
        code: 'missing_id_token',
        message: 'Google did not return an ID token.',
      };
    }
    recordAuthDiagnosticStage('GOOGLE_OAUTH_CALLBACK_RECEIVED', { platform: 'web' });
    return {
      type: 'success',
      tokens: { idToken, accessToken: credential?.accessToken ?? null },
    };
  } catch (error) {
    const code =
      typeof error === 'object' && error !== null
        ? String((error as { code?: unknown }).code ?? 'web_google_signin_failed')
        : 'web_google_signin_failed';
    if (CANCEL_CODES.has(code)) {
      recordAuthDiagnosticStage('GOOGLE_OAUTH_CANCELLED', { platform: 'web' });
      return { type: 'cancelled' };
    }
    recordAuthDiagnosticStage('GOOGLE_OAUTH_FAILED', {
      platform: 'web',
      errorCode: code,
      sanitizedMessage: 'Google sign-in popup failed.',
    });
    return { type: 'error', code, message: 'Google sign-in failed.' };
  }
}

export async function signOutNativeGoogleAccount(): Promise<void> {
  const init = initializeMasariFirebaseAuth();
  if (init.status === 'ready') {
    try {
      await signOut(init.auth as unknown as BrowserAuth);
    } catch {
      // Best-effort; Firebase sign-out also runs in the auth adapter.
    }
  }
}
