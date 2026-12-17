import { formatDateVi, formatVnd } from '../utils/format.js';

const WEEKDAY_LABELS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

function FlameIcon({ isLit }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`streak-flame ${isLit ? 'is-lit' : 'is-dim'}`}
      aria-hidden="true"
    >
      <path
        fill={isLit ? 'var(--streak-orange)' : 'currentColor'}
        d="M12.7 2.2c.3 2.5-.9 4.5-2.3 6.2-1.2 1.4-2.1 2.7-2 4.4.1 1.1.7 2 1.5 2.5-.4-.9-.3-2 .4-2.9.6-.8 1.5-1.5 1.8-2.6 1.2 1.1 2 2.7 1.8 4.4.9-.5 1.6-1.4 1.8-2.5 1.4 1.3 2.3 3.2 2.3 5.2 0 3.7-2.9 6.6-6.5 6.6S5 20.6 5 16.9c0-3.2 2-5.9 4.1-8.2 1.6-1.8 3.2-3.7 3.6-6.5Z"
      />
      <path
        fill={isLit ? 'var(--streak-amber)' : 'currentColor'}
        d="M12.2 11.4c1 1.1 1.7 2.3 1.7 3.8 0 1.9-1.4 3.3-3.1 3.3s-3.1-1.4-3.1-3.3c0-1.5.9-2.8 2-3.8.5-.5 1.1-.9 1.6-1.4.2.5.5 1 .9 1.4Z"
      />
      <path
        fill={isLit ? 'var(--streak-gold)' : 'currentColor'}
        d="M11.6 14.3c.6.6 1 1.3 1 2.1 0 1-.8 1.8-1.8 1.8S9 17.4 9 16.4c0-.8.5-1.5 1.1-2.1.3-.3.6-.6.8-.9.2.3.4.6.7.9Z"
      />
    </svg>
  );
}

export default function WeeklyStreak({ weekData }) {
  const days = Array.isArray(weekData?.days) ? weekData.days : [];
  const currentStreak = Number(weekData?.currentStreak ?? 0);

  return (
    <section className="card weekly-streak-card" aria-label="Chuỗi chi tiêu tuần">
      <div className="card-header">
        <h2 className="card-title">Chuỗi tuần (T2 - CN)</h2>
        <span className="streak-count-badge">
          {currentStreak} ngày liên tiếp
        </span>
      </div>

      <div className="streak-days">
        {WEEKDAY_LABELS.map((label, idx) => {
          const day = days[idx];
          const isLit = Boolean(day?.hasExpense);
          const dayTitle = day?.date
            ? `${formatDateVi(day.date)}: ${
                isLit ? formatVnd(day.totalAmount) : 'Chưa có chi tiêu'
              }`
            : label;

          return (
            <div
              key={day?.date || label}
              className={`streak-day${isLit ? ' is-lit' : ''}`}
              title={dayTitle}
            >
              <span className="streak-day-label">{label}</span>
              <FlameIcon isLit={isLit} />
            </div>
          );
        })}
      </div>
    </section>
  );
}
