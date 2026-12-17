function pad2(value) {
  return String(value).padStart(2, '0');
}

/**
 * Format an integer VND amount using Vietnamese thousand separators (e.g. 150.000 ₫).
 */
export function formatVnd(amount) {
  const numeric = Number(amount);
  const safe = Number.isFinite(numeric) ? Math.round(numeric) : 0;
  return `${safe.toLocaleString('vi-VN')} ₫`;
}

/**
 * Convert YYYY-MM-DD (or YYYY-MM-DDTHH:mm:ss) into DD/MM/YYYY for Vietnamese display.
 */
export function formatDateVi(isoDate) {
  if (typeof isoDate !== 'string') return '';
  const datePart = isoDate.slice(0, 10);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(datePart);
  if (!match) return isoDate;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

/**
 * Extract HH:mm from an ISO datetime string (YYYY-MM-DDTHH:mm:ss or YYYY-MM-DD HH:mm:ss).
 */
export function formatTimeVi(isoDatetime) {
  if (typeof isoDatetime !== 'string') return '';
  const match = /[T ](\d{2}):(\d{2})/.exec(isoDatetime);
  if (match) {
    return `${match[1]}:${match[2]}`;
  }
  return '';
}

/**
 * Return today's local date as YYYY-MM-DD without UTC conversion.
 */
export function todayLocalIso() {
  const now = new Date();
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
}

/**
 * Return the current local month as YYYY-MM without UTC conversion.
 */
export function monthLocalIso() {
  const now = new Date();
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}`;
}

/**
 * Shift a YYYY-MM month string by delta months (e.g. -1 or +1) in local calendar time.
 */
export function shiftMonth(monthStr, delta) {
  const match = /^(\d{4})-(\d{2})$/.exec(monthStr || '');
  if (!match) {
    return monthLocalIso();
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const target = new Date(year, month - 1 + Number(delta || 0), 1);
  return `${target.getFullYear()}-${pad2(target.getMonth() + 1)}`;
}
