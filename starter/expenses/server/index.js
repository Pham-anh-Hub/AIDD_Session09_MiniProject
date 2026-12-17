import { createServer } from 'node:http';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { HttpError, initDb } from './db.js';
import {
  buildSessionCookie,
  clearSessionCookie,
  getProfile,
  getSessionUser,
  loginUser,
  logoutSession,
  parseSessionId,
  registerUser,
  updateProfile,
} from './auth.js';
import { formatLocalDate } from './dates.js';
import {
  createTransaction,
  getCalendarMonth,
  getHistoriesByDate,
  getTransactionsByDate,
  getWeeklyStreak,
  updateTransaction,
} from './routes/transactions.js';
import { depositPiggy, getPiggyStatus, withdrawPiggy } from './routes/piggy.js';

const MAX_BODY_BYTES = 1024 * 1024;
const JSON_CONTENT_TYPE = 'application/json; charset=utf-8';
const TX_PATCH_PATH_RE = /^\/api\/transactions\/([^/]+)$/;

function sendJson(res, status, data, extraHeaders = {}) {
  const payload = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': JSON_CONTENT_TYPE,
    ...extraHeaders,
  });
  res.end(payload);
}

function sendError(res, err) {
  if (err instanceof HttpError) {
    sendJson(res, err.status, { error: err.message });
    return;
  }
  sendJson(res, 500, { error: 'Lỗi máy chủ nội bộ' });
}

function readJsonBody(req) {
  return new Promise((resolvePromise, rejectPromise) => {
    const chunks = [];
    let totalBytes = 0;
    let settled = false;

    req.on('data', (chunk) => {
      if (settled) return;
      totalBytes += chunk.length;
      if (totalBytes > MAX_BODY_BYTES) {
        settled = true;
        req.destroy();
        rejectPromise(new HttpError(400, 'Dữ liệu gửi lên quá lớn'));
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (settled) return;
      settled = true;
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (raw === '') {
        resolvePromise({});
        return;
      }
      let parsed;
      try {
        parsed = JSON.parse(raw);
      } catch {
        rejectPromise(new HttpError(400, 'Dữ liệu JSON không hợp lệ'));
        return;
      }
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        rejectPromise(new HttpError(400, 'Dữ liệu JSON phải là đối tượng'));
        return;
      }
      resolvePromise(parsed);
    });

    req.on('error', () => {
      if (settled) return;
      settled = true;
      rejectPromise(new HttpError(400, 'Không thể đọc dữ liệu yêu cầu'));
    });
  });
}

function requireAuth(req, db) {
  const user = getSessionUser(db, req.headers.cookie);
  if (!user) {
    throw new HttpError(401, 'Bạn chưa đăng nhập');
  }
  return user;
}

/**
 * Create the Node HTTP server handling all /api/* routes against db.
 */
export function createAppServer(db) {
  return createServer(async (req, res) => {
    try {
      const method = (req.method || 'GET').toUpperCase();
      const url = new URL(req.url || '/', 'http://localhost');
      const { pathname, searchParams } = url;

      if (method === 'POST' && pathname === '/api/auth/register') {
        const body = await readJsonBody(req);
        const { user, profile, sessionId } = registerUser(db, body);
        sendJson(
          res,
          201,
          { user, profile },
          { 'Set-Cookie': buildSessionCookie(sessionId) }
        );
        return;
      }

      if (method === 'POST' && pathname === '/api/auth/login') {
        const body = await readJsonBody(req);
        const { user, sessionId } = loginUser(db, body);
        const profile = getProfile(db, user.user_id);
        sendJson(
          res,
          200,
          { user, profile },
          { 'Set-Cookie': buildSessionCookie(sessionId) }
        );
        return;
      }

      if (method === 'POST' && pathname === '/api/auth/logout') {
        const sessionId = parseSessionId(req.headers.cookie);
        logoutSession(db, sessionId);
        sendJson(
          res,
          200,
          { ok: true },
          { 'Set-Cookie': clearSessionCookie() }
        );
        return;
      }

      if (method === 'GET' && pathname === '/api/profile') {
        const user = requireAuth(req, db);
        const profile = getProfile(db, user.userId);
        sendJson(res, 200, { ...profile, email: user.email });
        return;
      }

      if (method === 'PUT' && pathname === '/api/profile') {
        const user = requireAuth(req, db);
        const body = await readJsonBody(req);
        const updated = updateProfile(db, user.userId, body);
        sendJson(res, 200, { ...updated, email: user.email });
        return;
      }

      if (method === 'GET' && pathname === '/api/transactions/calendar') {
        const user = requireAuth(req, db);
        const month = searchParams.get('month');
        sendJson(res, 200, getCalendarMonth(db, user.userId, month));
        return;
      }

      if (method === 'GET' && pathname === '/api/transactions') {
        const user = requireAuth(req, db);
        const date = searchParams.get('date');
        sendJson(res, 200, getTransactionsByDate(db, user.userId, date));
        return;
      }

      if (method === 'POST' && pathname === '/api/transactions') {
        const user = requireAuth(req, db);
        const body = await readJsonBody(req);
        const created = createTransaction(db, user.userId, body);
        sendJson(res, 201, created);
        return;
      }

      if (method === 'PATCH') {
        const patchMatch = TX_PATCH_PATH_RE.exec(pathname);
        if (patchMatch) {
          const user = requireAuth(req, db);
          const rawId = patchMatch[1];
          if (!/^\d+$/.test(rawId)) {
            throw new HttpError(400, 'Mã giao dịch không hợp lệ');
          }
          const transactionId = Number(rawId);
          const body = await readJsonBody(req);
          const updated = updateTransaction(db, user.userId, transactionId, body);
          sendJson(res, 200, updated);
          return;
        }
      }

      if (method === 'GET' && pathname === '/api/streaks/weekly') {
        const user = requireAuth(req, db);
        const date = searchParams.has('date')
          ? searchParams.get('date')
          : formatLocalDate();
        sendJson(res, 200, getWeeklyStreak(db, user.userId, date));
        return;
      }

      if (method === 'GET' && pathname === '/api/histories') {
        const user = requireAuth(req, db);
        const date = searchParams.get('date');
        sendJson(res, 200, getHistoriesByDate(db, user.userId, date));
        return;
      }

      if (method === 'GET' && pathname === '/api/piggy') {
        const user = requireAuth(req, db);
        sendJson(res, 200, getPiggyStatus(db, user.userId, formatLocalDate()));
        return;
      }

      if (method === 'POST' && pathname === '/api/piggy/deposit') {
        const user = requireAuth(req, db);
        const body = await readJsonBody(req);
        sendJson(
          res,
          201,
          depositPiggy(db, user.userId, formatLocalDate(), body)
        );
        return;
      }

      if (method === 'POST' && pathname === '/api/piggy/withdraw') {
        const user = requireAuth(req, db);
        const body = await readJsonBody(req);
        sendJson(
          res,
          200,
          withdrawPiggy(db, user.userId, formatLocalDate(), body)
        );
        return;
      }

      sendJson(res, 404, { error: 'Không tìm thấy đường dẫn API' });
    } catch (err) {
      sendError(res, err);
    }
  });
}

const CURRENT_FILE = fileURLToPath(import.meta.url);
const entryArg = process.argv[1] ? resolve(process.argv[1]) : '';
const isMain =
  entryArg.length > 0 &&
  (process.platform === 'win32'
    ? entryArg.toLowerCase() === CURRENT_FILE.toLowerCase()
    : entryArg === CURRENT_FILE);

if (isMain) {
  const port = Number(process.env.PORT) || 5191;
  const db = initDb();
  const server = createAppServer(db);
  server.listen(port, () => {
    console.log(`Expenses API server listening on http://localhost:${port}`);
  });
}
