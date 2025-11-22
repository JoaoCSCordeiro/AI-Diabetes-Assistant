import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import PasswordResetRequest from './PasswordResetRequest';
import { validateLogin, validateRegister } from '../../utils/validators';
import { ValidationErrors } from '../../types/auth';

export default function Auth() {
  const navigate = useNavigate();
  const { user, login, register, loading: authLoading } = useAuth();
  const [mode, setMode] = useState<'login' | 'register' | 'reset'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [email, setEmail] = useState('');
  const [componentError, setComponentError] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<ValidationErrors>({});
  const [touched, setTouched] = useState({ username: false, email: false, password: false, confirmPassword: false });

  // Shared validator that can work for both modes
  const validate = (m: 'login' | 'register' | 'reset', values: { username?: string; email?: string; password?: string; confirmPassword?: string }) => {
    if (m === 'register') {
      return validateRegister(values);
    }
    if (m === 'login') {
      return validateLogin(values);
    }
    return {};
  };

  // Live-validate as the user types or switches mode
  useEffect(() => {
    setFormErrors(validate(mode, { username, email, password, confirmPassword }));
  }, [username, email, password, confirmPassword, mode]);

  const setFieldTouched = (field: keyof typeof touched) =>
    setTouched((prev) => ({ ...prev, [field]: true }));

  // Reset visual error state when switching between modes
  useEffect(() => {
    setTouched({ username: false, email: false, password: false, confirmPassword: false });
    setComponentError(null);
  }, [mode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setComponentError(null);
    // Show all errors after submit attempt
    setTouched(
      mode === 'register'
        ? { username: true, email: true, password: true, confirmPassword: true }
        : { username: true, email: false, password: true, confirmPassword: false },
    );
    const currentErrors = validate(mode, { username, email, password, confirmPassword });
    setFormErrors(currentErrors);
    if (Object.keys(currentErrors).length > 0) {
      return;
    }

    try {
      if (mode === 'login') {
        await login(username, password);
        navigate('/home', { replace: true });
      } else {
        await register(username, password, email, confirmPassword);
        setMode('login');
        setTouched({ username: false, email: false, password: false, confirmPassword: false });
        alert('Registo efetuado com sucesso! Faça login.');
      }
    } catch (e: unknown) {
      if (e instanceof Error) setComponentError(e.message);
      else setComponentError('An unknown error occurred');
    }
  };

  // Se autenticado, a rota /home renderiza o Intro; aqui mantemos apenas formulários.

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
      <h1 className="mb-4 text-2xl font-semibold">{mode === 'login' ? 'Iniciar sessão' : 'Criar conta'}</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <input
            type="text"
            placeholder="Utilizador"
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
            {touched.email && formErrors.email && (
              <p id="email-error" className="mt-1 text-sm text-red-600">{formErrors.email}</p>
            )}
          </div>
        )}
        <div>
          <input
            type="password"
            placeholder="Palavra-passe"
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
              placeholder="Confirmar palavra-passe"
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
          {authLoading ? 'A processar...' : (mode === 'login' ? 'Entrar' : 'Registar')}
        </button>
      </form>
      {componentError && <div className="mt-4 rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-800">{componentError}</div>}
      
      {mode === 'login' && (
        <div className="mt-4 text-center">
          <button
            onClick={() => setMode('reset')}
            className="text-sm text-slate-600 hover:underline"
          >
            Esqueceu-se da palavra-passe?
          </button>
        </div>
      )}
      
      <div className="mt-2 text-center">
        <button onClick={() => setMode(mode === 'login' ? 'register' : 'login')} className="text-sm text-slate-600 hover:underline">
          {mode === 'login' ? 'Precisa de uma conta? Registar' : 'Já tem conta? Entrar'}
        </button>
      </div>
    </div>
  );
}
