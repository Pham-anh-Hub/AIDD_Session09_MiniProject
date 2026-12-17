import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { HttpError, initDb } from '../db.js';
import { registerUser } from '../auth.js';
import { addDays, formatLocalDate, formatLocalDateTime } from '../dates.js';
import { getPiggyStatus, depositPiggy, withdrawPiggy } from '../routes/piggy.js';
import { createAppServer } from '../index.js';

function createDbContext() {
  const dir = mkdtempSync(join(tmpdir(), 'expenses-piggy-http-'));
  const dbPath = join(dir, 'test.db');
  const db = initDb(dbPath);
  return {
    db,
    cleanup() {
      db.close();
      rmSync(dir, { recursive: true, force: true });
    },
  };
}

function seedPiggyEntry(db, userId, { entryType = 'deposit', amount = 10000, entryDate, note = '' }) {
  db.prepare(
    `INSERT INTO piggy_entries (user_id, entry_type, amount, note, entry_date, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(userId, entryType, amount, note, entryDate, `${entryDate}T09:00:00`);
}

function createCookieClient(baseUrl) {
  const cookies = new Map();

  function captureCookies(headers) {
    const setCookies = typeof headers.getSetCookie === 'function' ? headers.getSetCookie() : [];
    for (const raw of setCookies) {
      const firstPart = raw.split(';')[0];
      const eqIdx = firstPart.indexOf('=');
      if (eqIdx === -1) continue;
      const name = firstPart.slice(0, eqIdx).trim();
      const value = firstPart.slice(eqIdx + 1).trim();
      if (value === '' || raw.toLowerCase().includes('max-age=0')) {
        cookies.delete(name);
      } else {
        cookies.set(name, value);
      }
    }
  }

  function cookieHeader() {
    if (cookies.size === 0) return '';
    return Array.from(cookies.entries())
      .map(([k, v]) => `${k}=${v}`)
      .join('; ');
  }

  async function request(method, path, body, { rawBody, headers: extraHeaders = {} } = {}) {
    const headers = { ...extraHeaders };
    const cookie = cookieHeader();
    if (cookie) {
      headers.Cookie = cookie;
    }

    let payload;
    if (rawBody !== undefined) {
      payload = rawBody;
      headers['Content-Type'] = headers['Content-Type'] ?? 'application/json';
    } else if (body !== undefined) {
      payload = JSON.stringify(body);
      headers['Content-Type'] = 'application/json';
    }

    const res = await fetch(`${baseUrl}${path}`, {
      method,
      headers,
      body: payload,
    });
    captureCookies(res.headers);
    const contentType = res.headers.get('content-type') ?? '';
    const data = await res.json();
    return { status: res.status, contentType, data };
  }

  return { request, cookies };
}

test('piggy unit logic: deposit validation, streakDays, canBreak, and withdraw rules', () => {
  const { db, cleanup } = createDbContext();
  try {
    const userA = registerUser(db, { email: 'piggy-a@example.com', password: 'password123' }).user;
    const userB = registerUser(db, { email: 'piggy-b@example.com', password: 'password123' }).user;
    const today = '2026-12-25';

    // Initial state
    const initial = getPiggyStatus(db, userA.user_id, today);
    assert.deepEqual(initial, {
      balance: 0,
      streakDays: 0,
      requiredDays: 20,
      canBreak: false,
      depositedToday: false,
      entries: [],
    });

    // Reject deposits < 10000 or invalid amounts/notes
    for (const badAmount of [0, 5000, 9999, -10000, 10000.5, NaN, '10000', null]) {
      assert.throws(
        () => depositPiggy(db, userA.user_id, today, { amount: badAmount }),
        (err) => err instanceof HttpError && err.status === 400
      );
    }
    assert.throws(
      () => depositPiggy(db, userA.user_id, today, { amount: 10000, note: 'x'.repeat(201) }),
      (err) => err instanceof HttpError && err.status === 400
    );

    // Seed 19 consecutive days ending yesterday (2026-12-06 .. 2026-12-24)
    for (let i = 19; i >= 1; i -= 1) {
      seedPiggyEntry(db, userA.user_id, {
        amount: 10000,
        entryDate: addDays(today, -i),
        note: `Day -${i}`,
      });
    }
    // User B activity should never leak into User A
    seedPiggyEntry(db, userB.user_id, { amount: 50000, entryDate: today });

    const at19 = getPiggyStatus(db, userA.user_id, today);
    assert.equal(at19.balance, 190000);
    assert.equal(at19.streakDays, 19);
    assert.equal(at19.requiredDays, 20);
    assert.equal(at19.depositedToday, false);
    assert.equal(at19.canBreak, false);

    // Cannot withdraw at 19 days
    assert.throws(
      () => withdrawPiggy(db, userA.user_id, today, { amount: 10000 }),
      (err) => err instanceof HttpError && err.status === 400
    );

    // Deposit today -> reaches 20 days and unlocks canBreak
    const at20 = depositPiggy(db, userA.user_id, today, { amount: 15000, note: '  Đủ 20 ngày  ' });
    assert.equal(at20.balance, 205000);
    assert.equal(at20.streakDays, 20);
    assert.equal(at20.depositedToday, true);
    assert.equal(at20.canBreak, true);
    assert.equal(at20.entries[0].note, 'Đủ 20 ngày');

    // Next day before depositing today still keeps streakDays = 20 and canBreak = true
    const tomorrow = addDays(today, 1);
    const onTomorrow = getPiggyStatus(db, userA.user_id, tomorrow);
    assert.equal(onTomorrow.streakDays, 20);
    assert.equal(onTomorrow.depositedToday, false);
    assert.equal(onTomorrow.canBreak, true);

    // Skipping tomorrow breaks the streak on the day after
    const dayAfterTomorrow = addDays(today, 2);
    const broken = getPiggyStatus(db, userA.user_id, dayAfterTomorrow);
    assert.equal(broken.streakDays, 0);
    assert.equal(broken.canBreak, false);

    // On valid day (today), withdraw validation: > balance or <= 0 fails
    assert.throws(
      () => withdrawPiggy(db, userA.user_id, today, { amount: 205001 }),
      (err) => err instanceof HttpError && err.status === 400
    );
    assert.throws(
      () => withdrawPiggy(db, userA.user_id, today, { amount: 0 }),
      (err) => err instanceof HttpError && err.status === 400
    );

    // Full withdrawal sets balance=0 and canBreak=false
    const afterFull = withdrawPiggy(db, userA.user_id, today, {
      amount: 205000,
      note: 'Đập heo',
    });
    assert.equal(afterFull.balance, 0);
    assert.equal(afterFull.canBreak, false);
    assert.throws(
      () => withdrawPiggy(db, userA.user_id, today, { amount: 1000 }),
      (err) => err instanceof HttpError && err.status === 400
    );
  } finally {
    cleanup();
  }
});

test('HTTP server: auth guard, invalid JSON, piggy bank flow, and full transactions lifecycle', async () => {
  const { db, cleanup } = createDbContext();
  const server = createAppServer(db);

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;

  try {
    const anon = createCookieClient(baseUrl);

    // 1. Unauthenticated requests return 401 { error }
    for (const [method, path] of [
      ['GET', '/api/profile'],
      ['GET', '/api/transactions?date=2026-12-17'],
      ['POST', '/api/transactions'],
      ['GET', '/api/piggy'],
      ['POST', '/api/piggy/deposit'],
      ['POST', '/api/piggy/withdraw'],
    ]) {
      const res = await anon.request(method, path, method === 'POST' ? {} : undefined);
      assert.equal(res.status, 401, `${method} ${path} should return 401`);
      assert.match(res.contentType, /^application\/json;\s*charset=utf-8/i);
      assert.equal(typeof res.data.error, 'string');
      assert.ok(res.data.error.length > 0);
    }

    // Invalid JSON returns 400
    const badJsonRes = await anon.request('POST', '/api/auth/register', undefined, {
      rawBody: '{bad json',
    });
    assert.equal(badJsonRes.status, 400);
    assert.equal(typeof badJsonRes.data.error, 'string');

    // Unknown API route returns 404
    const notFoundRes = await anon.request('GET', '/api/does-not-exist');
    assert.equal(notFoundRes.status, 404);
    assert.equal(typeof notFoundRes.data.error, 'string');

    // 2. Register + cookie jar persists across requests
    const clientA = createCookieClient(baseUrl);
    const regRes = await clientA.request('POST', '/api/auth/register', {
      email: 'http-user-a@example.com',
      password: 'password123',
    });
    assert.ok(regRes.status === 200 || regRes.status === 201);
    assert.match(regRes.contentType, /^application\/json;\s*charset=utf-8/i);
    assert.ok(clientA.cookies.has('sid'));
    const userAId = regRes.data.user.user_id;

    // Profile GET + PUT
    const putProfile = await clientA.request('PUT', '/api/profile', {
      username: 'Minh Anh',
      phone: '0901234567',
      default_income: 15000000,
    });
    assert.equal(putProfile.status, 200);
    assert.equal(putProfile.data.username, 'Minh Anh');
    assert.equal(putProfile.data.default_income, 15000000);

    const getProfileRes = await clientA.request('GET', '/api/profile');
    assert.equal(getProfileRes.status, 200);
    assert.equal(getProfileRes.data.username, 'Minh Anh');

    // 3. Piggy deposit < 10000 -> 400; >= 10000 -> succeeds and sets depositedToday: true
    const smallDeposit = await clientA.request('POST', '/api/piggy/deposit', { amount: 5000 });
    assert.equal(smallDeposit.status, 400);
    assert.equal(typeof smallDeposit.data.error, 'string');

    const goodDeposit = await clientA.request('POST', '/api/piggy/deposit', {
      amount: 10000,
      note: 'Ngày đầu tiên',
    });
    assert.ok(goodDeposit.status === 200 || goodDeposit.status === 201);
    assert.equal(goodDeposit.data.depositedToday, true);
    assert.equal(goodDeposit.data.balance, 10000);
    assert.equal(goodDeposit.data.streakDays, 1);
    assert.equal(goodDeposit.data.canBreak, false);

    // Withdraw before 20-day streak -> 400
    const earlyWithdraw = await clientA.request('POST', '/api/piggy/withdraw', { amount: 5000 });
    assert.equal(earlyWithdraw.status, 400);
    assert.equal(typeof earlyWithdraw.data.error, 'string');

    // Seed 19 prior consecutive days ending yesterday relative to server's local today
    const today = formatLocalDate(new Date());
    for (let i = 19; i >= 1; i -= 1) {
      seedPiggyEntry(db, userAId, {
        amount: 10000,
        entryDate: addDays(today, -i),
        note: `Seed -${i}`,
      });
    }

    const readyPiggy = await clientA.request('GET', '/api/piggy');
    assert.equal(readyPiggy.status, 200);
    assert.equal(readyPiggy.data.streakDays, 20);
    assert.equal(readyPiggy.data.balance, 200000);
    assert.equal(readyPiggy.data.canBreak, true);

    // Withdraw > balance -> 400
    const overWithdraw = await clientA.request('POST', '/api/piggy/withdraw', { amount: 250000 });
    assert.equal(overWithdraw.status, 400);

    // Valid partial withdrawal
    const partialWithdraw = await clientA.request('POST', '/api/piggy/withdraw', {
      amount: 50000,
      note: 'Rút bớt',
    });
    assert.equal(partialWithdraw.status, 200);
    assert.equal(partialWithdraw.data.balance, 150000);
    assert.equal(partialWithdraw.data.canBreak, true);

    // Withdraw remaining balance -> balance 0 -> canBreak false -> next withdraw 400
    const finalWithdraw = await clientA.request('POST', '/api/piggy/withdraw', {
      amount: 150000,
    });
    assert.equal(finalWithdraw.status, 200);
    assert.equal(finalWithdraw.data.balance, 0);
    assert.equal(finalWithdraw.data.canBreak, false);

    const emptyWithdraw = await clientA.request('POST', '/api/piggy/withdraw', { amount: 1000 });
    assert.equal(emptyWithdraw.status, 400);

    // 4. End-to-end transactions + calendar + patch + histories + weekly streak
    const createTx = await clientA.request('POST', '/api/transactions', {
      tx_datetime: '2026-12-17T08:30:00',
      category: 'Ăn uống',
      amount: 45000,
      note: 'Bún chả',
      method: 'Tiền mặt',
    });
    assert.equal(createTx.status, 201);
    const txId = createTx.data.transaction_id;
    assert.equal(createTx.data.tx_date, '2026-12-17');

    const calendarRes = await clientA.request('GET', '/api/transactions/calendar?month=2026-12');
    assert.equal(calendarRes.status, 200);
    assert.equal(calendarRes.data.totalAmount, 45000);
    assert.deepEqual(calendarRes.data.days, [
      { date: '2026-12-17', totalAmount: 45000, count: 1 },
    ]);

    const dayRes = await clientA.request('GET', '/api/transactions?date=2026-12-17');
    assert.equal(dayRes.status, 200);
    assert.equal(dayRes.data.totalAmount, 45000);
    assert.equal(dayRes.data.items.length, 1);

    const patchRes = await clientA.request('PATCH', `/api/transactions/${txId}`, {
      amount: 60000,
      note: 'Bún chả thêm nem',
    });
    assert.equal(patchRes.status, 200);
    assert.equal(patchRes.data.amount, 60000);
    assert.equal(patchRes.data.note, 'Bún chả thêm nem');

    const histRes = await clientA.request('GET', '/api/histories?date=2026-12-17');
    assert.equal(histRes.status, 200);
    assert.equal(histRes.data.items.length, 1);
    assert.equal(histRes.data.items[0].old_data.amount, 45000);
    assert.equal(histRes.data.items[0].new_data.amount, 60000);

    const streakRes = await clientA.request('GET', '/api/streaks/weekly?date=2026-12-17');
    assert.equal(streakRes.status, 200);
    assert.equal(streakRes.data.weekStart, '2026-12-14');
    assert.equal(streakRes.data.weekEnd, '2026-12-20');
    assert.equal(streakRes.data.currentStreak, 1);
    assert.equal(streakRes.data.days.length, 7);
    assert.equal(streakRes.data.days[3].hasExpense, true);
    assert.equal(streakRes.data.days[3].totalAmount, 60000);

    // 5. Cross-user isolation & logout/login
    const clientB = createCookieClient(baseUrl);
    await clientB.request('POST', '/api/auth/register', {
      email: 'http-user-b@example.com',
      password: 'password123',
    });
    const crossPatch = await clientB.request('PATCH', `/api/transactions/${txId}`, {
      amount: 1000,
    });
    assert.equal(crossPatch.status, 404);

    const piggyB = await clientB.request('GET', '/api/piggy');
    assert.equal(piggyB.status, 200);
    assert.equal(piggyB.data.balance, 0);
    assert.equal(piggyB.data.streakDays, 0);

    const logoutRes = await clientA.request('POST', '/api/auth/logout');
    assert.equal(logoutRes.status, 200);
    assert.equal(clientA.cookies.has('sid'), false);

    const afterLogout = await clientA.request('GET', '/api/profile');
    assert.equal(afterLogout.status, 401);

    const loginRes = await clientA.request('POST', '/api/auth/login', {
      email: 'http-user-a@example.com',
      password: 'password123',
    });
    assert.equal(loginRes.status, 200);
    assert.ok(clientA.cookies.has('sid'));

    const afterLogin = await clientA.request('GET', '/api/profile');
    assert.equal(afterLogin.status, 200);
    assert.equal(afterLogin.data.username, 'Minh Anh');
  } finally {
    await new Promise((resolve) => server.close(resolve));
    cleanup();
  }
});
