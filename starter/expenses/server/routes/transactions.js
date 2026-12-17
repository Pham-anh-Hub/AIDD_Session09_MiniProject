import { HttpError } from '../db.js';
import {
  addDays,
  formatLocalDateTime,
  getMonthRange,
  getWeekDates,
  isValidDateStr,
  isValidMonthStr,
} from '../dates.js';

const TX_DATETIME_RE = /^(\d{4}-\d{2}-\d{2})(?:T([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?)?$/;
const MAX_TEXT_LENGTH = 100;
const MAX_NOTE_LENGTH = 300;

const TRANSACTION_COLUMNS =
  'transaction_id, user_id, tx_datetime, tx_date, category, amount, note, method, created_at, updated_at';

function assertValidUserId(userId) {
  if (!Number.isInteger(userId) || userId <= 0) {
    throw new HttpError(400, 'Người dùng không hợp lệ');
  }
}

function assertValidTransactionId(transactionId) {
  if (!Number.isInteger(transactionId) || transactionId <= 0) {
    throw new HttpError(400, 'Mã giao dịch không hợp lệ');
  }
}

function assertPlainObject(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new HttpError(400, 'Dữ liệu không hợp lệ');
  }
}

function validateAmount(amount) {
  if (
    typeof amount !== 'number' ||
    !Number.isFinite(amount) ||
    !Number.isInteger(amount) ||
    amount <= 0
  ) {
    throw new HttpError(400, 'Số tiền phải là số nguyên dương');
  }
  return amount;
}

function validateTxDateTime(txDatetime) {
  if (typeof txDatetime !== 'string') {
    throw new HttpError(400, 'Ngày giờ giao dịch không hợp lệ');
  }
  const trimmed = txDatetime.trim();
  const match = TX_DATETIME_RE.exec(trimmed);
  if (!match || !isValidDateStr(match[1])) {
    throw new HttpError(400, 'Ngày giờ giao dịch không hợp lệ');
  }
  return {
    txDatetime: trimmed,
    txDate: match[1],
  };
}

function validateRequiredText(value, fieldLabel) {
  if (typeof value !== 'string') {
    throw new HttpError(400, `${fieldLabel} không hợp lệ`);
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    throw new HttpError(400, `${fieldLabel} không được để trống`);
  }
  if (trimmed.length > MAX_TEXT_LENGTH) {
    throw new HttpError(400, `${fieldLabel} tối đa ${MAX_TEXT_LENGTH} ký tự`);
  }
  return trimmed;
}

function validateNote(note) {
  if (note === undefined) {
    return '';
  }
  if (typeof note !== 'string') {
    throw new HttpError(400, 'Ghi chú không hợp lệ');
  }
  const trimmed = note.trim();
  if (trimmed.length > MAX_NOTE_LENGTH) {
    throw new HttpError(400, `Ghi chú tối đa ${MAX_NOTE_LENGTH} ký tự`);
  }
  return trimmed;
}

function buildSnapshot(row) {
  return {
    tx_datetime: row.tx_datetime,
    tx_date: row.tx_date,
    category: row.category,
    amount: row.amount,
    note: row.note,
    method: row.method,
  };
}

/**
 * Return calendar expense summaries (dot days and monthly total) for YYYY-MM.
 */
export function getCalendarMonth(db, userId, monthStr) {
  assertValidUserId(userId);
  if (!isValidMonthStr(monthStr)) {
    throw new HttpError(400, 'Tháng không hợp lệ (YYYY-MM)');
  }

  const { start, end } = getMonthRange(monthStr);
  const rows = db
    .prepare(
      `SELECT tx_date AS date, SUM(amount) AS total_amount, COUNT(*) AS count
       FROM transactions
       WHERE user_id = ? AND tx_date >= ? AND tx_date <= ?
       GROUP BY tx_date
       ORDER BY tx_date ASC`
    )
    .all(userId, start, end);

  const days = rows.map((row) => ({
    date: row.date,
    totalAmount: Number(row.total_amount),
    count: Number(row.count),
  }));
  const totalAmount = days.reduce((sum, day) => sum + day.totalAmount, 0);

  return {
    month: monthStr,
    totalAmount,
    days,
  };
}

/**
 * Return all transactions and daily total for a specific YYYY-MM-DD date.
 */
export function getTransactionsByDate(db, userId, dateStr) {
  assertValidUserId(userId);
  if (!isValidDateStr(dateStr)) {
    throw new HttpError(400, 'Ngày không hợp lệ (YYYY-MM-DD)');
  }

  const items = db
    .prepare(
      `SELECT ${TRANSACTION_COLUMNS}
       FROM transactions
       WHERE user_id = ? AND tx_date = ?
       ORDER BY tx_datetime ASC, transaction_id ASC`
    )
    .all(userId, dateStr);

  const totalAmount = items.reduce((sum, item) => sum + item.amount, 0);

  return {
    date: dateStr,
    totalAmount,
    items,
  };
}

/**
 * Return Monday-to-Sunday expense status for the week containing dateStr and currentStreak.
 */
export function getWeeklyStreak(db, userId, dateStr) {
  assertValidUserId(userId);
  if (!isValidDateStr(dateStr)) {
    throw new HttpError(400, 'Ngày không hợp lệ (YYYY-MM-DD)');
  }

  const weekDates = getWeekDates(dateStr);
  const weekStart = weekDates[0];
  const weekEnd = weekDates[6];

  const weekRows = db
    .prepare(
      `SELECT tx_date, SUM(amount) AS total_amount
       FROM transactions
       WHERE user_id = ? AND tx_date >= ? AND tx_date <= ?
       GROUP BY tx_date`
    )
    .all(userId, weekStart, weekEnd);

  const weekTotals = new Map(
    weekRows.map((row) => [row.tx_date, Number(row.total_amount)])
  );

  const days = weekDates.map((date) => {
    const totalAmount = weekTotals.get(date) ?? 0;
    return {
      date,
      hasExpense: totalAmount > 0,
      totalAmount,
    };
  });

  const distinctRows = db
    .prepare(
      `SELECT DISTINCT tx_date
       FROM transactions
       WHERE user_id = ? AND tx_date <= ?
       ORDER BY tx_date DESC`
    )
    .all(userId, dateStr);

  const expenseDates = new Set(distinctRows.map((row) => row.tx_date));
  let cursor = expenseDates.has(dateStr) ? dateStr : addDays(dateStr, -1);
  let currentStreak = 0;
  while (expenseDates.has(cursor)) {
    currentStreak += 1;
    cursor = addDays(cursor, -1);
  }

  return {
    weekStart,
    weekEnd,
    currentStreak,
    days,
  };
}

/**
 * Create a new expense transaction owned by userId.
 */
export function createTransaction(db, userId, payload = {}) {
  assertValidUserId(userId);
  assertPlainObject(payload);

  const { txDatetime, txDate } = validateTxDateTime(payload.tx_datetime);
  const category = validateRequiredText(payload.category, 'Loại chi tiêu');
  const amount = validateAmount(payload.amount);
  const note = validateNote(payload.note);
  const method = validateRequiredText(payload.method, 'Phương thức thanh toán');
  const now = formatLocalDateTime();

  const result = db
    .prepare(
      `INSERT INTO transactions
         (user_id, tx_datetime, tx_date, category, amount, note, method, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(userId, txDatetime, txDate, category, amount, note, method, now, now);

  const transactionId = Number(result.lastInsertRowid);
  return db
    .prepare(`SELECT ${TRANSACTION_COLUMNS} FROM transactions WHERE transaction_id = ?`)
    .get(transactionId);
}

/**
 * Partially or fully update an owned transaction and record an atomic histories snapshot.
 */
export function updateTransaction(db, userId, transactionId, payload = {}) {
  assertValidUserId(userId);
  assertValidTransactionId(transactionId);
  assertPlainObject(payload);

  const parsedDateTime =
    payload.tx_datetime !== undefined ? validateTxDateTime(payload.tx_datetime) : null;
  const parsedCategory =
    payload.category !== undefined
      ? validateRequiredText(payload.category, 'Loại chi tiêu')
      : null;
  const parsedAmount =
    payload.amount !== undefined ? validateAmount(payload.amount) : null;
  const parsedNote =
    payload.note !== undefined ? validateNote(payload.note) : null;
  const parsedMethod =
    payload.method !== undefined
      ? validateRequiredText(payload.method, 'Phương thức thanh toán')
      : null;

  let inTx = false;
  db.exec('BEGIN IMMEDIATE');
  inTx = true;
  try {
    const existing = db
      .prepare(
        `SELECT ${TRANSACTION_COLUMNS}
         FROM transactions
         WHERE transaction_id = ? AND user_id = ?`
      )
      .get(transactionId, userId);

    if (!existing) {
      throw new HttpError(404, 'Không tìm thấy giao dịch');
    }

    const nextTxDateTime = parsedDateTime ? parsedDateTime.txDatetime : existing.tx_datetime;
    const nextTxDate = parsedDateTime ? parsedDateTime.txDate : existing.tx_date;
    const nextCategory = parsedCategory !== null ? parsedCategory : existing.category;
    const nextAmount = parsedAmount !== null ? parsedAmount : existing.amount;
    const nextNote = parsedNote !== null ? parsedNote : existing.note;
    const nextMethod = parsedMethod !== null ? parsedMethod : existing.method;
    const now = formatLocalDateTime();

    const oldData = buildSnapshot(existing);
    const newData = {
      tx_datetime: nextTxDateTime,
      tx_date: nextTxDate,
      category: nextCategory,
      amount: nextAmount,
      note: nextNote,
      method: nextMethod,
    };

    db.prepare(
      `UPDATE transactions
       SET tx_datetime = ?, tx_date = ?, category = ?, amount = ?, note = ?, method = ?, updated_at = ?
       WHERE transaction_id = ? AND user_id = ?`
    ).run(
      nextTxDateTime,
      nextTxDate,
      nextCategory,
      nextAmount,
      nextNote,
      nextMethod,
      now,
      transactionId,
      userId
    );

    db.prepare(
      `INSERT INTO histories
         (transaction_id, user_id, target_date, old_data, new_data, edited_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(
      transactionId,
      userId,
      nextTxDate,
      JSON.stringify(oldData),
      JSON.stringify(newData),
      now
    );

    const updated = db
      .prepare(
        `SELECT ${TRANSACTION_COLUMNS}
         FROM transactions
         WHERE transaction_id = ? AND user_id = ?`
      )
      .get(transactionId, userId);

    db.exec('COMMIT');
    inTx = false;
    return updated;
  } catch (err) {
    if (inTx) {
      try {
        db.exec('ROLLBACK');
      } catch {
        // Preserve original error if rollback fails
      }
    }
    throw err;
  }
}

/**
 * Return edit histories for a specific YYYY-MM-DD target date, newest first.
 */
export function getHistoriesByDate(db, userId, dateStr) {
  assertValidUserId(userId);
  if (!isValidDateStr(dateStr)) {
    throw new HttpError(400, 'Ngày không hợp lệ (YYYY-MM-DD)');
  }

  const rows = db
    .prepare(
      `SELECT history_id, transaction_id, user_id, target_date, old_data, new_data, edited_at
       FROM histories
       WHERE user_id = ? AND target_date = ?
       ORDER BY edited_at DESC, history_id DESC`
    )
    .all(userId, dateStr);

  const items = rows.map((row) => ({
    history_id: row.history_id,
    transaction_id: row.transaction_id,
    user_id: row.user_id,
    target_date: row.target_date,
    old_data: JSON.parse(row.old_data),
    new_data: JSON.parse(row.new_data),
    edited_at: row.edited_at,
  }));

  return {
    date: dateStr,
    items,
  };
}
