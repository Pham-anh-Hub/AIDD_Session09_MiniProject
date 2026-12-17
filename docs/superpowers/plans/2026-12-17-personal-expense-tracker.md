# Personal Expense Tracker Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Vietnamese personal expense tracker web app with monthly calendar dots, daily expense reports with edit history, weekly spending streak, monthly Over-budget alerts, and a 20-day-streak Piggy Bank with coin-drop animation.

**Architecture:** React 19 + Vite frontend (`starter/expenses/src/`, port `5190`, `/api` proxy) backed by a pure Node HTTP + `node:sqlite` server (`starter/expenses/server/`, port `5191`) using `HttpOnly` cookie sessions persisted in SQLite. All app files live inside `starter/expenses/`. Main dashboard stays compact while each action (add/edit expense, edit history, Piggy Bank, profile) opens a dedicated modal workspace.

**Tech Stack:** React 19, Vite, Node.js `v24+` (`node:http`, `node:sqlite`, `node:crypto`, `node:test`), pure CSS with `:root` tokens.

**Spec:** `docs/superpowers/specs/2026-12-17-personal-expense-tracker-design.md` (and `AGENTS.md`)

## Global Constraints

- Frontend runs on `npm run dev` (port `5190`, proxy `/api` -> `http://localhost:5191`), calling relative `/api/...` paths only.
- Backend runs on `npm run server` (port `5191`) using Node HTTP + `node:sqlite` (`server/data.db`); no external ORM, router, or CSS framework packages.
- Vietnamese UI (`lang="vi"`), `Asia/Ho_Chi_Minh` local time (`DD/MM/YYYY` display, `YYYY-MM-DD` / `YYYY-MM-DDTHH:mm:ss` storage), VND integer formatting (`150.000 ₫`).
- Never use `new Date().toISOString().slice(0, 10)` for local dates; always format via `getFullYear()`, `getMonth() + 1`, `getDate()` with `padStart(2, '0')`.
- All buttons use `border-radius: 12px` with `:hover`, `:active`, `:focus-visible`, and `:disabled` states; `:root` CSS tokens from `AGENTS.md`.
- `PRAGMA foreign_keys = ON;`, `scryptSync` + random salt password hashing, parameterized SQLite queries (`?`), `user_id` isolation from server session, `server/data.db*` in `.gitignore`.

## Review Focus

- `00:00–06:59` GMT+7 local date boundary: `formatLocalDate()` must not shift backward by 1 day vs UTC.
- `default_income === 0`: monthly budget bar must not produce `NaN%` or false Over alerts.
- Cross-user isolation: User B attempting to `PATCH` or view `histories` for User A's transaction must receive `404` without mutating data.
- Atomic `histories` snapshot: failed `PATCH /api/transactions/:id` must not leave an orphan `histories` row.
- Piggy Bank rules: deposits `< 10000` return `400`; withdrawing when `streakDays < 20` or `amount > balance` or `balance === 0` returns `400`.

---

### Task 1: Project Scaffolding & Local Date Helpers

**Files:**
- Create: `starter/expenses/package.json`, `starter/expenses/vite.config.js`, `starter/expenses/index.html`, `starter/expenses/.gitignore`
- Create: `starter/expenses/server/dates.js`
- Test: `starter/expenses/server/test/dates.test.js`

**Interfaces:**
- Produces (`server/dates.js`):
  - `formatLocalDate(date: Date): string` (`YYYY-MM-DD`)
  - `formatLocalDateTime(date: Date): string` (`YYYY-MM-DDTHH:mm:ss`)
  - `isValidDateStr(str: string): boolean`
  - `isValidMonthStr(str: string): boolean`
  - `getMonthRange(monthStr: string): { start: string, end: string }`
  - `getWeekDates(dateStr: string): string[]` (7 `YYYY-MM-DD` strings from Monday to Sunday)
  - `addDays(dateStr: string, delta: number): string`

- [ ] **Step 1: Create `package.json`, `vite.config.js`, `index.html`, and `.gitignore`**

Install only `react`, `react-dom`, `vite`, and `@vitejs/plugin-react` (per `AGENTS.md` React 19 + Vite). Configure `package.json` with `"type": "module"` and scripts `"dev": "vite --port 5190"`, `"build": "vite build"`, `"server": "node server/index.js"`, `"test": "node --test server/test/*.test.js"`. Configure `vite.config.js` with `/api` proxy to `http://localhost:5191`. Add `node_modules/`, `dist/`, `server/data.db`, `server/data.db-wal`, `server/data.db-shm` to `.gitignore`.

- [ ] **Step 2: Write the failing test `server/test/dates.test.js`**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatLocalDate,
  isValidDateStr,
  isValidMonthStr,
  getMonthRange,
  getWeekDates,
  addDays,
} from '../dates.js';

test('formatLocalDate formats local date without UTC shift', () => {
  const d = new Date(2026, 11, 17, 0, 30, 0);
  assert.equal(formatLocalDate(d), '2026-12-17');
});

test('getWeekDates returns Mon-Sun containing given date', () => {
  assert.deepEqual(getWeekDates('2026-12-17'), [
    '2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17',
    '2026-12-18', '2026-12-19', '2026-12-20',
  ]);
});

test('getMonthRange handles Feb leap/non-leap and Dec', () => {
  assert.deepEqual(getMonthRange('2026-12'), { start: '2026-12-01', end: '2026-12-31' });
  assert.deepEqual(getMonthRange('2024-02'), { start: '2024-02-01', end: '2024-02-29' });
});

test('validators and addDays', () => {
  assert.equal(isValidDateStr('2026-02-29'), false);
  assert.equal(isValidDateStr('2026-12-17'), true);
  assert.equal(isValidMonthStr('2026-13'), false);
  assert.equal(addDays('2026-12-01', -1), '2026-11-30');
});
```

- [ ] **Step 3: Run test to verify it fails**

Run: `node --test starter/expenses/server/test/dates.test.js`
Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `../dates.js`.

- [ ] **Step 4: Implement `starter/expenses/server/dates.js`**

Implement all 7 exported functions using `Date(year, month - 1, day)` local arithmetic and `padStart(2, '0')`.

- [ ] **Step 5: Run test to verify it passes and install Vite/React dependencies**

Run: `cd starter/expenses; npm install; node --test server/test/dates.test.js`
Expected: PASS (4/4 tests).

- [ ] **Step 6: Commit**

```bash
git add starter/expenses/package.json starter/expenses/package-lock.json starter/expenses/vite.config.js starter/expenses/index.html starter/expenses/.gitignore starter/expenses/server/dates.js starter/expenses/server/test/dates.test.js
git commit -m "chore: scaffold React 19 + Vite project and local date helpers in starter/expenses"
```

---

### Task 2: SQLite Schema, Auth & `HttpOnly` Cookie Sessions

**Files:**
- Create: `starter/expenses/server/db.js`, `starter/expenses/server/auth.js`
- Test: `starter/expenses/server/test/db-auth.test.js`

**Interfaces:**
- Produces (`server/db.js`):
  - `initDb(dbPath?: string): DatabaseSync` (enables `PRAGMA foreign_keys = ON;`, creates `users`, `sessions`, `profile`, `transactions`, `histories`, `piggy_entries` idempotently)
  - `hashPassword(password: string): string` (`salt:hash` via `scryptSync`)
  - `verifyPassword(password: string, stored: string): boolean` (`timingSafeEqual`)
- Produces (`server/auth.js`):
  - `registerUser(db, { email, password })` -> `{ user, profile, sessionId }`
  - `loginUser(db, { email, password })` -> `{ user, sessionId }`
  - `logoutSession(db, sessionId)`
  - `getSessionUser(db, cookieHeader)` -> `{ userId, email } | null`
  - `buildSessionCookie(sessionId, maxAgeSeconds)` / `clearSessionCookie()` (`HttpOnly; Path=/; SameSite=Lax`)
  - `getProfile(db, userId)` / `updateProfile(db, userId, { username, phone, default_income })`

- [ ] **Step 1: Write the failing test `server/test/db-auth.test.js`**

Test:
1. `registerUser` hashes password (not plaintext), auto-creates `profile` with `default_income = 0`, returns `sessionId`, and rejects duplicate email (`409` error).
2. `loginUser` verifies `scryptSync` password and creates persistent session in `sessions` table; `getSessionUser` reads `Cookie: sid=...` even on a newly opened `initDb(samePath)` instance (simulating server restart).
3. `logoutSession` deletes session so `getSessionUser` returns `null`.
4. `updateProfile` validates `default_income` as integer `>= 0` and isolates by `userId`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test starter/expenses/server/test/db-auth.test.js`
Expected: FAIL (`ERR_MODULE_NOT_FOUND`).

- [ ] **Step 3: Implement `server/db.js` and `server/auth.js`**

Create the 6 tables (`users`, `sessions`, `profile`, `transactions`, `histories`, `piggy_entries`) in `initDb()` with `PRAGMA foreign_keys = ON;`. Implement `HttpError(status, message)` for unified Vietnamese errors.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test starter/expenses/server/test/db-auth.test.js`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add starter/expenses/server/db.js starter/expenses/server/auth.js starter/expenses/server/test/db-auth.test.js
git commit -m "feat: add SQLite schema, scrypt auth, and persistent cookie sessions"
```

---

### Task 3: Transactions, Calendar, Weekly Streak & `histories` Snapshot

**Files:**
- Create: `starter/expenses/server/routes/transactions.js`
- Test: `starter/expenses/server/test/transactions.test.js`

**Interfaces:**
- Consumes: `server/db.js` (`HttpError`), `server/dates.js` (`isValidDateStr`, `isValidMonthStr`, `getMonthRange`, `getWeekDates`)
- Produces (`server/routes/transactions.js`):
  - `getCalendarMonth(db, userId, monthStr)` -> `{ month, totalAmount, days: [{ date, totalAmount, count }] }`
  - `getTransactionsByDate(db, userId, dateStr)` -> `{ date, totalAmount, items }`
  - `getWeeklyStreak(db, userId, dateStr)` -> `{ weekStart, weekEnd, currentStreak, days: [{ date, hasExpense, totalAmount }] }`
  - `createTransaction(db, userId, payload)` -> created transaction
  - `updateTransaction(db, userId, transactionId, payload)` -> updated transaction (writes `histories` snapshot in same SQLite `BEGIN ... COMMIT` transaction)
  - `getHistoriesByDate(db, userId, dateStr)` -> `{ date, items }` (newest first)

- [ ] **Step 1: Write the failing test `server/test/transactions.test.js`**

Test:
1. `createTransaction` validates `amount > 0` integer, non-empty `category`/`method`, valid `YYYY-MM-DD`, trims `note`.
2. `getCalendarMonth` returns only days with expenses and accurate `totalAmount` for the month.
3. `getWeeklyStreak` returns 7 days Mon–Sun with `hasExpense` and `currentStreak`.
4. `updateTransaction` updates `transactions` AND writes `old_data`/`new_data` JSON snapshot to `histories` atomically; `getHistoriesByDate` returns newest first.
5. Cross-user isolation: User B calling `updateTransaction` on User A's `transactionId` throws `404` and writes zero `histories` rows.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test starter/expenses/server/test/transactions.test.js`
Expected: FAIL (`ERR_MODULE_NOT_FOUND`).

- [ ] **Step 3: Implement `server/routes/transactions.js`**

Use prepared statements (`?`) filtered by `user_id` on every query. Wrap `updateTransaction` in `BEGIN` / `COMMIT` / `ROLLBACK` so `UPDATE transactions` and `INSERT INTO histories` are atomic.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test starter/expenses/server/test/transactions.test.js`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add starter/expenses/server/routes/transactions.js starter/expenses/server/test/transactions.test.js
git commit -m "feat: add transactions, calendar, weekly streak, and atomic histories"
```

---

### Task 4: Piggy Bank (`piggy_entries`) & HTTP Server Router

**Files:**
- Create: `starter/expenses/server/routes/piggy.js`, `starter/expenses/server/index.js`
- Test: `starter/expenses/server/test/piggy-http.test.js`

**Interfaces:**
- Consumes: `server/db.js`, `server/auth.js`, `server/dates.js`, `server/routes/transactions.js`
- Produces (`server/routes/piggy.js`):
  - `getPiggyStatus(db, userId, todayStr)` -> `{ balance, streakDays, requiredDays: 20, canBreak, depositedToday, entries }`
  - `depositPiggy(db, userId, todayStr, { amount, note })` (`amount >= 10000`)
  - `withdrawPiggy(db, userId, todayStr, { amount, note })` (requires `canBreak === true` and `0 < amount <= balance`)
- Produces (`server/index.js`):
  - `createAppServer(db)` returning `http.Server` handling all `/api/*` endpoints from spec + `AGENTS.md`. Starts on port `5191` when run directly.

- [ ] **Step 1: Write the failing test `server/test/piggy-http.test.js`**

Test over real HTTP (`createAppServer` on port `0`):
1. Unauthenticated `/api/profile`, `/api/transactions`, `/api/piggy` return `401` `{ error }`.
2. Register + cookie jar persists across requests; `POST /api/piggy/deposit` with `amount: 5000` returns `400`; `amount: 10000` succeeds and sets `depositedToday: true`.
3. `streakDays` counts consecutive days ending today (or yesterday if not deposited today) where daily deposit sum `>= 10000`; `canBreak` is `false` for `< 20` days and `true` when `>= 20` consecutive days AND `balance > 0`.
4. `POST /api/piggy/withdraw` returns `400` when `streakDays < 20` or `amount > balance`, and succeeds when `streakDays >= 20`.
5. `POST /api/transactions` + `GET /api/transactions/calendar` + `PATCH /api/transactions/:id` + `GET /api/histories` work end-to-end over HTTP.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test starter/expenses/server/test/piggy-http.test.js`
Expected: FAIL (`ERR_MODULE_NOT_FOUND`).

- [ ] **Step 3: Implement `server/routes/piggy.js` and `server/index.js`**

Implement streak calculation by summing `deposit` amounts per `entry_date` in SQL, then walking backward from `todayStr` (or `addDays(todayStr, -1)` if `todayStr` has `< 10000` so an active streak isn't prematurely zeroed before the user deposits today) while daily sum `>= 10000`.

- [ ] **Step 4: Run all backend tests**

Run: `cd starter/expenses; npm test`
Expected: PASS (all test files pass).

- [ ] **Step 5: Commit**

```bash
git add starter/expenses/server/routes/piggy.js starter/expenses/server/index.js starter/expenses/server/test/piggy-http.test.js
git commit -m "feat: add Piggy Bank 20-day streak API and Node HTTP server"
```

---

### Task 5: Frontend Foundation, CSS Tokens, API Client & Auth Screen

**Files:**
- Create: `starter/expenses/src/index.css`, `starter/expenses/src/utils/format.js`, `starter/expenses/src/api/client.js`, `starter/expenses/src/components/AuthScreen.jsx`, `starter/expenses/src/main.jsx`

**Interfaces:**
- Produces (`src/utils/format.js`): `formatVnd(amount)`, `formatDateVi(isoDate)`, `todayLocalIso()`, `monthLocalIso()`, `shiftMonth(monthStr, delta)`
- Produces (`src/api/client.js`): `apiFetch(path, options)` (`credentials: 'include'`, throws `Error` with server's Vietnamese `error` message)
- Produces (`src/components/AuthScreen.jsx`): `<AuthScreen onSuccess={(user) => ...} />`

- [ ] **Step 1: Create `src/index.css` with `:root` tokens and button/layout/animation styles**

Include all 12 `:root` color tokens from `AGENTS.md`, `border-radius: 12px` on all `button` elements with `:hover`, `:active`, `:focus-visible`, `:disabled` states, 2-column top layout (responsive stack on `< 840px`), modal overlay/card styles, and `@keyframes coinDrop` / `@keyframes piggyBounce` for the Piggy Bank.

- [ ] **Step 2: Create `src/utils/format.js`, `src/api/client.js`, `src/components/AuthScreen.jsx`, and `src/main.jsx`**

Ensure `todayLocalIso()` uses `getFullYear()`, `getMonth() + 1`, `getDate()` with `padStart(2, '0')`. `AuthScreen` supports switching between Đăng nhập and Đăng ký.

- [ ] **Step 3: Verify Vite build compiles cleanly**

Run: `cd starter/expenses; npm run build`
Expected: `dist/` built with 0 errors.

- [ ] **Step 4: Commit**

```bash
git add starter/expenses/src/index.css starter/expenses/src/utils/format.js starter/expenses/src/api/client.js starter/expenses/src/components/AuthScreen.jsx starter/expenses/src/main.jsx
git commit -m "feat: add frontend CSS tokens, local formatters, API client, and auth screen"
```

---

### Task 6: Main Dashboard Components

**Files:**
- Create: `starter/expenses/src/components/BudgetHeader.jsx`, `starter/expenses/src/components/MonthlyCalendar.jsx`, `starter/expenses/src/components/DailyReport.jsx`, `starter/expenses/src/components/WeeklyStreak.jsx`, `starter/expenses/src/components/PiggyCard.jsx`

**Interfaces:**
- `BudgetHeader({ profile, monthlyTotal, onAddExpense, onOpenPiggy, onOpenProfile, onLogout })`: handles `default_income === 0` safely (no `NaN%`), shows yellow warning at `>= 80%`, red **Over** badge at `>= 100%`.
- `MonthlyCalendar({ month, selectedDate, activeDaysMap, onMonthChange, onSelectDate })`: renders month grid with 1 dot on days present in `activeDaysMap`.
- `DailyReport({ date, totalAmount, items, onEditItem, onOpenHistories, onAddExpense })`: renders `DD/MM/YYYY`, list of expenses with small edit icon per row, and "Lịch sử sửa" button.
- `WeeklyStreak({ weekData })`: renders 7 days (Thứ 2 -> Chủ nhật) with flame SVG lit in `--streak-orange`/`--streak-amber`/`--streak-gold` when `hasExpense` is true, dim otherwise.
- `PiggyCard({ piggy, onOpenPiggy })`: compact summary card showing balance, `streakDays/20` progress, and button to open dedicated Piggy Bank space.

- [ ] **Step 1: Implement all 5 dashboard components**

Keep components focused and under ~120 lines each.

- [ ] **Step 2: Verify build passes**

Run: `cd starter/expenses; npm run build`
Expected: PASS with 0 errors.

- [ ] **Step 3: Commit**

```bash
git add starter/expenses/src/components/BudgetHeader.jsx starter/expenses/src/components/MonthlyCalendar.jsx starter/expenses/src/components/DailyReport.jsx starter/expenses/src/components/WeeklyStreak.jsx starter/expenses/src/components/PiggyCard.jsx
git commit -m "feat: add main dashboard components (budget, calendar, daily report, streak, piggy card)"
```

---

### Task 7: Dedicated Action Modals, App Wiring & End-to-End Verification

**Files:**
- Create: `starter/expenses/src/components/modals/ExpenseModal.jsx`, `starter/expenses/src/components/modals/HistoryModal.jsx`, `starter/expenses/src/components/modals/PiggyModal.jsx`, `starter/expenses/src/components/modals/ProfileModal.jsx`, `starter/expenses/src/App.jsx`

**Interfaces:**
- `ExpenseModal({ isOpen, initialItem, defaultDate, onClose, onSaved })`: add (`POST /api/transactions`) or edit (`PATCH /api/transactions/:id`) with `category`, `amount`, `method` (`Tiền mặt` / `Chuyển khoản`), `note`, `tx_datetime`.
- `HistoryModal({ isOpen, date, onClose })`: fetches `GET /api/histories?date=...` and displays before/after snapshots.
- `PiggyModal({ isOpen, piggy, onClose, onUpdated })`: SVG cute piggy bank with **hammer button positioned above the piggy bank** (`disabled` when `!piggy.canBreak`), coin-drop animation on deposit, quick-amount buttons (`10.000 ₫`, `20.000 ₫`, `50.000 ₫`, `100.000 ₫`) + custom input `>= 10.000 ₫`, and deposit/withdraw history list.
- `ProfileModal({ isOpen, profile, onClose, onSaved })`: edits `username`, `phone`, `default_income`.
- `App.jsx`: coordinates session check (`GET /api/profile`), dashboard state, and modal workspaces.

- [ ] **Step 1: Implement the 4 modal components and `src/App.jsx`**

- [ ] **Step 2: Run full backend test suite and production build**

Run: `cd starter/expenses; npm test; if ($?) { npm run build }`
Expected: All backend tests PASS and `vite build` succeeds.

- [ ] **Step 3: Verify live servers & Vite `/api` proxy**

Start `npm run server` (port `5191`) and `npm run dev` (port `5190`), verify `GET http://localhost:5190/api/profile` returns `401` through Vite proxy, and test registering, adding/editing an expense (calendar dot + daily report + weekly streak + `histories`), and depositing `10.000 ₫` into Piggy Bank.

- [ ] **Step 4: Commit**

```bash
git add starter/expenses/src/components/modals/ starter/expenses/src/App.jsx
git commit -m "feat: add dedicated action modals and wire full expense & piggy bank app"
```
