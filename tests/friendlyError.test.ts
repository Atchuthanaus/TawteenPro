import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {it} from 'node:test';
import {friendlyErrorText, type ErrorMessages} from '../utils/friendlyErrorCore.ts';

const load = (lang: 'en' | 'ar') =>
  (JSON.parse(readFileSync(new URL(`../locales/${lang}/common.json`, import.meta.url), 'utf8')) as {errors: ErrorMessages}).errors;
const en = load('en');
const ar = load('ar');
const apiError = (status: number, code: string, message: string, payload?: unknown) =>
  Object.assign(new Error(message), {name: 'ApiClientError', status, code, payload});

it('replaces transport, timeout, session and server failures with friendly text in both languages', () => {
  assert.equal(friendlyErrorText(apiError(0, 'network_error', 'Network request failed.'), 'en', en), en.networkUnavailable);
  assert.equal(friendlyErrorText(apiError(408, 'request_timeout', 'Request timed out or was cancelled.'), 'ar', ar), ar.requestTimeout);
  assert.equal(friendlyErrorText(apiError(401, 'http_error', 'Request failed with HTTP 401.'), 'en', en), en.sessionExpired);
  assert.equal(friendlyErrorText(apiError(500, 'http_error', 'Request failed with HTTP 500.'), 'ar', ar), ar.serverError);
  assert.equal(friendlyErrorText(apiError(413, 'file_too_large', 'The file exceeds the 5 MiB upload limit.'), 'en', en), en.fileTooLarge);
  assert.equal(friendlyErrorText(apiError(0, 'api_not_configured', 'Backend API base URL is not configured in EXPO_PUBLIC_API_BASE_URL.'), 'en', en), en.apiNotConfigured);
});

it('keeps a server validation message only when it reads naturally in the student language', () => {
  const english = apiError(422, 'invalid_year', 'Graduation year must be 2030 or earlier.', {code: 'invalid_year'});
  assert.equal(friendlyErrorText(english, 'en', en), 'Graduation year must be 2030 or earlier.');
  assert.equal(friendlyErrorText(english, 'ar', ar), ar.unexpected);
  const arabic = apiError(422, 'invalid_year', 'يجب أن تكون سنة التخرج 2030 أو قبلها.', {code: 'invalid_year'});
  assert.equal(friendlyErrorText(arabic, 'ar', ar), 'يجب أن تكون سنة التخرج 2030 أو قبلها.');
});

it('hides developer text from ordinary errors and anything that is not an error', () => {
  assert.equal(friendlyErrorText(new TypeError('Cannot read properties of undefined'), 'en', en), en.unexpected);
  assert.equal(friendlyErrorText(new Error('History could not be loaded.'), 'en', en), 'History could not be loaded.');
  assert.equal(friendlyErrorText('boom', 'ar', ar), ar.unexpected);
});
