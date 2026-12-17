import { formatDateVi, formatTimeVi, formatVnd } from '../utils/format.js';

function EditIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

export default function DailyReport({
  date,
  totalAmount = 0,
  items = [],
  onEditItem,
  onOpenHistories,
  onAddExpense,
}) {
  const safeItems = Array.isArray(items) ? items : [];
  const formattedDate = formatDateVi(date);

  return (
    <section className="card" aria-label="Báo cáo chi tiêu ngày">
      <div className="card-header">
        <h2 className="card-title">Chi tiêu ngày {formattedDate}</h2>
        <button type="button" className="btn-ghost" onClick={onOpenHistories}>
          Lịch sử sửa
        </button>
      </div>

      <div className="daily-summary">
        <div>
          <div className="daily-total-label">Tổng chi trong ngày</div>
          <div className="daily-total-amount">{formatVnd(totalAmount)}</div>
        </div>
        {typeof onAddExpense === 'function' ? (
          <button type="button" className="btn-secondary" onClick={onAddExpense}>
            + Thêm khoản chi
          </button>
        ) : null}
      </div>

      {safeItems.length === 0 ? (
        <div className="empty-state">
          Chưa có khoản chi nào trong ngày {formattedDate}.
        </div>
      ) : (
        <ul className="expense-list">
          {safeItems.map((item, idx) => {
            const timeLabel = formatTimeVi(item.tx_datetime);
            return (
              <li key={item.transaction_id ?? idx} className="expense-item">
                <div className="expense-item-main">
                  <div className="expense-item-top">
                    <span className="expense-category">{item.category}</span>
                    <span className="expense-method">{item.method}</span>
                    {timeLabel ? <span className="expense-time">{timeLabel}</span> : null}
                  </div>
                  {item.note ? <p className="expense-note">{item.note}</p> : null}
                </div>

                <div className="expense-item-right">
                  <span className="expense-amount">{formatVnd(item.amount)}</span>
                  <button
                    type="button"
                    className="btn-icon"
                    aria-label="Sửa khoản chi"
                    title="Sửa khoản chi"
                    onClick={() => onEditItem?.(item)}
                  >
                    <EditIcon />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
