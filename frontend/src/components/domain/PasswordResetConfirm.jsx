import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

export default function PasswordResetConfirm() {
  const { uidb64, token } = useParams();
  const navigate = useNavigate();
  
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [touched, setTouched] = useState({ newPassword: false, confirmPassword: false });

  const validatePassword = (password) => {
    if (!password) {
      return 'Password is required.';
    }
    if (password.length < 8) {
      return 'Password must be at least 8 characters.';
    }
    // Check for complexity (at least one letter and one number)
    if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
      return 'Password must contain both letters and numbers.';
    }
    return null;
  };

  const validateConfirmPassword = (confirm, original) => {
    if (!confirm) {
      return 'Please confirm your password.';
    }
    if (confirm !== original) {
      return 'Passwords do not match.';
    }
    return null;
  };

  const newPasswordError = touched.newPassword ? validatePassword(newPassword) : null;
  const confirmPasswordError = touched.confirmPassword ? validateConfirmPassword(confirmPassword, newPassword) : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setTouched({ newPassword: true, confirmPassword: true });

    const newPasswordValidation = validatePassword(newPassword);
    const confirmPasswordValidation = validateConfirmPassword(confirmPassword, newPassword);

    if (newPasswordValidation || confirmPasswordValidation) {
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('http://localhost:8000/api/password/reset/confirm', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          uidb64,
          token,
          new_password: newPassword,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(true);
        // Redirect to login after 3 seconds
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      } else {
        setError(data.detail || 'Failed to reset password. The link may be invalid or expired.');
      }
    } catch (err) {
      setError('Network error. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="rounded-lg border bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h1 className="text-2xl font-semibold text-green-900">Password Reset Successful!</h1>
        </div>
        
        <div className="mb-6 space-y-3 text-slate-700">
          <p>Your password has been reset successfully.</p>
          <p className="text-sm text-slate-600">
            You will be redirected to the login page in a few seconds...
          </p>
        </div>

        <button
          onClick={() => navigate('/login')}
          className="w-full rounded-md bg-slate-900 px-4 py-2 text-white hover:bg-slate-800"
        >
          Go to Login Now
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-lg border bg-white p-6 shadow-sm">
      <h1 className="mb-2 text-2xl font-semibold">Set New Password</h1>
      <p className="mb-6 text-sm text-slate-600">
        Please enter your new password below.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <input
            type="password"
            placeholder="New password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            onBlur={() => setTouched(prev => ({ ...prev, newPassword: true }))}
            className={`w-full rounded-md border px-3 py-2 ${
              newPasswordError ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''
            }`}
            aria-invalid={!!newPasswordError}
            aria-describedby={newPasswordError ? 'new-password-error' : undefined}
            disabled={loading}
            required
          />
          {newPasswordError && (
            <p id="new-password-error" className="mt-1 text-sm text-red-600">
              {newPasswordError}
            </p>
          )}
          <p className="mt-1 text-xs text-slate-500">
            Must be at least 8 characters with letters and numbers
          </p>
        </div>

        <div>
          <input
            type="password"
            placeholder="Confirm new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            onBlur={() => setTouched(prev => ({ ...prev, confirmPassword: true }))}
            className={`w-full rounded-md border px-3 py-2 ${
              confirmPasswordError ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''
            }`}
            aria-invalid={!!confirmPasswordError}
            aria-describedby={confirmPasswordError ? 'confirm-password-error' : undefined}
            disabled={loading}
            required
          />
          {confirmPasswordError && (
            <p id="confirm-password-error" className="mt-1 text-sm text-red-600">
              {confirmPasswordError}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading || !!newPasswordError || !!confirmPasswordError}
          className="w-full rounded-md bg-slate-900 px-4 py-2 text-white hover:bg-slate-800 disabled:opacity-50"
        >
          {loading ? 'Resetting Password...' : 'Reset Password'}
        </button>
      </form>

      {error && (
        <div className="mt-4 rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <div className="mt-4 text-center">
        <button
          onClick={() => navigate('/login')}
          className="text-sm text-slate-600 hover:underline"
        >
          Back to Login
        </button>
      </div>
    </div>
  );
}
