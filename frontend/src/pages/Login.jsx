
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { API_BASE } from '../api';

export default function Login() {
  const [form, setForm] = useState({
    email: '',
    password: ''
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // Handle input changes
  const change = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // Handle login
  async function submit(e) {
    e.preventDefault();

    setError('');
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE}/api/users/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(form)
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || 'Login failed. Check your details.'
        );
      }

      if (!data.token) {
        throw new Error(
          'Login response has no token. Please check backend LoginResponse.'
        );
      }

      // Save login details separately for this browser tab
      sessionStorage.setItem('urbanbiteToken', data.token);

      sessionStorage.setItem(
        'urbanbiteUser',
        JSON.stringify({
          userId: data.userId,
          fullName: data.fullName,
          email: data.email,
          role: data.role
        })
      );

      navigate('/');

    } catch (err) {
      setError(err.message || 'Backend connection failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthFrame
      eyebrow="YOUR TABLE IS READY"
      title="Welcome back."
      subtitle="Sign in to continue your UrbanBite experience."
    >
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

        {error && (
          <p className="form-error">{error}</p>
        )}

        <button
          className="button button-dark full-button"
          disabled={loading}
        >
          {loading ? 'Signing in…' : 'Sign in'}
        </button>

        <p className="auth-switch">
          New to UrbanBite?{' '}
          <Link to="/register">Create an account</Link>
        </p>

      </form>
    </AuthFrame>
  );
}

// Reusable Authentication Layout
export function AuthFrame({
  eyebrow,
  title,
  subtitle,
  children
}) {
  return (
    <div className="auth-page">

      <Link to="/" className="brand">
        <span className="brand-symbol">U</span>

        <span>
          <b>
            urbanbite<span>.</span>
          </b>
          <small>FOOD · MADE FRESH</small>
        </span>
      </Link>

      <section className="auth-card">
        <label>{eyebrow}</label>
        <h1>{title}</h1>
        <p>{subtitle}</p>

        {children}
      </section>

      <Link to="/" className="auth-back">
        ← Back to home
      </Link>

    </div>
  );
}
