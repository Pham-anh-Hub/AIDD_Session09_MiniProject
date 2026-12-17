const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const MONTH_RE = /^(\d{4})-(\d{2})$/;

function pad2(n) {
  return String(n).padStart(2, '0');
}

function parseLocalDate(dateStr) {
  if (typeof dateStr !== 'string') return null;
  const match = DATE_RE.exec(dateStr);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const d = new Date(year, month - 1, day);
  if (
    d.getFullYear() !== year ||
    d.getMonth() + 1 !== month ||
    d.getDate() !== day
  ) {
    return null;
  }
  return d;
}

/**
 * Format a Date instance into local YYYY-MM-DD without UTC shift.
 */
export function formatLocalDate(date = new Date()) {
  const year = date.getFullYear();
  const month = pad2(date.getMonth() + 1);
  const day = pad2(date.getDate());
  return `${year}-${month}-${day}`;
}

/**
 * Format a Date instance into local YYYY-MM-DDTHH:mm:ss without UTC shift.
 */
export function formatLocalDateTime(date = new Date()) {
  const hours = pad2(date.getHours());
  const minutes = pad2(date.getMinutes());
  const seconds = pad2(date.getSeconds());
  return `${formatLocalDate(date)}T${hours}:${minutes}:${seconds}`;
}

/**
 * Validate whether str is a real calendar date in YYYY-MM-DD format.
 */
export function isValidDateStr(str) {
  return parseLocalDate(str) !== null;
}

/**
 * Validate whether str is a valid month in YYYY-MM format.
 */
export function isValidMonthStr(str) {
  if (typeof str !== 'string') return false;
  const match = MONTH_RE.exec(str);
  if (!match) return false;
  const month = Number(match[2]);
  return month >= 1 && month <= 12;
}

/**
 * Return { start, end } YYYY-MM-DD strings covering the given YYYY-MM month.
 */
export function getMonthRange(monthStr) {
  if (!isValidMonthStr(monthStr)) {
    throw new Error(`Invalid month string: ${monthStr}`);
  }
  const [yearStr, monthPart] = monthStr.split('-');
  const year = Number(yearStr);
  const month = Number(monthPart);
  const lastDay = new Date(year, month, 0).getDate();
  return {
    start: `${yearStr}-${monthPart}-01`,
    end: `${yearStr}-${monthPart}-${pad2(lastDay)}`,
  };
}

/**
 * Return 7 YYYY-MM-DD strings (Monday to Sunday) for the week containing dateStr.
 */
export function getWeekDates(dateStr) {
  const d = parseLocalDate(dateStr);
  if (!d) {
    throw new Error(`Invalid date string: ${dateStr}`);
  }
  // Convert JS Sunday=0..Saturday=6 into Monday=0..Sunday=6 offset
  const dayOfWeek = (d.getDay() + 6) % 7;
  const monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() - dayOfWeek);
  const dates = [];
  for (let i = 0; i < 7; i += 1) {
    const current = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
    dates.push(formatLocalDate(current));
  }
  return dates;
}

/**
 * Add delta days (positive or negative) to a YYYY-MM-DD date string using local calendar arithmetic.
 */
export function addDays(dateStr, delta) {
  const d = parseLocalDate(dateStr);
  if (!d) {
    throw new Error(`Invalid date string: ${dateStr}`);
  }
  const next = new Date(d.getFullYear(), d.getMonth(), d.getDate() + delta);
  return formatLocalDate(next);
}
