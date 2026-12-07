import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { API_BASE } from '../api';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);

  const [mode, setMode] = useState('login');
  const [resetEmail, setResetEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const navigate = useNavigate();

  const change = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  async function submit(e) {
    e.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE}/api/users/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || 'Login failed. Check your details.');
      }

      if (!data.token) {
        throw new Error('Login response has no token. Please check backend LoginResponse.');
      }

      sessionStorage.setItem('urbanbiteToken', data.token);
      sessionStorage.setItem('urbanbiteUser', JSON.stringify({
        userId: data.userId,
        fullName: data.fullName,
        email: data.email,
        role: data.role
      }));

      navigate('/');
    } catch (err) {
      setError(err.message || 'Backend connection failed.');
    } finally {
      setLoading(false);
    }
  }

  function openForgotPassword() {
    setResetEmail(form.email);
    setOtp('');
    setNewPassword('');
    setConfirmPassword('');
    setError('');
    setNotice('');
    setMode('request');
  }

  async function requestOtp(e) {
    e.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE}/api/users/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: resetEmail })
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || 'Unable to request a reset code.');
      }

      setNotice(data.message || 'If an account exists for this email, a reset code has been sent.');
      setMode('reset');
    } catch (err) {
      setError(err.message || 'Could not connect to the server.');
    } finally {
      setLoading(false);
    }
  }

  async function resendOtp() {
    setError('');
    setNotice('');
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE}/api/users/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: resetEmail })
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || 'Unable to resend the code.');
      }

      setNotice('If an account exists for this email, a reset code has been sent. Please check your inbox.');
    } catch (err) {
      setError(err.message || 'Could not connect to the server.');
    } finally {
      setLoading(false);
    }
  }

  async function resetPassword(e) {
    e.preventDefault();
    setError('');
    setNotice('');

    if (newPassword !== confirmPassword) {
      setError('New password and confirm password do not match.');
      return;
    }

    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_BASE}/api/users/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: resetEmail,
          otp,
          newPassword
        })
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || 'Password reset failed.');
      }

      setForm({ email: resetEmail, password: '' });
      setOtp('');
      setNewPassword('');
      setConfirmPassword('');
      setMode('login');
      setNotice('Password reset successful. Sign in with your new password.');
    } catch (err) {
      setError(err.message || 'Could not connect to the server.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthFrame
      eyebrow={mode === 'login' ? 'YOUR TABLE IS READY' : 'ACCOUNT RECOVERY'}
      title={mode === 'login' ? 'Welcome back.' : mode === 'request' ? 'Forgot password?' : 'Create a new password.'}
      subtitle={
        mode === 'login'
          ? 'Sign in to continue your UrbanBite experience.'
          : mode === 'request'
            ? 'Enter your registered email and we will send a reset code.'
            : 'Enter the 6-digit code from your email and choose a new password.'
      }
    >
      {mode === 'login' && (
        <form className="auth-form" onSubmit={submit}>
          <label>
            Email address
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={change}
              placeholder="you@example.com"
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={change}
              placeholder="Your password"
              required
            />
          </label>

          <div className="forgot-password-row">
            <button type="button" className="forgot-password-link" onClick={openForgotPassword}>
              Forgot password?
            </button>
          </div>

          {error && <p className="form-error">{error}</p>}
          {notice && <p className="form-success">{notice}</p>}

          <button className="button button-dark full-button" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>

          <p className="auth-switch">
            New to UrbanBite? <Link to="/register">Create an account</Link>
          </p>
        </form>
      )}

      {mode === 'request' && (
        <form className="auth-form" onSubmit={requestOtp}>
          <label>
            Registered email address
            <input
              type="email"
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </label>

          {error && <p className="form-error">{error}</p>}
          {notice && <p className="form-success">{notice}</p>}

          <button className="button button-dark full-button" disabled={loading}>
            {loading ? 'Sending code…' : 'Send reset code'}
          </button>

          <p className="auth-switch">
            <button type="button" className="forgot-password-link" onClick={() => { setMode('login'); setError(''); setNotice(''); }}>
              Back to sign in
            </button>
          </p>
        </form>
      )}

      {mode === 'reset' && (
        <form className="auth-form" onSubmit={resetPassword}>
          <label>
            Registered email
            <input type="email" value={resetEmail} readOnly />
          </label>

          <label>
            6-digit OTP
            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              pattern="[0-9]{6}"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="Enter email code"
              required
            />
          </label>

          <label>
            New password
            <input
              type="password"
              autoComplete="new-password"
              minLength={8}
              maxLength={72}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="At least 8 characters"
              required
            />
          </label>

          <label>
            Confirm new password
            <input
              type="password"
              autoComplete="new-password"
              minLength={8}
              maxLength={72}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              required
            />
          </label>

          {error && <p className="form-error">{error}</p>}
          {notice && <p className="form-success">{notice}</p>}

          <button className="button button-dark full-button" disabled={loading}>
            {loading ? 'Updating password…' : 'Reset password'}
          </button>

          <p className="auth-switch">
            Didn't receive the code?{' '}
            <button type="button" className="forgot-password-link" onClick={resendOtp} disabled={loading}>
              Resend code
            </button>
          </p>
          <p className="auth-switch">
            <button type="button" className="forgot-password-link" onClick={() => { setMode('login'); setError(''); setNotice(''); }}>
              Back to sign in
            </button>
          </p>
        </form>
      )}
    </AuthFrame>
  );
}

export function AuthFrame({ eyebrow, title, subtitle, children }) {
  return (
    <div className="auth-page">
      <Link to="/" className="brand">
        <span className="brand-symbol">U</span>
        <span>
          <b>urbanbite<span>.</span></b>
          <small>FOOD · MADE FRESH</small>
        </span>
      </Link>

      <section className="auth-card">
        <label>{eyebrow}</label>
        <h1>{title}</h1>
        <p>{subtitle}</p>
        {children}
      </section>

      <Link to="/" className="auth-back">← Back to home</Link>
    </div>
  );
}
