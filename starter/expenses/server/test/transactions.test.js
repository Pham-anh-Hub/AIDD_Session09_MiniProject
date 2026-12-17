import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { HttpError, initDb } from '../db.js';
import { registerUser } from '../auth.js';
import {
  getCalendarMonth,
  getTransactionsByDate,
  getWeeklyStreak,
  createTransaction,
  updateTransaction,
  getHistoriesByDate,
} from '../routes/transactions.js';

function createTestContext() {
  const dir = mkdtempSync(join(tmpdir(), 'expenses-tx-test-'));
  const dbPath = join(dir, 'test.db');
  const db = initDb(dbPath);
  const userA = registerUser(db, {
    email: 'usera@example.com',
    password: 'password123',
  }).user;
  const userB = registerUser(db, {
    email: 'userb@example.com',
    password: 'password123',
  }).user;

  return {
    db,
    userA,
    userB,
    cleanup() {
      db.close();
      rmSync(dir, { recursive: true, force: true });
    },
  };
}

test('createTransaction validates amount, category, method, tx_datetime, and trims note', () => {
  const { db, userA, cleanup } = createTestContext();
  try {
    // Invalid amounts: 0, -5, 12.5, NaN, string
    for (const badAmount of [0, -5, 12.5, NaN, Infinity, '10000', null]) {
      assert.throws(
        () =>
          createTransaction(db, userA.user_id, {
            tx_datetime: '2026-12-04T08:30:00',
            category: 'Ăn uống',
            amount: badAmount,
            note: 'Bún bò',
            method: 'Tiền mặt',
          }),
        (err) => err instanceof HttpError && err.status === 400
      );
    }

    // Empty / whitespace category or method
    for (const badField of ['', '   ', null, 123]) {
      assert.throws(
        () =>
          createTransaction(db, userA.user_id, {
            tx_datetime: '2026-12-04',
            category: badField,
            amount: 50000,
            note: 'Cà phê',
            method: 'Chuyển khoản',
          }),
        (err) => err instanceof HttpError && err.status === 400
      );

      assert.throws(
        () =>
          createTransaction(db, userA.user_id, {
            tx_datetime: '2026-12-04',
            category: 'Ăn uống',
            amount: 50000,
            note: 'Cà phê',
            method: badField,
          }),
        (err) => err instanceof HttpError && err.status === 400
      );
    }

    // Invalid tx_datetime / impossible calendar date
    for (const badDate of ['', '2026-13-01', '2026-02-30', '04/12/2026', '2026-12-04T25:00:00', null]) {
      assert.throws(
        () =>
          createTransaction(db, userA.user_id, {
            tx_datetime: badDate,
            category: 'Ăn uống',
            amount: 50000,
            note: 'Cà phê',
            method: 'Tiền mặt',
          }),
        (err) => err instanceof HttpError && err.status === 400
      );
    }

    // Note exceeding 300 chars
    assert.throws(
      () =>
        createTransaction(db, userA.user_id, {
          tx_datetime: '2026-12-04',
          category: 'Ăn uống',
          amount: 50000,
          note: 'a'.repeat(301),
          method: 'Tiền mặt',
        }),
      (err) => err instanceof HttpError && err.status === 400
    );

    // Valid creation with whitespace around fields
    const created = createTransaction(db, userA.user_id, {
      tx_datetime: '2026-12-04T12:15',
      category: '  Ăn uống  ',
      amount: 65000,
      note: '  Cơm trưa văn phòng  ',
      method: '  Ví điện tử  ',
    });

    assert.equal(typeof created.transaction_id, 'number');
    assert.equal(created.user_id, userA.user_id);
    assert.equal(created.tx_datetime, '2026-12-04T12:15');
    assert.equal(created.tx_date, '2026-12-04');
    assert.equal(created.category, 'Ăn uống');
    assert.equal(created.amount, 65000);
    assert.equal(created.note, 'Cơm trưa văn phòng');
    assert.equal(created.method, 'Ví điện tử');
    assert.equal(typeof created.created_at, 'string');
    assert.equal(typeof created.updated_at, 'string');
  } finally {
    cleanup();
  }
});

test('getCalendarMonth and getTransactionsByDate return accurate day dots, totals, and user isolation', () => {
  const { db, userA, userB, cleanup } = createTestContext();
  try {
    createTransaction(db, userA.user_id, {
      tx_datetime: '2026-12-04T08:00:00',
      category: 'Ăn sáng',
      amount: 35000,
      note: 'Phở',
      method: 'Tiền mặt',
    });
    createTransaction(db, userA.user_id, {
      tx_datetime: '2026-12-04T19:00:00',
      category: 'Ăn tối',
      amount: 115000,
      note: 'Lẩu',
      method: 'Chuyển khoản',
    });
    createTransaction(db, userA.user_id, {
      tx_datetime: '2026-12-12',
      category: 'Di chuyển',
      amount: 50000,
      note: 'Xăng xe',
      method: 'Tiền mặt',
    });
    // Different month should not appear in 2026-12
    createTransaction(db, userA.user_id, {
      tx_datetime: '2026-11-30',
      category: 'Khác',
      amount: 999000,
      note: 'Tháng 11',
      method: 'Thẻ',
    });
    // Different user in same month should not leak into userA calendar
    createTransaction(db, userB.user_id, {
      tx_datetime: '2026-12-05',
      category: 'Mua sắm',
      amount: 500000,
      note: 'Áo khoác',
      method: 'Thẻ',
    });

    const calendar = getCalendarMonth(db, userA.user_id, '2026-12');
    assert.deepEqual(calendar, {
      month: '2026-12',
      totalAmount: 200000,
      days: [
        { date: '2026-12-04', totalAmount: 150000, count: 2 },
        { date: '2026-12-12', totalAmount: 50000, count: 1 },
      ],
    });

    const dayDetails = getTransactionsByDate(db, userA.user_id, '2026-12-04');
    assert.equal(dayDetails.date, '2026-12-04');
    assert.equal(dayDetails.totalAmount, 150000);
    assert.equal(dayDetails.items.length, 2);
    assert.equal(dayDetails.items[0].note, 'Phở');
    assert.equal(dayDetails.items[1].note, 'Lẩu');

    assert.throws(
      () => getCalendarMonth(db, userA.user_id, '2026-13'),
      (err) => err instanceof HttpError && err.status === 400
    );
    assert.throws(
      () => getTransactionsByDate(db, userA.user_id, '2026-02-29'),
      (err) => err instanceof HttpError && err.status === 400
    );
  } finally {
    cleanup();
  }
});

test('getWeeklyStreak returns Mon-Sun 7 days and computes currentStreak with and without today expense', () => {
  const { db, userA, userB, cleanup } = createTestContext();
  try {
    // Week of 2026-12-14 (Mon) to 2026-12-20 (Sun)
    // Add Sunday 2026-12-13 (previous week), Mon 14, Tue 15, Wed 16
    for (const [date, amount] of [
      ['2026-12-13', 20000],
      ['2026-12-14', 40000],
      ['2026-12-15', 60000],
      ['2026-12-16', 30000],
    ]) {
      createTransaction(db, userA.user_id, {
        tx_datetime: date,
        category: 'Ăn uống',
        amount,
        note: '',
        method: 'Tiền mặt',
      });
    }
    // User B on Thu 2026-12-17 must not affect User A
    createTransaction(db, userB.user_id, {
      tx_datetime: '2026-12-17',
      category: 'Mua sắm',
      amount: 100000,
      note: '',
      method: 'Thẻ',
    });

    // Case 1: dateStr ('2026-12-16') has an expense -> consecutive streak Sun 13..Wed 16 = 4
    const streakOnWed = getWeeklyStreak(db, userA.user_id, '2026-12-16');
    assert.equal(streakOnWed.weekStart, '2026-12-14');
    assert.equal(streakOnWed.weekEnd, '2026-12-20');
    assert.equal(streakOnWed.currentStreak, 4);
    assert.deepEqual(streakOnWed.days, [
      { date: '2026-12-14', hasExpense: true, totalAmount: 40000 },
      { date: '2026-12-15', hasExpense: true, totalAmount: 60000 },
      { date: '2026-12-16', hasExpense: true, totalAmount: 30000 },
      { date: '2026-12-17', hasExpense: false, totalAmount: 0 },
      { date: '2026-12-18', hasExpense: false, totalAmount: 0 },
      { date: '2026-12-19', hasExpense: false, totalAmount: 0 },
      { date: '2026-12-20', hasExpense: false, totalAmount: 0 },
    ]);

    // Case 2: dateStr ('2026-12-17') has no expense yet, yesterday ('2026-12-16') has expense -> keeps 4
    const streakOnThu = getWeeklyStreak(db, userA.user_id, '2026-12-17');
    assert.equal(streakOnThu.currentStreak, 4);

    // Case 3: dateStr ('2026-12-18') and yesterday ('2026-12-17') both have no expense -> streak resets to 0
    const streakOnFri = getWeeklyStreak(db, userA.user_id, '2026-12-18');
    assert.equal(streakOnFri.currentStreak, 0);
  } finally {
    cleanup();
  }
});

test('updateTransaction updates row and writes histories snapshot atomically, newest first', () => {
  const { db, userA, cleanup } = createTestContext();
  try {
    const created = createTransaction(db, userA.user_id, {
      tx_datetime: '2026-12-10T09:00:00',
      category: 'Ăn uống',
      amount: 45000,
      note: 'Bánh mì',
      method: 'Tiền mặt',
    });

    const firstEdit = updateTransaction(db, userA.user_id, created.transaction_id, {
      amount: 55000,
      note: '  Bánh mì đặc biệt  ',
    });

    assert.equal(firstEdit.amount, 55000);
    assert.equal(firstEdit.note, 'Bánh mì đặc biệt');
    assert.equal(firstEdit.category, 'Ăn uống');
    assert.equal(firstEdit.method, 'Tiền mặt');
    assert.equal(firstEdit.tx_date, '2026-12-10');

    const secondEdit = updateTransaction(db, userA.user_id, created.transaction_id, {
      category: 'Giải trí',
      method: 'Chuyển khoản',
      tx_datetime: '2026-12-11T10:30:00',
    });

    assert.equal(secondEdit.category, 'Giải trí');
    assert.equal(secondEdit.method, 'Chuyển khoản');
    assert.equal(secondEdit.tx_datetime, '2026-12-11T10:30:00');
    assert.equal(secondEdit.tx_date, '2026-12-11');

    // First edit targeted 2026-12-10
    const histDec10 = getHistoriesByDate(db, userA.user_id, '2026-12-10');
    assert.equal(histDec10.date, '2026-12-10');
    assert.equal(histDec10.items.length, 1);
    assert.equal(histDec10.items[0].old_data.amount, 45000);
    assert.equal(histDec10.items[0].old_data.note, 'Bánh mì');
    assert.equal(histDec10.items[0].new_data.amount, 55000);
    assert.equal(histDec10.items[0].new_data.note, 'Bánh mì đặc biệt');

    // Second edit targeted 2026-12-11; make another edit on 2026-12-11 to check newest-first ordering
    updateTransaction(db, userA.user_id, created.transaction_id, {
      amount: 75000,
    });

    const histDec11 = getHistoriesByDate(db, userA.user_id, '2026-12-11');
    assert.equal(histDec11.items.length, 2);
    assert.equal(histDec11.items[0].new_data.amount, 75000);
    assert.equal(histDec11.items[0].old_data.amount, 55000);
    assert.equal(histDec11.items[1].old_data.category, 'Ăn uống');
    assert.equal(histDec11.items[1].new_data.category, 'Giải trí');
  } finally {
    cleanup();
  }
});

test('cross-user isolation: User B updating User A transaction throws 404 and writes zero histories', () => {
  const { db, userA, userB, cleanup } = createTestContext();
  try {
    const txA = createTransaction(db, userA.user_id, {
      tx_datetime: '2026-12-15T14:00:00',
      category: 'Mua sắm',
      amount: 250000,
      note: 'Sách',
      method: 'Chuyển khoản',
    });

    assert.throws(
      () =>
        updateTransaction(db, userB.user_id, txA.transaction_id, {
          amount: 1000,
        }),
      (err) => err instanceof HttpError && err.status === 404
    );

    const row = db
      .prepare('SELECT amount FROM transactions WHERE transaction_id = ?')
      .get(txA.transaction_id);
    assert.equal(row.amount, 250000);

    const histA = getHistoriesByDate(db, userA.user_id, '2026-12-15');
    const histB = getHistoriesByDate(db, userB.user_id, '2026-12-15');
    assert.equal(histA.items.length, 0);
    assert.equal(histB.items.length, 0);
  } finally {
    cleanup();
  }
});
