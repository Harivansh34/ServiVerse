
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthShell } from './AuthPages';

import {
  requestPasswordResetOtp,
  verifyPasswordResetOtp,
  resetPassword,
} from '../services/api';

export default function ForgotPasswordPage() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');

    try {
      const result = await requestPasswordResetOtp(email);
      setMessage(result.message || 'If an account exists, an OTP will be sent.');
      setStep(2);
    } catch (err) {
      setError(err.message || 'Unable to send OTP.');
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');

    try {
      const result = await verifyPasswordResetOtp(email, otp);
      setResetToken(result.resetToken);
      setMessage('OTP verified successfully. Set your new password.');
      setStep(3);
    } catch (err) {
      setError(err.message || 'OTP verification failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (password.length < 6) {
      setError('Password must contain at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setBusy(true);

    try {
      const result = await resetPassword(email, resetToken, password);
      setMessage(result.message || 'Password reset successfully.');

      setTimeout(() => {
        navigate('/login', { replace: true });
      }, 1200);
    } catch (err) {
      setError(err.message || 'Unable to reset password.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title={
        step === 1
          ? 'Forgot your password?'
          : step === 2
            ? 'Verify your OTP'
            : 'Create a new password'
      }
      subtitle={
        step === 1
          ? 'Enter your registered email address to receive a password reset OTP.'
          : step === 2
            ? 'Enter the six-digit OTP sent to your email address.'
            : 'Choose a new password for your ServiVerse account.'
      }
    >
      <div className="auth-form">
        {step === 1 && (
          <form onSubmit={handleSendOtp}>
            <div className="auth-field">
              <label htmlFor="forgot-email">Email address</label>
              <input
                id="forgot-email"
                type="email"
                placeholder="Enter your registered email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            {error && <p className="auth-error">{error}</p>}
            {message && <p className="auth-success">{message}</p>}

            <button className="auth-submit" type="submit" disabled={busy}>
              {busy ? 'Sending OTP...' : 'Send OTP'}
              {!busy && <span>→</span>}
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleVerifyOtp}>
            <div className="auth-field">
              <label htmlFor="reset-otp">Six-digit OTP</label>
              <input
                id="reset-otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="Enter OTP"
                maxLength={6}
                required
                value={otp}
                onChange={(e) =>
                  setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))
                }
              />
            </div>

            {error && <p className="auth-error">{error}</p>}
            {message && <p className="auth-success">{message}</p>}

            <button className="auth-submit" type="submit" disabled={busy}>
              {busy ? 'Verifying...' : 'Verify OTP'}
              {!busy && <span>→</span>}
            </button>

            <button
              type="button"
              className="auth-back-button"
              disabled={busy}
              onClick={handleSendOtp}
            >
              Resend OTP
            </button>
          </form>
        )}

        {step === 3 && (
          <form onSubmit={handleResetPassword}>
            <div className="auth-field">
              <label htmlFor="new-password">New password</label>
              <input
                id="new-password"
                type="password"
                autoComplete="new-password"
                placeholder="Enter new password"
                minLength={6}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div className="auth-field">
              <label htmlFor="confirm-password">Confirm new password</label>
              <input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                placeholder="Confirm new password"
                minLength={6}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>

            {error && <p className="auth-error">{error}</p>}
            {message && <p className="auth-success">{message}</p>}

            <button className="auth-submit" type="submit" disabled={busy}>
              {busy ? 'Resetting password...' : 'Reset Password'}
              {!busy && <span>→</span>}
            </button>
          </form>
        )}

        <p className="auth-switch">
          Remember your password?
          <Link to="/login"> Sign in</Link>
        </p>
      </div>
    </AuthShell>
  );
}
