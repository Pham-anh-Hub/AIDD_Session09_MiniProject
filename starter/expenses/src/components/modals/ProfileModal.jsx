import { useEffect, useState } from 'react';
import { apiFetch } from '../../api/client.js';

export default function ProfileModal({ isOpen, profile, onClose, onSaved }) {
  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState('');
  const [defaultIncome, setDefaultIncome] = useState('0');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setUsername(profile?.username || '');
    setPhone(profile?.phone || '');
    setDefaultIncome(String(profile?.default_income ?? 0));
  }, [isOpen, profile]);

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

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const rawIncome = String(defaultIncome).trim();
    const parsedIncome = rawIncome === '' ? 0 : Number(rawIncome);
    if (!Number.isInteger(parsedIncome) || parsedIncome < 0) {
      setError('Thu nhập / hạn mức tháng phải là số nguyên không âm (VND)');
      return;
    }

    setSubmitting(true);
    try {
      const updated = await apiFetch('/api/profile', {
        method: 'PUT',
        body: {
          username: username.trim(),
          phone: phone.trim(),
          default_income: parsedIncome,
        },
      });
      onSaved?.(updated);
      onClose?.();
    } catch (err) {
      setError(err?.message || 'Không thể cập nhật hồ sơ');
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
        aria-labelledby="profile-modal-title"
      >
        <div className="modal-header">
          <h2 id="profile-modal-title" className="modal-title">
            Hồ sơ &amp; Hạn mức tháng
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

          {profile?.email ? (
            <div className="form-field">
              <label htmlFor="profile-email">Email tài khoản</label>
              <input id="profile-email" type="email" value={profile.email} disabled readOnly />
            </div>
          ) : null}

          <div className="form-field">
            <label htmlFor="profile-username">Tên hiển thị</label>
            <input
              id="profile-username"
              type="text"
              maxLength={100}
              placeholder="Ví dụ: Minh Anh"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={submitting}
            />
          </div>

          <div className="form-field">
            <label htmlFor="profile-phone">Số điện thoại</label>
            <input
              id="profile-phone"
              type="tel"
              maxLength={20}
              placeholder="Ví dụ: 0901234567"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              disabled={submitting}
            />
          </div>

          <div className="form-field">
            <label htmlFor="profile-income">Thu nhập / Hạn mức tháng (VND)</label>
            <input
              id="profile-income"
              type="number"
              min="0"
              step="1000"
              inputMode="numeric"
              placeholder="Ví dụ: 15000000"
              value={defaultIncome}
              onChange={(e) => setDefaultIncome(e.target.value)}
              disabled={submitting}
            />
            <span className="form-hint">
              Dùng để tính thanh tiến độ % chi tiêu tháng và cảnh báo vượt hạn mức.
            </span>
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
              {submitting ? 'Đang lưu...' : 'Lưu hồ sơ'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
