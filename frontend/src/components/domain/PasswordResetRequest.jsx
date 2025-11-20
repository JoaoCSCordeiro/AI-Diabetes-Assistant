import React, { useState } from 'react';

export default function PasswordResetRequest({ onBack }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [touched, setTouched] = useState(false);

  const validateEmail = (email) => {
    const trimmed = email.trim();
    if (!trimmed) {
      return 'Email is required.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      return 'Please enter a valid email address.';
    }
    return null;
  };

  const emailError = touched ? validateEmail(email) : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setTouched(true);

    const validationError = validateEmail(email);
    if (validationError) {
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('http://localhost:8000/api/password/reset/request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: email.trim() }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(true);
      } else {
        setError(data.detail || 'Failed to send reset email. Please try again.');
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
          <h1 className="text-2xl font-semibold text-green-900">Check Your Email</h1>
        </div>
        
        <div className="mb-6 space-y-3 text-slate-700">
          <p>
            If an account exists with the email <strong>{email}</strong>, we've sent a password reset link.
          </p>
          <p className="text-sm text-slate-600">
            Please check your inbox and follow the instructions to reset your password. The link will expire in 3 days.
          </p>
          <p className="text-sm text-slate-600">
            If you don't receive an email within a few minutes, check your spam folder.
          </p>
        </div>

        <button
          onClick={onBack}
          className="w-full rounded-md bg-slate-900 px-4 py-2 text-white hover:bg-slate-800"
        >
          Back to Login
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-lg border bg-white p-6 shadow-sm">
      <h1 className="mb-2 text-2xl font-semibold">Reset Password</h1>
      <p className="mb-6 text-sm text-slate-600">
        Enter your email address and we'll send you a link to reset your password.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onBlur={() => setTouched(true)}
            className={`w-full rounded-md border px-3 py-2 ${
              emailError ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''
            }`}
            aria-invalid={!!emailError}
            aria-describedby={emailError ? 'email-error' : undefined}
            disabled={loading}
            required
          />
          {emailError && (
            <p id="email-error" className="mt-1 text-sm text-red-600">
              {emailError}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading || !!emailError}
          className="w-full rounded-md bg-slate-900 px-4 py-2 text-white hover:bg-slate-800 disabled:opacity-50"
        >
          {loading ? 'Sending...' : 'Send Reset Link'}
        </button>
      </form>

      {error && (
        <div className="mt-4 rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <div className="mt-4 text-center">
        <button
          onClick={onBack}
          className="text-sm text-slate-600 hover:underline"
        >
          Back to Login
        </button>
      </div>
    </div>
  );
}
