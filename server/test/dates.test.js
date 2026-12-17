import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatLocalDate,
  formatLocalDateTime,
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

test('formatLocalDateTime formats local datetime without UTC shift', () => {
  const d = new Date(2026, 0, 5, 6, 7, 9);
  assert.equal(formatLocalDateTime(d), '2026-01-05T06:07:09');
});

test('getWeekDates returns Mon-Sun containing given date', () => {
  assert.deepEqual(getWeekDates('2026-12-17'), [
    '2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17',
    '2026-12-18', '2026-12-19', '2026-12-20',
  ]);
  // Sunday boundary
  assert.deepEqual(getWeekDates('2026-12-20'), [
    '2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17',
    '2026-12-18', '2026-12-19', '2026-12-20',
  ]);
  // Monday boundary
  assert.deepEqual(getWeekDates('2026-12-14'), [
    '2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17',
    '2026-12-18', '2026-12-19', '2026-12-20',
  ]);
});

test('getMonthRange handles Feb leap/non-leap and Dec', () => {
  assert.deepEqual(getMonthRange('2026-12'), { start: '2026-12-01', end: '2026-12-31' });
  assert.deepEqual(getMonthRange('2024-02'), { start: '2024-02-01', end: '2024-02-29' });
  assert.deepEqual(getMonthRange('2026-02'), { start: '2026-02-01', end: '2026-02-28' });
});

test('validators and addDays', () => {
  assert.equal(isValidDateStr('2026-02-29'), false);
  assert.equal(isValidDateStr('2024-02-29'), true);
  assert.equal(isValidDateStr('2026-12-17'), true);
  assert.equal(isValidDateStr('2026-4-5'), false);
  assert.equal(isValidDateStr(null), false);
  assert.equal(isValidMonthStr('2026-13'), false);
  assert.equal(isValidMonthStr('2026-00'), false);
  assert.equal(isValidMonthStr('2026-12'), true);
  assert.equal(addDays('2026-12-01', -1), '2026-11-30');
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
});
