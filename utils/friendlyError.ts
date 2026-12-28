import { translationResources } from '@/locales';
import { usePreferencesStore } from '@/store/usePreferencesStore';
import { friendlyErrorText, type ErrorMessages } from '@/utils/friendlyErrorCore';

/**
 * Friendly, bilingual error text in the student's current app language.
 * `fallback` replaces the generic "Something went wrong" text when a screen has its own wording.
 */
export function friendlyErrorMessage(error: unknown, fallback?: string): string {
  const language = usePreferencesStore.getState().appLanguage === 'ar' ? 'ar' : 'en';
  const messages = translationResources[language].common.errors as unknown as ErrorMessages;
  const message = friendlyErrorText(error, language, messages);
  return fallback && message === messages.unexpected ? fallback : message;
}
