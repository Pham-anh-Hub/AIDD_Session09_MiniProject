import { useEffect, useState } from 'react';
import { apiFetch } from '../../api/client.js';
import { formatDateVi, formatTimeVi, formatVnd } from '../../utils/format.js';

function SnapshotSummary({ label, data }) {
  if (!data) return null;
  const datePart = formatDateVi(data.tx_date || data.tx_datetime || '');
  const timePart = formatTimeVi(data.tx_datetime || '');

  return (
    <div
      style={{
        padding: '8px 10px',
        borderRadius: '10px',
        background: '#ffffff',
        border: '1px solid var(--border-subtle)',
      }}
    >
      <div
        style={{
          fontSize: '0.78rem',
          fontWeight: 700,
          color: 'var(--french-blue)',
          marginBottom: '4px',
        }}
      >
        {label}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 12px', fontSize: '0.85rem' }}>
        <span>
          <strong>{data.category}</strong>
        </span>
        <span style={{ color: 'var(--bright-teal-blue)', fontWeight: 700 }}>
          {formatVnd(data.amount)}
        </span>
        <span>{data.method}</span>
        {datePart ? (
          <span style={{ color: 'var(--text-secondary)' }}>
            {datePart}
            {timePart ? ` ${timePart}` : ''}
          </span>
        ) : null}
      </div>
      <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
        Ghi chú: {data.note ? data.note : '(Không có)'}
      </div>
    </div>
  );
}

export default function HistoryModal({ isOpen, date, onClose }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen || !date) return undefined;
    let cancelled = false;
    setLoading(true);
    setError('');

    apiFetch(`/api/histories?date=${encodeURIComponent(date)}`)
      .then((data) => {
        if (!cancelled) {
          setItems(Array.isArray(data?.items) ? data.items : []);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err?.message || 'Không thể tải lịch sử chỉnh sửa');
          setItems([]);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, date]);

  useEffect(() => {
    if (!isOpen) return undefined;
    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        onClose?.();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const formattedDate = formatDateVi(date);

  return (
    <div
      className="modal-overlay"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose?.();
        }
      }}
    >
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="history-modal-title"
      >
        <div className="modal-header">
          <h2 id="history-modal-title" className="modal-title">
            Lịch sử sửa ngày {formattedDate}
          </h2>
          <button
            type="button"
            className="btn-icon"
            aria-label="Đóng"
            onClick={() => onClose?.()}
          >
            ✕
          </button>
        </div>

        {loading ? (
          <div className="empty-state">Đang tải lịch sử chỉnh sửa...</div>
        ) : error ? (
          <div className="form-error" role="alert">
            {error}
          </div>
        ) : items.length === 0 ? (
          <div className="empty-state">
            Chưa có lịch sử chỉnh sửa nào trong ngày {formattedDate}.
          </div>
        ) : (
          <ul className="history-list">
            {items.map((item) => {
              const editedDate = formatDateVi(item.edited_at);
              const editedTime = formatTimeVi(item.edited_at);
              return (
                <li key={item.history_id} className="history-item">
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '8px',
                      fontSize: '0.8rem',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <span>Giao dịch #{item.transaction_id}</span>
                    <span>
                      Sửa lúc: {editedDate}
                      {editedTime ? ` ${editedTime}` : ''}
                    </span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <SnapshotSummary label="Trước khi sửa" data={item.old_data} />
                    <SnapshotSummary label="Sau khi sửa" data={item.new_data} />
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <div className="modal-actions">
          <button type="button" className="btn-secondary" onClick={() => onClose?.()}>
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}
