// Login, admin access and session revocation (faculty report item 1).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { startTestApp, UUID, TEST_JWT_SECRET } from './helpers/testApp.js';

const PW = 'Pass-word-123';
let app;

before(async () => {
  app = await startTestApp({
    users: [
      // The old seeded admin: never linked to Supabase.
      { id: 1, name: 'Admin', email: 'admin@bandup.com', role: 'admin', is_verified: 0, supabase_id: null, token_version: 0 },
      { id: 2, name: 'Real Admin', email: 'boss@example.com', role: 'admin', is_verified: 1, supabase_id: UUID.admin, token_version: 0 },
      { id: 3, name: 'Student', email: 'stu@example.com', role: 'student', is_verified: 1, supabase_id: UUID.a, token_version: 0 },
    ],
    authUsers: {
      'boss@example.com': { password: PW, id: UUID.admin },
      'stu@example.com': { password: PW, id: UUID.a },
    },
  });
});
after(() => app?.close()); // app is undefined if before() failed

const sign = (payload) => jwt.sign(payload, TEST_JWT_SECRET, { algorithm: 'HS256' });

test('the old seeded admin password no longer logs in', async () => {
  const r = await app.request('POST', '/auth/login', { body: { email: 'admin@bandup.com', password: 'Admin@123' } });
  assert.equal(r.status, 401);
});

test('a Supabase account not bound to the MySQL row is rejected, even for an admin email', async () => {
  app.supabase.authUsers.set('admin@bandup.com', { password: PW, id: UUID.other });
  assert.equal((await app.request('POST', '/auth/login', { body: { email: 'admin@bandup.com', password: PW } })).status, 401);

  app.supabase.authUsers.set('boss@example.com', { password: 'different-1', id: UUID.other });
  assert.equal((await app.request('POST', '/auth/login', { body: { email: 'boss@example.com', password: 'different-1' } })).status, 401);
  app.supabase.authUsers.set('boss@example.com', { password: PW, id: UUID.admin });
});

test('wrong password is rejected with a generic message', async () => {
  const r = await app.request('POST', '/auth/login', { body: { email: 'stu@example.com', password: 'nope-12345' } });
  assert.equal(r.status, 401);
  assert.equal(r.json.error, 'Email or password is incorrect.');
});

test('a Supabase-linked admin logs in and can reach admin routes', async () => {
  const cookie = await app.login('boss@example.com', PW);
  const r = await app.request('GET', '/admin/stats', { cookie });
  assert.ok(![401, 403].includes(r.status), `expected access, got ${r.status}`);
});

test('students cannot reach admin routes', async () => {
  const cookie = await app.login('stu@example.com', PW);
  assert.equal((await app.request('GET', '/admin/stats', { cookie })).status, 403);
});

test('requests without a session get 401', async () => {
  assert.equal((await app.request('GET', '/auth/me')).status, 401);
});

test('a token without the token-version claim is rejected', async () => {
  const token = sign({ sub: 2, role: 'admin', name: 'x' });
  assert.equal((await app.request('GET', '/auth/me', { cookie: `token=${token}` })).status, 401);
});

test('the role comes from the database, not from the token', async () => {
  const token = sign({ sub: 3, role: 'admin', name: 'x', tv: 0 });
  assert.equal((await app.request('GET', '/admin/stats', { cookie: `token=${token}` })).status, 403);
});

test('unsigned (alg=none) tokens are rejected', async () => {
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const token = `${b64({ alg: 'none', typ: 'JWT' })}.${b64({ sub: 2, role: 'admin', tv: 0 })}.`;
  assert.equal((await app.request('GET', '/auth/me', { cookie: `token=${token}` })).status, 401);
});

test('demoting an admin takes effect on their existing session', async () => {
  const cookie = await app.login('boss@example.com', PW);
  const boss = app.db.users.find((u) => u.id === 2);
  boss.role = 'student';
  try {
    assert.equal((await app.request('GET', '/admin/stats', { cookie })).status, 403);
  } finally {
    boss.role = 'admin';
  }
});

test('logout revokes the session server-side', async () => {
  const cookie = await app.login('stu@example.com', PW);
  assert.equal((await app.request('GET', '/auth/me', { cookie })).status, 200);
  assert.equal((await app.request('POST', '/auth/logout', { cookie })).status, 200);
  assert.equal((await app.request('GET', '/auth/me', { cookie })).status, 401);
});

test('unauthenticated requests to workspace HTML redirect to login without sending HTML', async () => {
  const origin = app.base.replace(/\/api$/, '');
  for (const page of ['/pages/dashboard.html', '/pages/reading.html', '/pages/admin/dashboard.html']) {
    const r = await fetch(`${origin}${page}`, { redirect: 'manual' });
    assert.equal(r.status, 302, `${page} should redirect`);
    assert.equal(r.headers.get('location'), '/pages/login.html');
    assert.equal(r.headers.get('cache-control'), 'no-store');
  }
});

test('signed-in requests to login.html redirect to dashboard', async () => {
  const origin = app.base.replace(/\/api$/, '');
  const stuCookie = await app.login('stu@example.com', PW);
  const stuRes = await fetch(`${origin}/pages/login.html`, {
    headers: { cookie: stuCookie },
    redirect: 'manual',
  });
  assert.equal(stuRes.status, 302);
  assert.equal(stuRes.headers.get('location'), '/pages/dashboard.html');
  assert.equal(stuRes.headers.get('cache-control'), 'no-store');

  const adminCookie = await app.login('boss@example.com', PW);
  const adminRes = await fetch(`${origin}/pages/login.html`, {
    headers: { cookie: adminCookie },
    redirect: 'manual',
  });
  assert.equal(adminRes.status, 302);
  assert.equal(adminRes.headers.get('location'), '/pages/admin/dashboard.html');
  assert.equal(adminRes.headers.get('cache-control'), 'no-store');
});

test('after logout, workspace HTML immediately redirects to login with no-store', async () => {
  const origin = app.base.replace(/\/api$/, '');
  const cookie = await app.login('stu@example.com', PW);
  const okDash = await fetch(`${origin}/pages/dashboard.html`, {
    headers: { cookie },
    redirect: 'manual',
  });
  assert.equal(okDash.status, 200);
  assert.equal(okDash.headers.get('cache-control'), 'no-store');

  await app.request('POST', '/auth/logout', { cookie });

  const afterLogoutDash = await fetch(`${origin}/pages/dashboard.html`, {
    headers: { cookie },
    redirect: 'manual',
  });
  assert.equal(afterLogoutDash.status, 302);
  assert.equal(afterLogoutDash.headers.get('location'), '/pages/login.html');
  assert.equal(afterLogoutDash.headers.get('cache-control'), 'no-store');

  const loginPage = await fetch(`${origin}/pages/login.html`, { redirect: 'manual' });
  assert.equal(loginPage.status, 200);
  assert.equal(loginPage.headers.get('cache-control'), 'no-store');
});
