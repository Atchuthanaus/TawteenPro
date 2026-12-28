export type ErrorLanguage = 'en' | 'ar';
export type ErrorKey =
  | 'networkUnavailable'
  | 'requestTimeout'
  | 'apiNotConfigured'
  | 'unexpected'
  | 'serverError'
  | 'sessionExpired'
  | 'tooManyRequests'
  | 'fileTooLarge'
  | 'fileUnreadable';

const ARABIC = /[\u0600-\u06FF]/;
const TECHNICAL = /\bHTTP\b|\bfetch\b|TypeError|undefined|null\b|JSON|stack|status code|\bAPI\b|EXPO_PUBLIC|Network request failed|Request failed/i;

interface ApiLikeError {
  readonly name: string;
  readonly message: string;
  readonly status: number;
  readonly code: string;
  readonly payload?: unknown;
}

function isApiLikeError(error: unknown): error is ApiLikeError {
  return (
    error instanceof Error &&
    error.name === 'ApiClientError' &&
    typeof (error as Partial<ApiLikeError>).status === 'number' &&
    typeof (error as Partial<ApiLikeError>).code === 'string'
  );
}

export type ErrorMessages = Readonly<Record<ErrorKey, string>>;

/** True when a message is plain language in the reader's language, not developer text. */
function readable(message: string, language: ErrorLanguage): boolean {
  const trimmed = message.trim();
  if (!trimmed || TECHNICAL.test(trimmed)) return false;
  return language === 'ar' ? ARABIC.test(trimmed) : !ARABIC.test(trimmed);
}

/**
 * Turns any thrown value into a short message a student can act on, in English or Arabic.
 * Connection, timeout, server and session problems get fixed friendly wording; a server's
 * own validation message is kept only when it is readable in the student's language.
 */
export function friendlyErrorText(
  error: unknown,
  language: ErrorLanguage,
  messages: ErrorMessages,
): string {
  const text = (key: ErrorKey): string => messages[key];
  if (isApiLikeError(error)) {
    const { code, status } = error;
    if (code === 'api_not_configured') return text('apiNotConfigured');
    if (code === 'network_error' || status === 0) return text('networkUnavailable');
    if (code === 'request_timeout' || status === 408 || status === 504) return text('requestTimeout');
    if (code === 'unauthorized' || status === 401) return text('sessionExpired');
    if (status === 429) return text('tooManyRequests');
    if (code === 'file_too_large' || status === 413) return text('fileTooLarge');
    if (code === 'file_missing') return text('fileUnreadable');
    if (status >= 500) return text('serverError');
    if (error.payload !== undefined && readable(error.message, language)) return error.message;
    return text('unexpected');
  }
  if (error instanceof Error && readable(error.message, language)) return error.message;
  return text('unexpected');
}
