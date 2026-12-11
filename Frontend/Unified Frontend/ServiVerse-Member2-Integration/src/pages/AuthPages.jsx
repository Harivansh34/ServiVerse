import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Sun, Moon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { ErrorMessage } from '../components/Feedback';

function dashboardPath(role) {
  if (role === 'customer') return '/customer/dashboard';
  if (role === 'provider') return '/provider';
  if (role === 'admin') return '/admin';
  return '/customer/dashboard';
}

export function LoginPage() {
  const { login, user, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!loading && user) return <Navigate to={dashboardPath(user.role)} replace />;

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const account = await login(form);
      navigate(dashboardPath(account.role), { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to access your account and manage your home services.">
      <form onSubmit={submit} className="auth-form">
        <div className="auth-field">
          <label htmlFor="login-email">Email address</label>
          <input id="login-email" type="email" placeholder="Enter your email address" autoComplete="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
        </div>
        <div className="auth-field">
          <div className="auth-label-row"><label htmlFor="login-password">Password</label></div>
          <div className="auth-password-wrap">
            <input id="login-password" type={showPassword ? 'text' : 'password'} placeholder="Enter your password" autoComplete="current-password" required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
            <button type="button" className="auth-password-toggle" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? 'Hide' : 'Show'}</button>
          </div>
        </div>
        <ErrorMessage message={error} />
        <button type="submit" className="auth-submit" disabled={busy}>{busy ? 'Signing in...' : 'Sign in to your account'}{!busy && <span>→</span>}</button>
        <p className="auth-switch">Don't have an account?<Link to="/register"> Create an account</Link></p>
      </form>
    </AuthShell>
  );
}

export function RegisterPage() {
  const { register, user, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!loading && user) return <Navigate to={dashboardPath(user.role)} replace />;

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const account = await register(form);
      navigate(dashboardPath(account.role), { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Create your account" subtitle="Join ServiVerse and discover trusted professionals for your home.">
      <form onSubmit={submit} className="auth-form">
        <div className="auth-field">
          <label htmlFor="register-name">Full name</label>
          <input id="register-name" type="text" placeholder="Enter your full name" autoComplete="name" required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
        </div>
        <div className="auth-field">
          <label htmlFor="register-email">Email address</label>
          <input id="register-email" type="email" placeholder="Enter your email address" autoComplete="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
        </div>
        <div className="auth-field">
          <label htmlFor="register-phone">Phone number</label>
          <input id="register-phone" type="tel" placeholder="Enter your phone number" autoComplete="tel" required value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} />
        </div>
        <div className="auth-field">
          <label htmlFor="register-password">Password</label>
          <div className="auth-password-wrap">
            <input id="register-password" type={showPassword ? 'text' : 'password'} placeholder="Create a password" autoComplete="new-password" minLength={6} required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
            <button type="button" className="auth-password-toggle" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? 'Hide' : 'Show'}</button>
          </div>
          <small className="auth-field-hint">Use at least 6 characters.</small>
        </div>
        <ErrorMessage message={error} />
        <button type="submit" className="auth-submit" disabled={busy}>{busy ? 'Creating account...' : 'Create your account'}{!busy && <span>→</span>}</button>
        <p className="auth-switch">Already have an account?<Link to="/login"> Sign in</Link></p>
      </form>
    </AuthShell>
  );
}

function AuthShell({ title, subtitle, children }) {
  const { theme, toggleTheme } = useTheme();
  return (
    <div className="auth-page auth-split">
      <main className="auth-panel">
        <button type="button" className="theme-toggle auth-theme-toggle" onClick={toggleTheme} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`} title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>
          {theme === 'light' ? <><Moon size={17} /><span>Dark mode</span></> : <><Sun size={17} /><span>Light mode</span></>}
        </button>
        <Link to="/" className="auth-brand">
          <img src="/serviverse-logo.svg" alt="ServiVerse" className="auth-brand-logo" />
        </Link>
        <section className="auth-card">
          <div className="auth-eyebrow"><span></span> LOCAL SERVICE BOOKING PLATFORM</div>
          <h1>{title}</h1>
          <p className="auth-description">{subtitle}</p>
          {children}
        </section>
        <footer className="auth-footer">© 2026 ServiVerse. All rights reserved.</footer>
      </main>
      <aside className="auth-visual">
        <img className="auth-visual-image" src="https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=1400&q=85" alt="Professional home cleaning service" />
        <div className="auth-visual-overlay"></div>
        <div className="auth-visual-content">
          <div className="auth-trust-label"><span>✦</span> YOUR HOME, OUR PRIORITY</div>
          <h2>Quality services.<br />Trusted professionals.<br /><span>Happier homes.</span></h2>
          <p>Find reliable local professionals for all your home service needs. Book easily, save time and enjoy peace of mind.</p>
          <div className="auth-features">
            <div className="auth-feature"><span className="auth-feature-icon">✓</span><div><strong>Trusted Professionals</strong><small>Find reliable service providers</small></div></div>
            <div className="auth-feature"><span className="auth-feature-icon">⌂</span><div><strong>Easy Home Booking</strong><small>Book services in a few clicks</small></div></div>
          </div>
          <div className="auth-visual-bottom"><span>SERVIVERSE</span><span>MADE FOR YOUR HOME</span></div>
        </div>
      </aside>
    </div>
  );
}
