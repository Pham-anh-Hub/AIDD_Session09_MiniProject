import { formatVnd } from '../utils/format.js';

export default function BudgetHeader({
  profile,
  monthlyTotal = 0,
  onAddExpense,
  onOpenPiggy,
  onOpenProfile,
  onLogout,
}) {
  const displayName = profile?.username || profile?.email || 'Bạn';
  const spent = Number(monthlyTotal) || 0;
  const income = Number(profile?.default_income ?? 0);
  const hasIncome = Number.isFinite(income) && income > 0;

  const percent = hasIncome ? Math.round((spent / income) * 100) : 0;
  const isOver = hasIncome && percent >= 100;
  const isWarning = hasIncome && !isOver && percent >= 80;
  const diff = hasIncome ? income - spent : 0;

  const fillClass = `budget-progress-fill${
    isOver ? ' is-over' : isWarning ? ' is-warning' : ''
  }`;

  return (
    <header className="budget-header">
      <div className="budget-header-top">
        <div className="budget-greeting">
          <h1>Xin chào, {displayName}</h1>
          <p>Theo dõi chi tiêu tháng và duy trì thói quen tài chính</p>
        </div>

        <div className="budget-actions">
          <button type="button" className="btn-header-accent" onClick={onAddExpense}>
            + Ghi chi tiêu
          </button>
          <button type="button" className="btn-header-ghost" onClick={onOpenPiggy}>
            Đút ống heo
          </button>
          <button type="button" className="btn-header-ghost" onClick={onOpenProfile}>
            Hồ sơ
          </button>
          <button type="button" className="btn-header-ghost" onClick={onLogout}>
            Đăng xuất
          </button>
        </div>
      </div>

      {hasIncome ? (
        <div className="budget-progress-wrap">
          <div className="budget-progress-meta">
            <span>
              Đã chi / Hạn mức: <strong>{formatVnd(spent)}</strong> /{' '}
              <strong>{formatVnd(income)}</strong> ({percent}%)
            </span>
            <span>
              {isOver ? (
                <>
                  <span className="budget-badge-over">Over</span>{' '}
                  {diff < 0 ? `Vượt ${formatVnd(Math.abs(diff))}` : 'Đã chạm hạn mức'}
                </>
              ) : isWarning ? (
                <>
                  <span className="budget-badge-warning">Cảnh báo</span> Còn lại{' '}
                  {formatVnd(diff)}
                </>
              ) : (
                <>Còn lại {formatVnd(diff)}</>
              )}
            </span>
          </div>
          <div
            className="budget-progress-track"
            role="progressbar"
            aria-valuenow={Math.min(100, Math.max(0, percent))}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className={fillClass}
              style={{ width: `${Math.min(100, Math.max(0, percent))}%` }}
            />
          </div>
        </div>
      ) : (
        <div className="budget-progress-wrap">
          <div className="budget-progress-meta">
            <span>
              Đã chi tháng này: <strong>{formatVnd(spent)}</strong>
            </span>
            <span>Hãy thiết lập hạn mức thu nhập trong Hồ sơ để theo dõi % chi tiêu.</span>
          </div>
        </div>
      )}
    </header>
  );
}
