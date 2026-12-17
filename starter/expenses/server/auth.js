import { randomBytes } from 'node:crypto';
import { formatLocalDateTime } from './dates.js';
import { HttpError, hashPassword, verifyPassword } from './db.js';

const SESSION_COOKIE_NAME = 'sid';
const DEFAULT_SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeEmail(email) {
  if (typeof email !== 'string') {
    throw new HttpError(400, 'Email không hợp lệ');
  }
  const normalized = email.trim().toLowerCase();
  if (!EMAIL_RE.test(normalized) || normalized.length > 254) {
    throw new HttpError(400, 'Email không hợp lệ');
  }
  return normalized;
}

function assertValidUserId(userId) {
  if (!Number.isInteger(userId) || userId <= 0) {
    throw new HttpError(400, 'Người dùng không hợp lệ');
  }
}

function createSession(db, userId, maxAgeSeconds = DEFAULT_SESSION_MAX_AGE_SECONDS) {
  const sessionId = randomBytes(32).toString('hex');
  const createdAt = formatLocalDateTime();
  const expiresAt = new Date(Date.now() + maxAgeSeconds * 1000).toISOString();
  db.prepare(
    'INSERT INTO sessions (session_id, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)'
  ).run(sessionId, userId, expiresAt, createdAt);
  return sessionId;
}

/**
 * Extract the session ID from a Cookie header string.
 */
export function parseSessionId(cookieHeader) {
  if (typeof cookieHeader !== 'string' || cookieHeader.trim() === '') {
    return null;
  }
  const pairs = cookieHeader.split(';');
  for (const pair of pairs) {
    const eqIndex = pair.indexOf('=');
    if (eqIndex === -1) continue;
    const name = pair.slice(0, eqIndex).trim();
    if (name !== SESSION_COOKIE_NAME) continue;
    const rawValue = pair.slice(eqIndex + 1).trim();
    if (!rawValue) return null;
    try {
      return decodeURIComponent(rawValue);
    } catch {
      return null;
    }
  }
  return null;
}

/**
 * Register a new user, auto-create their default profile, and open a persistent session.
 */
export function registerUser(db, { email, password } = {}) {
  const normalizedEmail = normalizeEmail(email);
  if (typeof password !== 'string' || password.length < 6) {
    throw new HttpError(400, 'Mật khẩu phải có ít nhất 6 ký tự');
  }

  const passwordHash = hashPassword(password);
  const createdAt = formatLocalDateTime();

  let inTx = false;
  db.exec('BEGIN IMMEDIATE');
  inTx = true;
  try {
    const existing = db
      .prepare('SELECT user_id FROM users WHERE email = ?')
      .get(normalizedEmail);
    if (existing) {
      throw new HttpError(409, 'Email đã được sử dụng');
    }

    const userRes = db
      .prepare('INSERT INTO users (email, password, created_at) VALUES (?, ?, ?)')
      .run(normalizedEmail, passwordHash, createdAt);
    const userId = Number(userRes.lastInsertRowid);

    const profileRes = db
      .prepare(
        'INSERT INTO profile (user_id, username, phone, default_income) VALUES (?, ?, ?, ?)'
      )
      .run(userId, '', '', 0);
    const profileId = Number(profileRes.lastInsertRowid);

    const sessionId = createSession(db, userId);
    db.exec('COMMIT');
    inTx = false;

    return {
      user: {
        user_id: userId,
        email: normalizedEmail,
        created_at: createdAt,
      },
      profile: {
        profile_id: profileId,
        user_id: userId,
        username: '',
        phone: '',
        default_income: 0,
      },
      sessionId,
    };
  } catch (err) {
    if (inTx) {
      try {
        db.exec('ROLLBACK');
      } catch {
        // Ignore rollback failure so original error is preserved
      }
    }
    if (err instanceof HttpError) {
      throw err;
    }
    if (typeof err?.message === 'string' && err.message.includes('UNIQUE constraint failed')) {
      throw new HttpError(409, 'Email đã được sử dụng');
    }
    throw err;
  }
}

/**
 * Authenticate an existing user by email/password and create a persistent session.
 */
export function loginUser(db, { email, password } = {}) {
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  if (!normalizedEmail || typeof password !== 'string' || password.length === 0) {
    throw new HttpError(400, 'Vui lòng nhập đầy đủ email và mật khẩu');
  }

  const row = db
    .prepare('SELECT user_id, email, password, created_at FROM users WHERE email = ?')
    .get(normalizedEmail);

  if (!row || !verifyPassword(password, row.password)) {
    throw new HttpError(401, 'Email hoặc mật khẩu không đúng');
  }

  const sessionId = createSession(db, row.user_id);
  return {
    user: {
      user_id: row.user_id,
      email: row.email,
      created_at: row.created_at,
    },
    sessionId,
  };
}

/**
 * Delete a session by sessionId.
 */
export function logoutSession(db, sessionId) {
  if (typeof sessionId !== 'string' || sessionId.length === 0) {
    return;
  }
  db.prepare('DELETE FROM sessions WHERE session_id = ?').run(sessionId);
}

/**
 * Resolve the authenticated user { userId, email } from a request Cookie header.
 */
export function getSessionUser(db, cookieHeader) {
  const sessionId = parseSessionId(cookieHeader);
  if (!sessionId) {
    return null;
  }

  const row = db
    .prepare(
      `SELECT s.session_id, s.expires_at, u.user_id, u.email
       FROM sessions s
       JOIN users u ON u.user_id = s.user_id
       WHERE s.session_id = ?`
    )
    .get(sessionId);

  if (!row) {
    return null;
  }

  const expiresMs = Date.parse(row.expires_at);
  if (!Number.isFinite(expiresMs) || expiresMs <= Date.now()) {
    db.prepare('DELETE FROM sessions WHERE session_id = ?').run(row.session_id);
    return null;
  }

  return {
    userId: row.user_id,
    email: row.email,
  };
}

/**
 * Build a Set-Cookie header value for an HttpOnly session cookie.
 */
export function buildSessionCookie(
  sessionId,
  maxAgeSeconds = DEFAULT_SESSION_MAX_AGE_SECONDS
) {
  const maxAge =
    Number.isInteger(maxAgeSeconds) && maxAgeSeconds >= 0
      ? maxAgeSeconds
      : DEFAULT_SESSION_MAX_AGE_SECONDS;
  return `${SESSION_COOKIE_NAME}=${encodeURIComponent(sessionId)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${maxAge}`;
}

/**
 * Build a Set-Cookie header value that clears the session cookie immediately.
 */
export function clearSessionCookie() {
  return `${SESSION_COOKIE_NAME}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0`;
}

/**
 * Fetch the profile owned by userId.
 */
export function getProfile(db, userId) {
  assertValidUserId(userId);
  const row = db
    .prepare(
      'SELECT profile_id, user_id, username, phone, default_income FROM profile WHERE user_id = ?'
    )
    .get(userId);

  if (!row) {
    throw new HttpError(404, 'Không tìm thấy hồ sơ người dùng');
  }
  return row;
}

/**
 * Update username, phone, and default_income for the profile owned by userId.
 */
export function updateProfile(db, userId, payload = {}) {
  const existing = getProfile(db, userId);

  let nextUsername = existing.username;
  if (payload.username !== undefined) {
    if (typeof payload.username !== 'string') {
      throw new HttpError(400, 'Tên người dùng không hợp lệ');
    }
    nextUsername = payload.username.trim();
    if (nextUsername.length > 100) {
      throw new HttpError(400, 'Tên người dùng tối đa 100 ký tự');
    }
  }

  let nextPhone = existing.phone;
  if (payload.phone !== undefined) {
    if (typeof payload.phone !== 'string') {
      throw new HttpError(400, 'Số điện thoại không hợp lệ');
    }
    nextPhone = payload.phone.trim();
    if (nextPhone.length > 20) {
      throw new HttpError(400, 'Số điện thoại tối đa 20 ký tự');
    }
  }

  let nextIncome = existing.default_income;
  if (payload.default_income !== undefined) {
    if (
      typeof payload.default_income !== 'number' ||
      !Number.isFinite(payload.default_income) ||
      !Number.isInteger(payload.default_income) ||
      payload.default_income < 0
    ) {
      throw new HttpError(400, 'Thu nhập mặc định phải là số nguyên không âm');
    }
    nextIncome = payload.default_income;
  }

  db.prepare(
    'UPDATE profile SET username = ?, phone = ?, default_income = ? WHERE user_id = ?'
  ).run(nextUsername, nextPhone, nextIncome, userId);

  return getProfile(db, userId);
}
