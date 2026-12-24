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
  process.env.COACH_ACCESS_TOKEN = 'emerito-test-token-0123456789abcdef0123456789abcdef';
  const handler = require('../api/coach');
  const req = mockRequest('POST', { headers: { authorization: 'Bearer invalid-token' } });
  const res = mockResponse();
  await handler(req, res);
  assert.equal(res.statusCode, 401);
});

test('Coach API requires a configured access token', async () => {
  delete process.env.COACH_ACCESS_TOKEN;
  const handler = require('../api/coach');
  const req = mockRequest('POST', { headers: {}, body: { question: 'test' } });
  const res = mockResponse();
  await handler(req, res);
  assert.equal(res.statusCode, 503);
});

test('Coach API accepts a valid Supabase session and keeps Gemini credentials server-side', async () => {
  const keys = ['SUPABASE_URL','SUPABASE_ANON_KEY','GEMINI_API_KEY','COACH_ACCESS_TOKEN'];
  const previous = Object.fromEntries(keys.map(key => [key, process.env[key]]));
  const originalFetch = global.fetch;
  process.env.SUPABASE_URL = 'https://project.supabase.co';
  process.env.SUPABASE_ANON_KEY = 'public-test-key';
  process.env.GEMINI_API_KEY = 'gemini-test-secret';
  delete process.env.COACH_ACCESS_TOKEN;
  const calls = [];
  global.fetch = async (url, options = {}) => {
    calls.push({url:String(url),options});
    if (String(url).includes('/auth/v1/user')) {
      return {ok:true,status:200,json:async()=>({id:'user-123'})};
    }
    return {ok:true,status:200,json:async()=>({candidates:[{content:{parts:[{text:'Respuesta de prueba'}]}}]})};
  };
  try {
    const handler = require('../api/coach');
    const req = mockRequest('POST', {
      headers: {authorization:'Bearer supabase-test-jwt'},
      body: {question:'¿Cómo progreso?',context:{coachAccessToken:'do-not-forward',foo:'bar'}}
    });
    const res = mockResponse();
    await handler(req,res);
    assert.equal(res.statusCode,200);
    assert.equal(res.body.reply,'Respuesta de prueba');
    assert.equal(calls.length,2);
    assert.equal(calls[0].options.headers.apikey,'public-test-key');
    assert.equal(calls[1].options.headers['x-goog-api-key'],'gemini-test-secret');
    const geminiBody=JSON.parse(calls[1].options.body);
    const systemText=geminiBody.systemInstruction.parts[0].text;
    assert.equal(systemText.includes('do-not-forward'),false);
    assert.equal(systemText.includes('"foo":"bar"'),true);
  } finally {
    global.fetch=originalFetch;
    for(const key of keys) previous[key]===undefined?delete process.env[key]:process.env[key]=previous[key];
  }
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
  process.env.YOUTUBE_API_KEY = 'test-key';
  const handler = require('../api/videos');
  const req = mockRequest('GET', { query: { q: ' ' } });
  const res = mockResponse();
  await handler(req, res);
  assert.equal(res.statusCode, 400);
});
