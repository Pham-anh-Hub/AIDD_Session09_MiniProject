import { useEffect, useRef, useState } from 'react';
import { apiFetch } from '../../api/client.js';
import { formatDateVi, formatTimeVi, formatVnd } from '../../utils/format.js';

const QUICK_AMOUNTS = [
  { value: 10000, label: '10.000 ₫' },
  { value: 20000, label: '20.000 ₫' },
  { value: 50000, label: '50.000 ₫' },
  { value: 100000, label: '100.000 ₫' },
];

function HammerIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m15 12-8.373 8.373a1 1 0 1 1-3-3L12 9" />
      <path d="m18 15 4-4" />
      <path d="m21.5 11.5-1.914-1.914A2 2 0 0 1 19 8.172V7l-2.26-2.26a6 6 0 0 0-4.202-1.756L9 2.96l.92.82A6.18 6.18 0 0 1 12 8.4V10l2 2h1.172a2 2 0 0 1 1.414.586L18.5 14.5" />
    </svg>
  );
}

function CutePiggyBankSvg({ isBroken }) {
  return (
    <svg
      width="112"
      height="92"
      viewBox="0 0 120 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Curly tail */}
      <path
        d="M22 52C15 50 12 43 17 40C21 38 23 44 18 46"
        stroke="#f472b6"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      {/* Back leg & front leg */}
      <rect x="34" y="72" width="12" height="16" rx="5" fill="#f472b6" />
      <rect x="68" y="72" width="12" height="16" rx="5" fill="#f472b6" />
      {/* Left ear */}
      <path d="M72 24L82 10L88 26Z" fill="#f472b6" stroke="#db2777" strokeWidth="2" />
      {/* Piggy body */}
      <ellipse cx="58" cy="54" rx="38" ry="28" fill="#fbcfe8" stroke="#ec4899" strokeWidth="2.5" />
      {/* Right ear */}
      <path d="M58 26L66 13L72 27Z" fill="#f9a8d4" stroke="#ec4899" strokeWidth="2" />
      {/* Coin slot on top */}
      <rect x="46" y="29" width="20" height="4.5" rx="2.25" fill="#03045e" />
      {/* Snout */}
      <ellipse cx="95" cy="56" rx="11" ry="9" fill="#f9a8d4" stroke="#ec4899" strokeWidth="2.2" />
      <circle cx="92" cy="55" r="1.8" fill="#9d174d" />
      <circle cx="98" cy="55" r="1.8" fill="#9d174d" />
      {/* Cute eye & cheek blush */}
      <circle cx="80" cy="44" r="3" fill="#03045e" />
      <circle cx="81" cy="43" r="1" fill="#ffffff" />
      <ellipse cx="76" cy="54" rx="4.5" ry="2.5" fill="#f472b6" opacity="0.65" />
      {/* Smile */}
      <path
        d="M84 63C87 66 91 66 93 63"
        stroke="#9d174d"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {isBroken ? (
        <path
          d="M52 38L58 48L51 56L59 66"
          stroke="#b91c1c"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : null}
    </svg>
  );
}

export default function PiggyModal({ isOpen, piggy, onClose, onUpdated }) {
  const [amount, setAmount] = useState('10000');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [dropping, setDropping] = useState(false);
  const [animKey, setAnimKey] = useState(0);
  const dropTimerRef = useRef(null);

  const [confirmingBreak, setConfirmingBreak] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawNote, setWithdrawNote] = useState('');

  const balance = Number(piggy?.balance ?? 0);
  const streakDays = Number(piggy?.streakDays ?? 0);
  const requiredDays = Number(piggy?.requiredDays ?? 20);
  const canBreak = Boolean(piggy?.canBreak);
  const entries = Array.isArray(piggy?.entries) ? piggy.entries : [];

  const progress =
    requiredDays > 0
      ? Math.min(100, Math.max(0, Math.round((streakDays / requiredDays) * 100)))
      : 0;
  const remainingDays = Math.max(0, requiredDays - streakDays);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setSuccessMsg('');
    setAmount('10000');
    setNote('');
    setConfirmingBreak(false);
    setWithdrawAmount(balance > 0 ? String(balance) : '');
    setWithdrawNote('');
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (dropTimerRef.current) {
        clearTimeout(dropTimerRef.current);
      }
    };
  }, []);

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

  function triggerCoinDropAnimation() {
    if (dropTimerRef.current) {
      clearTimeout(dropTimerRef.current);
    }
    setDropping(false);
    setAnimKey((prev) => prev + 1);
    requestAnimationFrame(() => {
      setDropping(true);
    });
    dropTimerRef.current = setTimeout(() => {
      setDropping(false);
    }, 700);
  }

  async function handleDeposit(event) {
    event.preventDefault();
    setError('');
    setSuccessMsg('');

    const raw = String(amount).trim();
    const parsed = Number(raw);
    if (!raw || !Number.isSafeInteger(parsed) || parsed < 10000) {
      setError('Số tiền đút ống heo tối thiểu 10.000 ₫ (số nguyên VND)');
      return;
    }

    setSubmitting(true);
    try {
      const updated = await apiFetch('/api/piggy/deposit', {
        method: 'POST',
        body: { amount: parsed, note: note.trim() },
      });
      triggerCoinDropAnimation();
      setNote('');
      setSuccessMsg(`Đã đút ${formatVnd(parsed)} vào ống heo!`);
      onUpdated?.(updated);
    } catch (err) {
      setError(err?.message || 'Không thể đút ống heo');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleWithdraw(event) {
    event.preventDefault();
    setError('');
    setSuccessMsg('');

    const raw = String(withdrawAmount).trim();
    const parsed = Number(raw);
    if (!raw || !Number.isSafeInteger(parsed) || parsed <= 0) {
      setError('Số tiền rút phải là số nguyên dương');
      return;
    }
    if (parsed > balance) {
      setError('Số tiền rút vượt quá số dư ống heo');
      return;
    }

    setSubmitting(true);
    try {
      const updated = await apiFetch('/api/piggy/withdraw', {
        method: 'POST',
        body: { amount: parsed, note: withdrawNote.trim() },
      });
      setConfirmingBreak(false);
      setWithdrawNote('');
      setSuccessMsg(`Đã đập heo và rút ${formatVnd(parsed)} thành công!`);
      onUpdated?.(updated);
    } catch (err) {
      setError(err?.message || 'Không thể đập heo');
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
        aria-labelledby="piggy-modal-title"
      >
        <div className="modal-header">
          <h2 id="piggy-modal-title" className="modal-title">
            Ống heo tiết kiệm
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

        {/* Hammer button positioned above the cute piggy bank SVG */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '12px',
            padding: '16px',
            borderRadius: '16px',
            background: 'var(--surface-muted)',
            marginBottom: '16px',
          }}
        >
          <button
            type="button"
            className={canBreak ? 'btn-primary' : 'btn-secondary'}
            disabled={!canBreak || submitting}
            title={
              canBreak
                ? 'Đập ống heo để rút tiền tiết kiệm'
                : `Cần chuỗi ${requiredDays} ngày liên tiếp để mở khóa búa đập heo`
            }
            onClick={() => {
              setError('');
              setSuccessMsg('');
              setWithdrawAmount(String(balance));
              setConfirmingBreak((prev) => !prev);
            }}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
          >
            <HammerIcon />
            <span>{canBreak ? 'Đập ống heo' : 'Búa đập heo (Đang khóa)'}</span>
          </button>

          <div
            className={`piggy-visual${dropping ? ' is-bouncing' : ''}`}
            style={{
              width: '132px',
              height: '108px',
              background: '#ffffff',
              border: '1.5px solid var(--frosted-blue)',
            }}
          >
            <span
              key={animKey}
              className={`piggy-coin${dropping ? ' is-dropping' : ''}`}
              aria-hidden="true"
            />
            <CutePiggyBankSvg isBroken={confirmingBreak} />
          </div>

          <div style={{ textAlign: 'center' }}>
            <div className="daily-total-label">Số dư hiện tại</div>
            <div className="piggy-balance">{formatVnd(balance)}</div>
          </div>

          <div style={{ width: '100%' }}>
            <div
              className="daily-total-label"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '6px',
              }}
            >
              <span>{requiredDays} ngày liên tục đút &gt;= 10.000 ₫</span>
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
            <p
              style={{
                margin: '8px 0 0',
                fontSize: '0.84rem',
                color: canBreak ? 'var(--bright-teal-blue)' : 'var(--text-secondary)',
                fontWeight: canBreak ? 600 : 500,
                textAlign: 'center',
              }}
            >
              {canBreak
                ? `Tuyệt vời! Bạn đã đạt chuỗi ${requiredDays} ngày liên tiếp và có thể dùng búa đập ống heo.`
                : remainingDays > 0
                  ? `Cố lên! Còn ${remainingDays} ngày gửi tối thiểu 10.000 ₫/ngày liên tiếp để mở khóa búa đập heo.`
                  : `Bạn đã đạt chuỗi ${requiredDays} ngày! Hãy đút thêm tiền vào ống heo để có thể đập heo.`}
            </p>
          </div>
        </div>

        {error ? (
          <div className="form-error" role="alert">
            {error}
          </div>
        ) : null}

        {successMsg ? (
          <div
            role="status"
            style={{
              padding: '10px 12px',
              marginBottom: '14px',
              borderRadius: '10px',
              background: 'var(--light-cyan)',
              color: 'var(--deep-twilight)',
              border: '1px solid var(--frosted-blue)',
              fontSize: '0.88rem',
              fontWeight: 600,
            }}
          >
            {successMsg}
          </div>
        ) : null}

        {confirmingBreak && canBreak ? (
          <form
            onSubmit={handleWithdraw}
            style={{
              padding: '14px',
              borderRadius: '14px',
              background: '#fff7ed',
              border: '1px solid #fed7aa',
              marginBottom: '16px',
            }}
            noValidate
          >
            <div style={{ fontWeight: 700, color: '#9a3412', marginBottom: '10px' }}>
              Xác nhận đập heo rút tiền
            </div>
            <div className="form-field">
              <label htmlFor="piggy-withdraw-amount">Số tiền muốn rút (VND)</label>
              <input
                id="piggy-withdraw-amount"
                type="number"
                min="1"
                max={balance}
                step="1"
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                disabled={submitting}
                required
              />
            </div>
            <div className="form-field">
              <label htmlFor="piggy-withdraw-note">Ghi chú rút tiền (không bắt buộc)</label>
              <input
                id="piggy-withdraw-note"
                type="text"
                maxLength={200}
                placeholder="Ví dụ: Đập heo mua quà..."
                value={withdrawNote}
                onChange={(e) => setWithdrawNote(e.target.value)}
                disabled={submitting}
              />
            </div>
            <div className="modal-actions" style={{ marginTop: '10px' }}>
              <button
                type="button"
                className="btn-ghost"
                disabled={submitting}
                onClick={() => setConfirmingBreak(false)}
              >
                Hủy
              </button>
              <button type="submit" className="btn-primary" disabled={submitting}>
                {submitting ? 'Đang xử lý...' : 'Xác nhận đập heo'}
              </button>
            </div>
          </form>
        ) : null}

        <form onSubmit={handleDeposit} noValidate>
          <div className="form-field">
            <label>Chọn nhanh số tiền đút heo</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
              {QUICK_AMOUNTS.map((preset) => {
                const isActive = Number(amount) === preset.value;
                return (
                  <button
                    key={preset.value}
                    type="button"
                    className={isActive ? 'btn-primary' : 'btn-secondary'}
                    style={{ padding: '8px 6px', fontSize: '0.84rem' }}
                    disabled={submitting}
                    onClick={() => setAmount(String(preset.value))}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="piggy-amount">Số tiền đút heo (tối thiểu 10.000 ₫)</label>
            <input
              id="piggy-amount"
              type="number"
              min="10000"
              step="1000"
              inputMode="numeric"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              disabled={submitting}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="piggy-note">Ghi chú (không bắt buộc)</label>
            <input
              id="piggy-note"
              type="text"
              maxLength={200}
              placeholder="Ví dụ: Tiết kiệm tiền cà phê hôm nay"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              disabled={submitting}
            />
          </div>

          <button
            type="submit"
            className="btn-primary"
            style={{ width: '100%' }}
            disabled={submitting}
          >
            {submitting ? 'Đang đút heo...' : '+ Đút ống heo'}
          </button>
        </form>

        <div style={{ marginTop: '18px' }}>
          <h3
            style={{
              margin: '0 0 10px',
              fontSize: '0.95rem',
              color: 'var(--deep-twilight)',
            }}
          >
            Lịch sử ống heo gần đây
          </h3>
          {entries.length === 0 ? (
            <div className="empty-state" style={{ padding: '16px' }}>
              Chưa có giao dịch ống heo nào. Hãy bắt đầu đút heo hôm nay!
            </div>
          ) : (
            <ul className="history-list">
              {entries.slice(0, 10).map((entry) => {
                const isDeposit = entry.entry_type === 'deposit';
                const dateLabel = formatDateVi(entry.entry_date);
                const timeLabel = formatTimeVi(entry.created_at);
                return (
                  <li
                    key={entry.entry_id}
                    className="history-item"
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '10px',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--deep-twilight)' }}>
                        {isDeposit ? 'Đút ống heo' : 'Đập heo rút tiền'}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        {dateLabel}
                        {timeLabel ? ` ${timeLabel}` : ''}
                        {entry.note ? ` • ${entry.note}` : ''}
                      </div>
                    </div>
                    <strong
                      style={{
                        color: isDeposit ? 'var(--bright-teal-blue)' : 'var(--streak-orange)',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {isDeposit ? '+' : '-'}
                      {formatVnd(entry.amount)}
                    </strong>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
