import { formatVnd } from '../utils/format.js';

function PiggyIcon() {
  return (
    <svg
      width="36"
      height="36"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M19 5c-1.5 0-2.8 1.4-3 2-3.5-1.5-11-.3-11 5 0 1.8 0 3 2 4.5V20h4v-2h3v2h4v-4c1-.5 1.7-1 2-2h2v-4h-2c0-1-.5-1.5-1-2V5Z" />
      <path d="M2 9v1c0 1.1.9 2 2 2h1" />
      <path d="M16 11h.01" />
    </svg>
  );
}

export default function PiggyCard({ piggy, onOpenPiggy }) {
  const balance = Number(piggy?.balance ?? 0);
  const streakDays = Number(piggy?.streakDays ?? 0);
  const requiredDays = Number(piggy?.requiredDays ?? 20);
  const progress =
    requiredDays > 0
      ? Math.min(100, Math.max(0, Math.round((streakDays / requiredDays) * 100)))
      : 0;

  return (
    <section className="card piggy-card" aria-label="Ống heo tiết kiệm">
      <div className="card-header">
        <h2 className="card-title">Ống heo tiết kiệm</h2>
        <button type="button" className="btn-primary" onClick={onOpenPiggy}>
          Mở Ống heo
        </button>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        <div className="piggy-visual">
          <PiggyIcon />
        </div>
        <div>
          <div className="daily-total-label">Số dư ống heo</div>
          <div className="piggy-balance">{formatVnd(balance)}</div>
        </div>
      </div>

      <div>
        <div
          className="daily-total-label"
          style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}
        >
          <span>Chuỗi gửi tiết kiệm</span>
          <strong>
            {streakDays}/{requiredDays} ngày
          </strong>
        </div>
        <div
          className="piggy-progress-track"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div className="piggy-progress-fill" style={{ width: `${progress}%` }} />
        </div>
      </div>
    </section>
  );
}
