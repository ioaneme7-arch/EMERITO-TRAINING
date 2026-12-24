const test = require('node:test');
const assert = require('node:assert/strict');

function mockResponse() {
  return {
    statusCode: 200,
    headers: {},
    body: null,
    setHeader(name, value) { this.headers[name] = value; return this; },
    status(code) { this.statusCode = code; return this; },
    json(value) { this.body = value; return this; }
  };
}

function mockRequest(method, overrides = {}) {
  return {
    method,
    headers: {},
    query: {},
    socket: { remoteAddress: '127.0.0.1' },
    ...overrides
  };
}

test('Coach API rejects methods other than POST', async () => {
  const handler = require('../api/coach');
  const req = mockRequest('GET');
  const res = mockResponse();
  await handler(req, res);
  assert.equal(res.statusCode, 405);
  assert.equal(res.headers.Allow, 'POST');
});

test('Coach API rejects an invalid access token', async t => {
  const previous = process.env.COACH_ACCESS_TOKEN;
  process.env.COACH_ACCESS_TOKEN = 'a-valid-test-token-that-is-long-enough';
  t.after(() => previous === undefined ? delete process.env.COACH_ACCESS_TOKEN : process.env.COACH_ACCESS_TOKEN = previous);
  const handler = require('../api/coach');
  const req = mockRequest('POST', { headers: { authorization: 'Bearer invalid-token' } });
  const res = mockResponse();
  await handler(req, res);
  assert.equal(res.statusCode, 401);
});

test('Coach API requires a non-empty prompt', async t => {
  const previousToken = process.env.COACH_ACCESS_TOKEN;
  const previousKey = process.env.GEMINI_API_KEY;
  process.env.COACH_ACCESS_TOKEN = 'a-valid-test-token-that-is-long-enough';
  delete process.env.GEMINI_API_KEY;
  t.after(() => {
    previousToken === undefined ? delete process.env.COACH_ACCESS_TOKEN : process.env.COACH_ACCESS_TOKEN = previousToken;
    previousKey === undefined ? delete process.env.GEMINI_API_KEY : process.env.GEMINI_API_KEY = previousKey;
  });
  const handler = require('../api/coach');
  const req = mockRequest('POST', {
    headers: { authorization: 'Bearer a-valid-test-token-that-is-long-enough' },
    body: { question: '   ' }
  });
  const res = mockResponse();
  await handler(req, res);
  assert.equal(res.statusCode, 400);
});

test('Video API rejects methods other than GET', async () => {
  const handler = require('../api/videos');
  const req = mockRequest('POST');
  const res = mockResponse();
  await handler(req, res);
  assert.equal(res.statusCode, 405);
  assert.equal(res.headers.Allow, 'GET');
});

test('Video API validates the exercise query before calling YouTube', async t => {
  const previous = process.env.YOUTUBE_API_KEY;
  process.env.YOUTUBE_API_KEY = 'test-key';
  t.after(() => previous === undefined ? delete process.env.YOUTUBE_API_KEY : process.env.YOUTUBE_API_KEY = previous);
  const handler = require('../api/videos');
  const req = mockRequest('GET', { query: { q: ' ' } });
  const res = mockResponse();
  await handler(req, res);
  assert.equal(res.statusCode, 400);
});
