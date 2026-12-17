import { useState } from 'react';
import { apiFetch } from '../api/client.js';

export default function AuthScreen({ onSuccess }) {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isRegister = mode === 'register';

  function switchMode(nextMode) {
    setMode(nextMode);
    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError('Vui lòng nhập đầy đủ email và mật khẩu');
      return;
    }
    if (isRegister && password.length < 6) {
      setError('Mật khẩu phải có ít nhất 6 ký tự');
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login';
      const payload = await apiFetch(endpoint, {
        method: 'POST',
        body: { email: trimmedEmail, password },
      });
      if (typeof onSuccess === 'function') {
        onSuccess(payload);
      }
    } catch (err) {
      setError(err?.message || 'Đăng nhập thất bại');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-label="Xác thực tài khoản">
        <div className="auth-brand">
          <h1>Quản lý chi tiêu</h1>
          <p>Theo dõi chi tiêu hằng ngày, chuỗi tuần và ống heo tiết kiệm</p>
        </div>

        <div className="auth-tabs" role="tablist" aria-label="Chế độ xác thực">
          <button
            type="button"
            role="tab"
            aria-selected={!isRegister}
            className={`auth-tab${!isRegister ? ' is-active' : ''}`}
            onClick={() => switchMode('login')}
            disabled={submitting}
          >
            Đăng nhập
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isRegister}
            className={`auth-tab${isRegister ? ' is-active' : ''}`}
            onClick={() => switchMode('register')}
            disabled={submitting}
          >
            Đăng ký
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {error ? (
            <div className="form-error" role="alert">
              {error}
            </div>
          ) : null}

          <div className="form-field">
            <label htmlFor="auth-email">Email</label>
            <input
              id="auth-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ban@example.com"
              autoComplete="email"
              required
              disabled={submitting}
            />
          </div>

          <div className="form-field">
            <label htmlFor="auth-password">Mật khẩu</label>
            <input
              id="auth-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              required
              disabled={submitting}
            />
            {isRegister ? (
              <span className="form-hint">Mật khẩu phải có ít nhất 6 ký tự</span>
            ) : null}
          </div>

          <button type="submit" className="btn-primary auth-submit" disabled={submitting}>
            {submitting
              ? 'Đang xử lý...'
              : isRegister
                ? 'Tạo tài khoản'
                : 'Đăng nhập'}
          </button>
        </form>
      </section>
    </main>
  );
}
