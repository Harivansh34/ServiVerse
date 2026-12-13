
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';
import { ErrorMessage } from '../components/Feedback';

import './AuthPages.css';

export function LoginPage() {
  const { login, user, loading } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: '',
    password: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!loading && user) {
    const destination =
      user.role === 'customer'
        ? '/customer/dashboard'
        : `/${user.role}`;

    return <Navigate to={destination} replace />;
  }

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');

    try {
      const account = await login(form);

      const destination =
        account.role === 'customer'
          ? '/customer/dashboard'
          : `/${account.role}`;

      navigate(destination, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to access your account and manage your home services."
    >
      <form onSubmit={submit} className="auth-form">

        <div className="auth-field">
          <label htmlFor="login-email">Email address</label>

          <input
            id="login-email"
            type="email"
            placeholder="Enter your email address"
            autoComplete="email"
            required
            value={form.email}
            onChange={(e) =>
              setForm({ ...form, email: e.target.value })
            }
          />
        </div>

        <div className="auth-field">
          <div className="auth-label-row">
            <label htmlFor="login-password">Password</label>
          </div>

          <div className="auth-password-wrap">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
              value={form.password}
              onChange={(e) =>
                setForm({ ...form, password: e.target.value })
              }
            />

            <button
              type="button"
              className="auth-password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>

          <div className="auth-label-row auth-forgot-row">
            <Link to="/forgot-password">Forgot password?</Link>
          </div>
        </div>

        <ErrorMessage message={error} />

        <button
          type="submit"
          className="auth-submit"
          disabled={busy}
        >
          {busy ? 'Signing in...' : 'Sign in to your account'}
          {!busy && <span>→</span>}
        </button>

        <p className="auth-switch">
          Don't have an account?
          <Link to="/register"> Create an account</Link>
        </p>

      </form>
    </AuthShell>
  );
}

export function RegisterPage() {
  const { register, user, loading } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'customer'
  });

  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!loading && user) {
    const destination =
      user.role === 'customer'
        ? '/customer/dashboard'
        : `/${user.role}`;

    return <Navigate to={destination} replace />;
  }

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');

    try {
      const account = await register(form);

      const destination =
        account.role === 'customer'
          ? '/customer/dashboard'
          : `/${account.role}`;

      navigate(destination, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Join ServiVerse and discover trusted professionals for your home."
    >
      <form onSubmit={submit} className="auth-form">

        <div className="auth-field">
          <label htmlFor="register-name">Full name</label>

          <input
            id="register-name"
            type="text"
            placeholder="Enter your full name"
            autoComplete="name"
            required
            value={form.name}
            onChange={(e) =>
              setForm({ ...form, name: e.target.value })
            }
          />
        </div>

        <div className="auth-field">
          <label htmlFor="register-email">Email address</label>

          <input
            id="register-email"
            type="email"
            placeholder="Enter your email address"
            autoComplete="email"
            required
            value={form.email}
            onChange={(e) =>
              setForm({ ...form, email: e.target.value })
            }
          />
        </div>

        <div className="auth-field">
          <label htmlFor="register-phone">Phone number</label>

          <input
            id="register-phone"
            type="tel"
            placeholder="Enter your phone number"
            autoComplete="tel"
            required
            value={form.phone}
            onChange={(e) =>
              setForm({ ...form, phone: e.target.value })
            }
          />
        </div>

        <div className="auth-field">
          <label htmlFor="register-role">
            I want to register as
          </label>

          <select
            id="register-role"
            required
            value={form.role}
            onChange={(e) =>
              setForm({ ...form, role: e.target.value })
            }
          >
            <option value="customer">
              Customer — Book services
            </option>

            <option value="provider">
              Service Provider — Offer services
            </option>
          </select>
        </div>

        <div className="auth-field">
          <label htmlFor="register-password">Password</label>

          <div className="auth-password-wrap">
            <input
              id="register-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Create a password"
              autoComplete="new-password"
              minLength={6}
              required
              value={form.password}
              onChange={(e) =>
                setForm({ ...form, password: e.target.value })
              }
            />

            <button
              type="button"
              className="auth-password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>

          <small className="auth-field-hint">
            Use at least 6 characters.
          </small>
        </div>

        <ErrorMessage message={error} />

        <button
          type="submit"
          className="auth-submit"
          disabled={busy}
        >
          {busy ? 'Creating account...' : 'Create your account'}
          {!busy && <span>→</span>}
        </button>

        <p className="auth-switch">
          Already have an account?
          <Link to="/login"> Sign in</Link>
        </p>

      </form>
    </AuthShell>
  );
}

export function AuthShell({ title, subtitle, children }) {
  return (
    <div className="auth-page auth-split">

      <main className="auth-panel">

        <Link to="/" className="auth-brand">
          <img
            src={`${import.meta.env.BASE_URL}serviverse-logo.svg`}
            alt="ServiVerse"
            className="auth-brand-logo"
          />
        </Link>

        <section className="auth-card">

          <div className="auth-eyebrow">
            <span></span>
            LOCAL SERVICE BOOKING PLATFORM
          </div>

          <h1>{title}</h1>

          <p className="auth-description">
            {subtitle}
          </p>

          {children}

        </section>

        <footer className="auth-footer">
          © 2026 ServiVerse. All rights reserved.
        </footer>

      </main>

      <aside className="auth-visual">

        <img
          className="auth-visual-image"
          src="https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=1400&q=85"
          alt="Professional home cleaning service"
        />

        <div className="auth-visual-overlay"></div>

        <div className="auth-visual-content">

          <div className="auth-trust-label">
            <span>✦</span> YOUR HOME, OUR PRIORITY
          </div>

          <h2>
            Quality services.
            <br />
            Trusted professionals.
            <br />
            <span>Happier homes.</span>
          </h2>

          <p>
            Find reliable local professionals for all your
            home service needs. Book easily, save time and
            enjoy peace of mind.
          </p>

          <div className="auth-features">

            <div className="auth-feature">
              <span className="auth-feature-icon">✓</span>

              <div>
                <strong>Trusted Professionals</strong>
                <small>Find reliable service providers</small>
              </div>
            </div>

            <div className="auth-feature">
              <span className="auth-feature-icon">⌂</span>

              <div>
                <strong>Easy Home Booking</strong>
                <small>Book services in a few clicks</small>
              </div>
            </div>

          </div>

          <div className="auth-visual-bottom">
            <span>SERVIVERSE</span>
            <span>MADE FOR YOUR HOME</span>
          </div>

        </div>

      </aside>

    </div>
  );
}
