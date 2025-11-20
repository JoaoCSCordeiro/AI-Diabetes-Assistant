import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import PasswordResetRequest from './PasswordResetRequest';

export default function Auth() {
  const { user, login, register, logout, loading: authLoading } = useAuth();
  const [mode, setMode] = useState('login'); // 'login', 'register', or 'reset'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [email, setEmail] = useState('');
  const [componentError, setComponentError] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [touched, setTouched] = useState({ username: false, email: false, password: false, confirmPassword: false });

  // Shared validator that can work for both modes
  const validate = (m, values) => {
    const errs = {};
    const u = (values.username || '').trim();
    const p = values.password || '';
    const cp = values.confirmPassword || '';
    const e = (values.email || '').trim();

    if (!u || u.length < 3) {
      errs.username = 'Username must be at least 3 characters.';
    }

    if (m === 'register') {
      if (!e || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) {
        errs.email = 'Please enter a valid email address.';
      }
      if (!p || p.length < 8) {
        errs.password = 'Password must be at least 8 characters.';
      }
      if (p !== cp) {
        errs.confirmPassword = 'Passwords do not match.';
      }
    } else {
      // login mode: keep it simple and friendly
      if (!p) {
        errs.password = 'Password is required.';
      }
    }

    return errs;
  };

  // Live-validate as the user types or switches mode
  useEffect(() => {
    setFormErrors(validate(mode, { username, email, password, confirmPassword }));
  }, [username, email, password, mode]);

  const setFieldTouched = (field) =>
    setTouched((prev) => ({ ...prev, [field]: true }));

  const validateRegister = () => {
    const errs = {};
    if (!username || username.length < 3) {
      errs.username = 'Username must be at least 3 characters.';
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errs.email = 'Please enter a valid email address.';
    }
    if (!password || password.length < 8) {
      errs.password = 'Password must be at least 8 characters.';
    }
    if (password !== confirmPassword) {
      errs.confirmPassword = 'Passwords do not match.';
    }
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setComponentError(null);
    // Show all errors after submit attempt
    setTouched({ username: true, email: true, password: true, confirmPassword: true });
    const currentErrors = validate(mode, { username, email, password, confirmPassword });
    setFormErrors(currentErrors);
    if (Object.keys(currentErrors).length > 0) {
      return;
    }

    try {
      if (mode === 'login') {
        await login(username, password);
      } else {
        await register(username, password, email, confirmPassword);
        setMode('login');
        setTouched({ username: false, email: false, password: false });
        alert('Registration successful! Please log in.');
      }
    } catch (e) {
      setComponentError(e.message);
    }
  };

  // If user is logged in, show profile and logout button
  if (user) {
    return (
      <div className="rounded-lg border bg-white p-6 shadow-sm">
        <h1 className="mb-4 text-2xl font-semibold">Welcome, {user.username}!</h1>
        <p className="text-slate-600">You are logged in as {user.email}.</p>
        <button
          onClick={logout}
          className="mt-4 w-full rounded-md bg-slate-600 px-4 py-2 text-white hover:bg-slate-700"
        >
          Logout
        </button>
      </div>
    );
  }

  // While checking for an existing token, show a loader
  if (authLoading && !user) {
    return (
      <div className="flex justify-center mt-4">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-300 border-t-slate-900" />
      </div>
    );
  }

  // Show password reset form
  if (mode === 'reset') {
    return <PasswordResetRequest onBack={() => setMode('login')} />;
  }

  // Show login/register form
  return (
    <div className="rounded-lg border bg-white p-6 shadow-sm">
      <h1 className="mb-4 text-2xl font-semibold">{mode === 'login' ? 'Login' : 'Register'}</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            onBlur={() => setFieldTouched('username')}
            className={`w-full rounded-md border px-3 py-2 ${touched.username && formErrors.username ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}`}
            aria-invalid={touched.username && !!formErrors.username}
            aria-describedby={touched.username && formErrors.username ? 'username-error' : undefined}
            required
          />
          {touched.username && formErrors.username && (
            <p id="username-error" className="mt-1 text-sm text-red-600">{formErrors.username}</p>
          )}
        </div>
        {mode === 'register' && (
          <div>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => setFieldTouched('email')}
              className={`w-full rounded-md border px-3 py-2 ${touched.email && formErrors.email ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}`}
              aria-invalid={touched.email && !!formErrors.email}
              aria-describedby={touched.email && formErrors.email ? 'email-error' : undefined}
              required
            />
            {formErrors.email && (
              <p id="email-error" className="mt-1 text-sm text-red-600">{formErrors.email}</p>
            )}
          </div>
        )}
        <div>
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onBlur={() => setFieldTouched('password')}
            className={`w-full rounded-md border px-3 py-2 ${touched.password && formErrors.password ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}`}
            aria-invalid={touched.password && !!formErrors.password}
            aria-describedby={touched.password && formErrors.password ? 'password-error' : undefined}
            required
          />
          {touched.password && formErrors.password && (
            <p id="password-error" className="mt-1 text-sm text-red-600">{formErrors.password}</p>
          )}
        </div>
        {mode === 'register' && (
          <div>
            <input
              type="password"
              placeholder="Confirm password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              onBlur={() => setFieldTouched('confirmPassword')}
              className={`w-full rounded-md border px-3 py-2 ${touched.confirmPassword && formErrors.confirmPassword ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}`}
              aria-invalid={touched.confirmPassword && !!formErrors.confirmPassword}
              aria-describedby={touched.confirmPassword && formErrors.confirmPassword ? 'confirm-password-error' : undefined}
              required
            />
            {touched.confirmPassword && formErrors.confirmPassword && (
              <p id="confirm-password-error" className="mt-1 text-sm text-red-600">{formErrors.confirmPassword}</p>
            )}
          </div>
        )}
        <button type="submit" disabled={authLoading} className="w-full rounded-md bg-slate-900 px-4 py-2 text-white hover:bg-slate-800 disabled:opacity-50">
          {authLoading ? 'Processing...' : (mode === 'login' ? 'Login' : 'Register')}
        </button>
      </form>
      {componentError && <div className="mt-4 rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-800">{componentError}</div>}
      
      {mode === 'login' && (
        <div className="mt-4 text-center">
          <button
            onClick={() => setMode('reset')}
            className="text-sm text-slate-600 hover:underline"
          >
            Forgot your password?
          </button>
        </div>
      )}
      
      <div className="mt-2 text-center">
        <button onClick={() => setMode(mode === 'login' ? 'register' : 'login')} className="text-sm text-slate-600 hover:underline">
          {mode === 'login' ? 'Need an account? Register' : 'Already have an account? Login'}
        </button>
      </div>
    </div>
  );
}