import { monthLocalIso, shiftMonth, todayLocalIso } from '../utils/format.js';

const WEEKDAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

function pad2(value) {
  return String(value).padStart(2, '0');
}

function parseMonth(monthStr) {
  const match = /^(\d{4})-(\d{2})$/.exec(monthStr || '');
  if (!match) {
    const fallback = monthLocalIso();
    const [y, m] = fallback.split('-').map(Number);
    return { year: y, monthNum: m, monthKey: fallback };
  }
  return {
    year: Number(match[1]),
    monthNum: Number(match[2]),
    monthKey: monthStr,
  };
}

export default function MonthlyCalendar({
  month,
  selectedDate,
  activeDaysMap = {},
  onMonthChange,
  onSelectDate,
}) {
  const { year, monthNum, monthKey } = parseMonth(month);
  const todayStr = todayLocalIso();

  const firstWeekday = new Date(year, monthNum - 1, 1).getDay();
  const leadingEmpty = (firstWeekday + 6) % 7;
  const daysInMonth = new Date(year, monthNum, 0).getDate();

  const cells = [];
  for (let i = 0; i < leadingEmpty; i += 1) {
    cells.push({ type: 'empty', key: `empty-${i}` });
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    const dateStr = `${year}-${pad2(monthNum)}-${pad2(day)}`;
    cells.push({ type: 'day', day, dateStr, key: dateStr });
  }

  return (
    <section className="card" aria-label="Lịch chi tiêu tháng">
      <div className="calendar-header">
        <button
          type="button"
          className="calendar-nav-btn"
          aria-label="Tháng trước"
          onClick={() => onMonthChange?.(shiftMonth(monthKey, -1))}
        >
          &lt;
        </button>

        <span className="calendar-month-label">
          Tháng {pad2(monthNum)}/{year}
        </span>

        <button
          type="button"
          className="calendar-nav-btn"
          aria-label="Tháng sau"
          onClick={() => onMonthChange?.(shiftMonth(monthKey, 1))}
        >
          &gt;
        </button>
      </div>

      <div className="calendar-weekdays" aria-hidden="true">
        {WEEKDAYS.map((label) => (
          <div key={label}>{label}</div>
        ))}
      </div>

      <div className="calendar-grid">
        {cells.map((cell) => {
          if (cell.type === 'empty') {
            return <div key={cell.key} className="calendar-cell-empty" aria-hidden="true" />;
          }

          const isSelected = cell.dateStr === selectedDate;
          const isToday = cell.dateStr === todayStr;
          const hasExpense = Boolean(activeDaysMap?.[cell.dateStr]);

          const btnClass = `calendar-day${isToday ? ' is-today' : ''}${
            isSelected ? ' is-selected' : ''
          }`;

          return (
            <button
              key={cell.key}
              type="button"
              className={btnClass}
              aria-pressed={isSelected}
              onClick={() => onSelectDate?.(cell.dateStr)}
            >
              <span>{cell.day}</span>
              {hasExpense ? (
                <span className="calendar-coin" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="15" height="15">
                    <circle cx="12" cy="12" r="10" fill="var(--streak-amber)" stroke="var(--streak-orange)" strokeWidth="1.8" />
                    <circle cx="12" cy="12" r="7.2" fill="var(--streak-gold)" />
                    <path
                      d="M12 7.5v9M9.5 10.2c0-1 1.1-1.7 2.5-1.7s2.5.7 2.5 1.7-1.1 1.6-2.5 1.8-2.5.8-2.5 1.8 1.1 1.7 2.5 1.7 2.5-.7 2.5-1.7"
                      fill="none"
                      stroke="#92400e"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </section>
  );
}
