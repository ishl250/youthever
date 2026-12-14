import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { ApiError, publicApi } from './api';

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

test('returns valid JSON API responses', async () => {
  const payload = { pages: [], programs: [], news: [], partners: [] };
  globalThis.fetch = async () => Response.json(payload);

  assert.deepEqual(await publicApi.getBootstrap(), payload);
});

test('uses same-origin API paths by default', async () => {
  let requestUrl = '';
  globalThis.fetch = async (input) => {
    requestUrl = String(input);
    return Response.json({ pages: [], programs: [], news: [], partners: [] });
  };

  await publicApi.getBootstrap();

  assert.equal(requestUrl, '/api/public/bootstrap');
});

test('rejects successful HTML responses instead of treating them as API data', async () => {
  globalThis.fetch = async () =>
    new Response('<!doctype html><html><body>Frontend fallback</body></html>', {
      status: 200,
      headers: { 'Content-Type': 'text/html' },
    });

  await assert.rejects(
    publicApi.getBootstrap(),
    (error: unknown) =>
      error instanceof ApiError &&
      error.status === 200 &&
      error.code === 'INVALID_API_RESPONSE'
  );
});

test('rejects malformed successful JSON responses', async () => {
  globalThis.fetch = async () =>
    new Response('{not json', {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });

  await assert.rejects(
    publicApi.getBootstrap(),
    (error: unknown) =>
      error instanceof ApiError &&
      error.status === 200 &&
      error.code === 'INVALID_API_RESPONSE'
  );
});

test('keeps structured API errors visible to callers', async () => {
  globalThis.fetch = async () =>
    Response.json(
      { error: 'Database unavailable', code: 'DATABASE_UNAVAILABLE' },
      { status: 503 }
    );

  await assert.rejects(
    publicApi.getBootstrap(),
    (error: unknown) =>
      error instanceof ApiError &&
      error.status === 503 &&
      error.code === 'DATABASE_UNAVAILABLE' &&
      error.message === 'Database unavailable'
  );
});

test('retries transient HTML 503 pages while a sleeping API wakes up', async () => {
  let calls = 0;
  globalThis.fetch = async () => {
    calls += 1;
    if (calls === 1) {
      return new Response('<html><body>Render service waking up</body></html>', {
        status: 503,
        headers: { 'Content-Type': 'text/html' },
      });
    }
    return Response.json({ status: 'ok' });
  };

  assert.deepEqual(await publicApi.getBootstrap(), { status: 'ok' });
  assert.equal(calls, 2);
});

test('rejects empty successful API responses', async () => {
  globalThis.fetch = async () => new Response(null, { status: 200 });

  await assert.rejects(
    publicApi.getBootstrap(),
    (error: unknown) =>
      error instanceof ApiError && error.code === 'EMPTY_API_RESPONSE'
  );
});
