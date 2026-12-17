const pad2 = (value) => String(value).padStart(2, '0');

/**
 * Parse a YYYY-MM-DD string into a local Date, or return null if invalid.
 */
function parseLocalDate(dateStr) {
  if (typeof dateStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return null;
  }
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  if (year < 100) {
    date.setFullYear(year);
  }
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

/**
 * Format a Date instance as YYYY-MM-DD in local time.
 */
export function formatLocalDate(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    throw new Error('Invalid Date instance');
  }
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

/**
 * Format a Date instance as YYYY-MM-DDTHH:mm:ss in local time.
 */
export function formatLocalDateTime(date) {
  return `${formatLocalDate(date)}T${pad2(date.getHours())}:${pad2(date.getMinutes())}:${pad2(date.getSeconds())}`;
}

/**
 * Validate whether a string is a real calendar date in YYYY-MM-DD format.
 */
export function isValidDateStr(str) {
  return parseLocalDate(str) !== null;
}

/**
 * Validate whether a string is a calendar month in YYYY-MM format.
 */
export function isValidMonthStr(str) {
  if (typeof str !== 'string' || !/^\d{4}-\d{2}$/.test(str)) {
    return false;
  }
  const [, month] = str.split('-').map(Number);
  return month >= 1 && month <= 12;
}

/**
 * Return the inclusive { start, end } YYYY-MM-DD bounds for a YYYY-MM month.
 */
export function getMonthRange(monthStr) {
  if (!isValidMonthStr(monthStr)) {
    throw new Error(`Invalid month string: ${monthStr}`);
  }
  const [year, month] = monthStr.split('-').map(Number);
  const lastDay = new Date(year, month, 0).getDate();
  return {
    start: `${monthStr}-01`,
    end: `${monthStr}-${pad2(lastDay)}`,
  };
}

/**
 * Shift a YYYY-MM-DD date string by delta days in local time.
 */
export function addDays(dateStr, delta) {
  const date = parseLocalDate(dateStr);
  if (!date) {
    throw new Error(`Invalid date string: ${dateStr}`);
  }
  if (!Number.isInteger(delta)) {
    throw new Error(`Invalid day delta: ${delta}`);
  }
  const shifted = new Date(date.getFullYear(), date.getMonth(), date.getDate() + delta);
  return formatLocalDate(shifted);
}

/**
 * Return the 7 YYYY-MM-DD dates (Monday to Sunday) for the week containing dateStr.
 */
export function getWeekDates(dateStr) {
  const date = parseLocalDate(dateStr);
  if (!date) {
    throw new Error(`Invalid date string: ${dateStr}`);
  }
  const dayOfWeek = date.getDay();
  const offsetToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const mondayStr = addDays(dateStr, offsetToMonday);
  return Array.from({ length: 7 }, (_, idx) => addDays(mondayStr, idx));
}
