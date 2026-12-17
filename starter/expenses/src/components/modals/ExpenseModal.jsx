import { useEffect, useState } from 'react';
import { apiFetch } from '../../api/client.js';
import { formatTimeVi, todayLocalIso } from '../../utils/format.js';

const CATEGORY_PRESETS = [
  'Ăn uống',
  'Di chuyển',
  'Mua sắm',
  'Hóa đơn',
  'Giải trí',
  'Khác',
];

const PAYMENT_METHODS = ['Tiền mặt', 'Chuyển khoản'];

function currentLocalTimeHm() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export default function ExpenseModal({
  isOpen,
  initialItem = null,
  defaultDate,
  onClose,
  onSaved,
}) {
  const isEditing = Boolean(initialItem?.transaction_id);

  const [category, setCategory] = useState(CATEGORY_PRESETS[0]);
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState(PAYMENT_METHODS[0]);
  const [note, setNote] = useState('');
  const [txDate, setTxDate] = useState(defaultDate || todayLocalIso());
  const [txTime, setTxTime] = useState(currentLocalTimeHm());
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (initialItem?.transaction_id) {
      setCategory(initialItem.category || CATEGORY_PRESETS[0]);
      setAmount(String(initialItem.amount ?? ''));
      setMethod(initialItem.method || PAYMENT_METHODS[0]);
      setNote(initialItem.note || '');
      setTxDate(
        (initialItem.tx_datetime && initialItem.tx_datetime.slice(0, 10)) ||
          initialItem.tx_date ||
          defaultDate ||
          todayLocalIso()
      );
      setTxTime(formatTimeVi(initialItem.tx_datetime) || '00:00');
    } else {
      setCategory(CATEGORY_PRESETS[0]);
      setAmount('');
      setMethod(PAYMENT_METHODS[0]);
      setNote('');
      setTxDate(defaultDate || todayLocalIso());
      setTxTime(currentLocalTimeHm());
    }
  }, [isOpen, initialItem, defaultDate]);

  useEffect(() => {
    if (!isOpen) return undefined;
    function handleKeyDown(e) {
      if (e.key === 'Escape' && !submitting) {
        onClose?.();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) {
    return null;
  }

  const categoryOptions = CATEGORY_PRESETS.includes(category)
    ? CATEGORY_PRESETS
    : [category, ...CATEGORY_PRESETS];

  const methodOptions = PAYMENT_METHODS.includes(method)
    ? PAYMENT_METHODS
    : [method, ...PAYMENT_METHODS];

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const rawAmount = String(amount).trim();
    const parsedAmount = Number(rawAmount);
    if (!rawAmount || !Number.isSafeInteger(parsedAmount) || parsedAmount <= 0) {
      setError('Số tiền phải là số nguyên dương (VND)');
      return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(txDate)) {
      setError('Vui lòng chọn ngày giao dịch hợp lệ');
      return;
    }

    const safeTime = /^\d{2}:\d{2}$/.test(txTime) ? txTime : '00:00';
    const txDatetime = `${txDate}T${safeTime}:00`;

    const payload = {
      category: category.trim(),
      amount: parsedAmount,
      method: method.trim(),
      note: note.trim(),
      tx_datetime: txDatetime,
    };

    setSubmitting(true);
    try {
      const saved = isEditing
        ? await apiFetch(`/api/transactions/${initialItem.transaction_id}`, {
            method: 'PATCH',
            body: payload,
          })
        : await apiFetch('/api/transactions', {
            method: 'POST',
            body: payload,
          });
      onSaved?.(saved);
      onClose?.();
    } catch (err) {
      setError(err?.message || 'Không thể lưu khoản chi');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="modal-overlay"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) {
          onClose?.();
        }
      }}
    >
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="expense-modal-title"
      >
        <div className="modal-header">
          <h2 id="expense-modal-title" className="modal-title">
            {isEditing ? 'Chỉnh sửa khoản chi' : 'Thêm khoản chi mới'}
          </h2>
          <button
            type="button"
            className="btn-icon"
            aria-label="Đóng"
            disabled={submitting}
            onClick={() => onClose?.()}
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {error ? (
            <div className="form-error" role="alert">
              {error}
            </div>
          ) : null}

          <div className="form-field">
            <label htmlFor="expense-category">Loại chi tiêu</label>
            <select
              id="expense-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              disabled={submitting}
            >
              {categoryOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="expense-amount">Số tiền (VND)</label>
            <input
              id="expense-amount"
              type="number"
              min="1"
              step="1"
              inputMode="numeric"
              placeholder="Ví dụ: 55000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              disabled={submitting}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="expense-method">Phương thức thanh toán</label>
            <select
              id="expense-method"
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              disabled={submitting}
            >
              {methodOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-field">
              <label htmlFor="expense-date">Ngày chi</label>
              <input
                id="expense-date"
                type="date"
                value={txDate}
                onChange={(e) => setTxDate(e.target.value)}
                disabled={submitting}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="expense-time">Giờ chi</label>
              <input
                id="expense-time"
                type="time"
                value={txTime}
                onChange={(e) => setTxTime(e.target.value)}
                disabled={submitting}
                required
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="expense-note">Ghi chú (chi việc gì)</label>
            <textarea
              id="expense-note"
              rows="2"
              maxLength={300}
              placeholder="Ví dụ: Ăn trưa cơm tấm..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              disabled={submitting}
            />
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn-ghost"
              disabled={submitting}
              onClick={() => onClose?.()}
            >
              Hủy
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting
                ? 'Đang lưu...'
                : isEditing
                  ? 'Lưu thay đổi'
                  : 'Thêm khoản chi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
