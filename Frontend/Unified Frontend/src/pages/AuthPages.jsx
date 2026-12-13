
import { useState } from 'react';
import {
  Link,
  Navigate,
  useNavigate,
  useSearchParams
} from 'react-router-dom';

import { useAuth } from '../context/AuthContext';
import { ErrorMessage } from '../components/Feedback';

import './AuthPages.css';

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:3002/api'
).replace(/\/$/, '');

function startSocialLogin(provider, intent, role = 'customer') {
  const params = new URLSearchParams({
    intent,
    role
  });

  window.location.assign(
    `${API_BASE_URL}/auth/oauth/${provider}?${params.toString()}`
  );
}


function SocialAuthButtons({ intent, role = 'customer' }) {
  return (
    <div className="auth-social-section">
      <div className="auth-divider">
        <span></span>
        <small>OR CONTINUE WITH</small>
        <span></span>
      </div>

      <div className="auth-social-buttons">
        <button
          type="button"
          className="auth-social-button"
          onClick={() => startSocialLogin('google', intent, role)}
        >
          <svg
            className="auth-google-icon"
            viewBox="0 0 48 48"
            aria-hidden="true"
          >
            <path
              fill="#4285F4"
              d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11c-.5 2.5-1.9 4.6-4 6v5h6.5c3.8-3.5 6.1-8.6 6.1-14.7Z"
            />
            <path
              fill="#34A853"
              d="M24 44c5.5 0 10.1-1.8 13.5-4.8l-6.5-5c-1.8 1.2-4.1 1.9-7 1.9-5.3 0-9.8-3.6-11.4-8.4H5.9v5.2C9.3 39.5 16 44 24 44Z"
            />
            <path
              fill="#FBBC05"
              d="M12.6 27.7a12 12 0 0 1 0-7.4v-5.2H5.9a20 20 0 0 0 0 17.8l6.7-5.2Z"
            />
            <path
              fill="#EA4335"
              d="M24 11.9c3 0 5.7 1 7.8 3l5.8-5.8C34.1 5.8 29.5 4 24 4 16 4 9.3 8.5 5.9 15.1l6.7 5.2c1.6-4.8 6.1-8.4 11.4-8.4Z"
            />
          </svg>
          <span>Google</span>
        </button>

        <button
          type="button"
          className="auth-social-button"
          onClick={() => startSocialLogin('github', intent, role)}
        >
          <svg
            className="auth-github-icon"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              fill="currentColor"
              d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.55.1.76-.24.76-.54v-2.1c-3.1.67-3.76-1.32-3.76-1.32-.5-1.29-1.24-1.63-1.24-1.63-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15.99 1.7 2.6 1.21 3.23.93.1-.72.39-1.21.7-1.49-2.48-.28-5.09-1.24-5.09-5.52 0-1.22.44-2.22 1.15-3-.12-.28-.5-1.42.11-2.96 0 0 .94-.3 3.08 1.15a10.7 10.7 0 0 1 5.6 0c2.14-1.45 3.08-1.15 3.08-1.15.61 1.54.23 2.68.11 2.96.72.78 1.15 1.78 1.15 3 0 4.29-2.61 5.23-5.1 5.5.4.35.75 1.03.75 2.08v3.08c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z"
            />
          </svg>
          <span>GitHub</span>
        </button>
      </div>
    </div>
  );
}


function getDestination(role) {
  return role === 'customer' ? '/customer/dashboard' : `/${role}`;
}

export function LoginPage() {
  const { login, user, loading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [form, setForm] = useState({
    email: '',
    password: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(
    searchParams.get('socialError') || ''
  );

  if (!loading && user) {
    return <Navigate to={getDestination(user.role)} replace />;
  }

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');

    try {
      const account = await login(form);
      navigate(getDestination(account.role), { replace: true });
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

        <SocialAuthButtons intent="login" />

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
    return <Navigate to={getDestination(user.role)} replace />;
  }

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');

    try {
      const account = await register(form);
      navigate(getDestination(account.role), { replace: true });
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
          <label htmlFor="register-role">I want to register as</label>
          <select
            id="register-role"
            required
            value={form.role}
            onChange={(e) =>
              setForm({ ...form, role: e.target.value })
            }
          >
            <option value="customer">Customer — Book services</option>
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

        <SocialAuthButtons intent="register" role={form.role} />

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

          <p className="auth-description">{subtitle}</p>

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
