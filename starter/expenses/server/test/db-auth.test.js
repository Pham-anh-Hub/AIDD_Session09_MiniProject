import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  HttpError,
  initDb,
  hashPassword,
  verifyPassword,
} from '../db.js';
import {
  registerUser,
  loginUser,
  logoutSession,
  getSessionUser,
  buildSessionCookie,
  clearSessionCookie,
  getProfile,
  updateProfile,
} from '../auth.js';

function createTempDbPath() {
  const dir = mkdtempSync(join(tmpdir(), 'expenses-test-'));
  return {
    dir,
    dbPath: join(dir, 'test.db'),
    cleanup() {
      rmSync(dir, { recursive: true, force: true });
    },
  };
}

test('initDb enables foreign_keys and creates required tables idempotently', () => {
  const { dbPath, cleanup } = createTempDbPath();
  let db;
  try {
    db = initDb(dbPath);
    const fk = db.prepare('PRAGMA foreign_keys').get();
    assert.equal(fk.foreign_keys, 1);

    // Calling initDb again on the same path must be idempotent
    db.close();
    db = initDb(dbPath);

    const tables = db
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'")
      .all()
      .map((r) => r.name)
      .sort();

    assert.deepEqual(tables, [
      'histories',
      'piggy_entries',
      'profile',
      'sessions',
      'transactions',
      'users',
    ]);
  } finally {
    db?.close();
    cleanup();
  }
});

test('hashPassword and verifyPassword use scrypt salt:hash and timingSafeEqual', () => {
  const hash1 = hashPassword('MatKhau123');
  const hash2 = hashPassword('MatKhau123');

  assert.notEqual(hash1, 'MatKhau123');
  assert.notEqual(hash1, hash2);
  assert.match(hash1, /^[0-9a-f]{32}:[0-9a-f]{128}$/);

  assert.equal(verifyPassword('MatKhau123', hash1), true);
  assert.equal(verifyPassword('SaiMatKhau', hash1), false);
  assert.equal(verifyPassword('MatKhau123', 'malformed'), false);
  assert.equal(verifyPassword('MatKhau123', ''), false);
});

test('registerUser hashes password, creates default profile, hides password, and rejects duplicates with 409', () => {
  const { dbPath, cleanup } = createTempDbPath();
  const db = initDb(dbPath);
  try {
    const res = registerUser(db, {
      email: '  An.Nguyen@Example.com ',
      password: 'password123',
    });

    assert.equal(res.user.email, 'an.nguyen@example.com');
    assert.equal('password' in res.user, false);
    assert.equal(typeof res.user.user_id, 'number');
    assert.equal(typeof res.user.created_at, 'string');
    assert.equal(res.profile.user_id, res.user.user_id);
    assert.equal(res.profile.default_income, 0);
    assert.equal(res.profile.username, '');
    assert.equal(res.profile.phone, '');
    assert.equal(typeof res.sessionId, 'string');
    assert.ok(res.sessionId.length >= 32);

    const storedUser = db
      .prepare('SELECT password FROM users WHERE user_id = ?')
      .get(res.user.user_id);
    assert.notEqual(storedUser.password, 'password123');
    assert.equal(verifyPassword('password123', storedUser.password), true);

    assert.throws(
      () => registerUser(db, { email: 'an.nguyen@example.com', password: 'password123' }),
      (err) => err instanceof HttpError && err.status === 409
    );
  } finally {
    db.close();
    cleanup();
  }
});

test('loginUser verifies password, rejects invalid credentials with 401, and persists session across DB reopen', () => {
  const { dbPath, cleanup } = createTempDbPath();
  let db = initDb(dbPath);
  try {
    registerUser(db, { email: 'user@example.com', password: 'secret-password' });

    assert.throws(
      () => loginUser(db, { email: 'user@example.com', password: 'wrong-password' }),
      (err) => err instanceof HttpError && err.status === 401
    );

    assert.throws(
      () => loginUser(db, { email: 'unknown@example.com', password: 'secret-password' }),
      (err) => err instanceof HttpError && err.status === 401
    );

    const loginRes = loginUser(db, {
      email: 'USER@example.com',
      password: 'secret-password',
    });
    assert.equal('password' in loginRes.user, false);
    assert.equal(loginRes.user.email, 'user@example.com');
    assert.equal(typeof loginRes.sessionId, 'string');

    // Simulate server restart by closing and reopening the SQLite database
    db.close();
    db = initDb(dbPath);

    const sessionUser = getSessionUser(db, `theme=light; sid=${loginRes.sessionId}; other=1`);
    assert.deepEqual(sessionUser, {
      userId: loginRes.user.user_id,
      email: 'user@example.com',
    });

    assert.equal(getSessionUser(db, undefined), null);
    assert.equal(getSessionUser(db, 'sid=nonexistent'), null);
  } finally {
    db.close();
    cleanup();
  }
});

test('logoutSession invalidates session and cookie helpers set HttpOnly SameSite=Lax flags', () => {
  const { dbPath, cleanup } = createTempDbPath();
  const db = initDb(dbPath);
  try {
    const reg = registerUser(db, { email: 'logout@example.com', password: 'password123' });
    const cookieHeader = `sid=${reg.sessionId}`;

    assert.deepEqual(getSessionUser(db, cookieHeader), {
      userId: reg.user.user_id,
      email: 'logout@example.com',
    });

    logoutSession(db, reg.sessionId);
    assert.equal(getSessionUser(db, cookieHeader), null);

    const setCookie = buildSessionCookie(reg.sessionId, 3600);
    assert.match(setCookie, new RegExp(`^sid=${reg.sessionId}`));
    assert.match(setCookie, /HttpOnly/);
    assert.match(setCookie, /Path=\//);
    assert.match(setCookie, /SameSite=Lax/);
    assert.match(setCookie, /Max-Age=3600/);

    const cleared = clearSessionCookie();
    assert.match(cleared, /^sid=/);
    assert.match(cleared, /HttpOnly/);
    assert.match(cleared, /Path=\//);
    assert.match(cleared, /SameSite=Lax/);
    assert.match(cleared, /Max-Age=0/);
  } finally {
    db.close();
    cleanup();
  }
});

test('updateProfile validates default_income and isolates profiles by userId', () => {
  const { dbPath, cleanup } = createTempDbPath();
  const db = initDb(dbPath);
  try {
    const user1 = registerUser(db, { email: 'u1@example.com', password: 'password123' });
    const user2 = registerUser(db, { email: 'u2@example.com', password: 'password123' });

    for (const invalidIncome of [-1, -500, 12.5, NaN, Infinity, '1000000', null]) {
      assert.throws(
        () =>
          updateProfile(db, user1.user.user_id, {
            username: 'Minh',
            phone: '0901234567',
            default_income: invalidIncome,
          }),
        (err) => err instanceof HttpError && err.status === 400
      );
    }

    const updated1 = updateProfile(db, user1.user.user_id, {
      username: '  Nguyen Minh  ',
      phone: ' 0901234567 ',
      default_income: 15000000,
    });
    assert.equal(updated1.username, 'Nguyen Minh');
    assert.equal(updated1.phone, '0901234567');
    assert.equal(updated1.default_income, 15000000);

    // User 2's profile remains completely isolated
    const profile2 = getProfile(db, user2.user.user_id);
    assert.equal(profile2.username, '');
    assert.equal(profile2.phone, '');
    assert.equal(profile2.default_income, 0);
  } finally {
    db.close();
    cleanup();
  }
});

test('expired sessions are rejected and deleted, and foreign keys are enforced', () => {
  const { dbPath, cleanup } = createTempDbPath();
  const db = initDb(dbPath);
  try {
    const reg = registerUser(db, { email: 'exp@example.com', password: 'password123' });
    db.prepare('UPDATE sessions SET expires_at = ? WHERE session_id = ?').run(
      '2020-01-01T00:00:00.000Z',
      reg.sessionId
    );

    assert.equal(getSessionUser(db, `sid=${reg.sessionId}`), null);
    const deletedRow = db
      .prepare('SELECT session_id FROM sessions WHERE session_id = ?')
      .get(reg.sessionId);
    assert.equal(deletedRow, undefined);

    // Foreign key constraint rejects orphaned piggy_entries row
    assert.throws(() => {
      db.prepare(
        "INSERT INTO piggy_entries (user_id, entry_type, amount, note, entry_date, created_at) VALUES (?, 'deposit', 1000, '', '2026-12-17', '2026-12-17T00:00:00')"
      ).run(999999);
    });
  } finally {
    db.close();
    cleanup();
  }
});
