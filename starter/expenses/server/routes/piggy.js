import { HttpError } from '../db.js';
import {
  addDays,
  formatLocalDate,
  formatLocalDateTime,
  isValidDateStr,
} from '../dates.js';

const MIN_DEPOSIT_AMOUNT = 10000;
const REQUIRED_STREAK_DAYS = 20;
const MAX_NOTE_LENGTH = 200;

const ENTRY_COLUMNS =
  'entry_id, user_id, entry_type, amount, note, entry_date, created_at';

function assertValidUserId(userId) {
  if (!Number.isInteger(userId) || userId <= 0) {
    throw new HttpError(400, 'Người dùng không hợp lệ');
  }
}

function assertValidToday(todayStr) {
  if (!isValidDateStr(todayStr)) {
    throw new HttpError(400, 'Ngày không hợp lệ (YYYY-MM-DD)');
  }
}

function assertPlainObject(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new HttpError(400, 'Dữ liệu không hợp lệ');
  }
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

function validateDepositAmount(amount) {
  if (
    typeof amount !== 'number' ||
    !Number.isSafeInteger(amount) ||
    amount < MIN_DEPOSIT_AMOUNT
  ) {
    throw new HttpError(400, 'Số tiền gửi heo đất tối thiểu 10.000 ₫');
  }
  return amount;
}

function validateWithdrawAmount(amount, balance) {
  if (
    typeof amount !== 'number' ||
    !Number.isSafeInteger(amount) ||
    amount <= 0
  ) {
    throw new HttpError(400, 'Số tiền rút phải là số nguyên dương');
  }
  if (amount > balance) {
    throw new HttpError(400, 'Số tiền rút vượt quá số dư heo đất');
  }
  return amount;
}

/**
 * Compute Piggy Bank balance, consecutive daily deposit streak (>= 10,000 VND/day),
 * break eligibility (streakDays >= 20 && balance > 0), and entry history for userId.
 */
export function getPiggyStatus(db, userId, todayStr = formatLocalDate(new Date())) {
  assertValidUserId(userId);
  assertValidToday(todayStr);

  const balanceRow = db
    .prepare(
      `SELECT COALESCE(
         SUM(CASE WHEN entry_type = 'deposit' THEN amount ELSE -amount END),
         0
       ) AS balance
       FROM piggy_entries
       WHERE user_id = ?`
    )
    .get(userId);

  const balance = Number(balanceRow?.balance ?? 0);

  const qualifyingRows = db
    .prepare(
      `SELECT entry_date
       FROM piggy_entries
       WHERE user_id = ? AND entry_type = 'deposit' AND entry_date <= ?
       GROUP BY entry_date
       HAVING SUM(amount) >= ?`
    )
    .all(userId, todayStr, MIN_DEPOSIT_AMOUNT);

  const qualifiedDates = new Set(qualifyingRows.map((row) => row.entry_date));
  const depositedToday = qualifiedDates.has(todayStr);

  let cursor = depositedToday ? todayStr : addDays(todayStr, -1);
  let streakDays = 0;
  while (qualifiedDates.has(cursor)) {
    streakDays += 1;
    cursor = addDays(cursor, -1);
  }

  const canBreak = streakDays >= REQUIRED_STREAK_DAYS && balance > 0;

  const entries = db
    .prepare(
      `SELECT ${ENTRY_COLUMNS}
       FROM piggy_entries
       WHERE user_id = ?
       ORDER BY entry_date DESC, created_at DESC, entry_id DESC`
    )
    .all(userId);

  return {
    balance,
    streakDays,
    requiredDays: REQUIRED_STREAK_DAYS,
    canBreak,
    depositedToday,
    entries,
  };
}

/**
 * Record a Piggy Bank deposit (>= 10,000 VND) on todayStr and return updated status.
 */
export function depositPiggy(
  db,
  userId,
  todayStr = formatLocalDate(new Date()),
  payload = {}
) {
  assertValidUserId(userId);
  assertValidToday(todayStr);
  assertPlainObject(payload);

  const amount = validateDepositAmount(payload.amount);
  const note = validateNote(payload.note);
  const createdAt = formatLocalDateTime();

  db.prepare(
    `INSERT INTO piggy_entries
       (user_id, entry_type, amount, note, entry_date, created_at)
     VALUES (?, 'deposit', ?, ?, ?, ?)`
  ).run(userId, amount, note, todayStr, createdAt);

  return getPiggyStatus(db, userId, todayStr);
}

/**
 * Withdraw from the Piggy Bank once the user has reached >= 20 consecutive deposit days
 * and has a positive balance, returning the updated status.
 */
export function withdrawPiggy(
  db,
  userId,
  todayStr = formatLocalDate(new Date()),
  payload = {}
) {
  assertValidUserId(userId);
  assertValidToday(todayStr);
  assertPlainObject(payload);

  const note = validateNote(payload.note);

  let inTx = false;
  db.exec('BEGIN IMMEDIATE');
  inTx = true;
  try {
    const status = getPiggyStatus(db, userId, todayStr);

    if (status.streakDays < REQUIRED_STREAK_DAYS) {
      throw new HttpError(
        400,
        `Cần chuỗi gửi tiết kiệm đủ ${REQUIRED_STREAK_DAYS} ngày liên tiếp mới có thể đập heo`
      );
    }
    if (status.balance <= 0) {
      throw new HttpError(400, 'Số dư heo đất hiện bằng 0, không thể rút');
    }

    const amount = validateWithdrawAmount(payload.amount, status.balance);
    const createdAt = formatLocalDateTime();

    db.prepare(
      `INSERT INTO piggy_entries
         (user_id, entry_type, amount, note, entry_date, created_at)
       VALUES (?, 'withdraw', ?, ?, ?, ?)`
    ).run(userId, amount, note, todayStr, createdAt);

    const updatedStatus = getPiggyStatus(db, userId, todayStr);
    db.exec('COMMIT');
    inTx = false;
    return updatedStatus;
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
