import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { authService } from '../../services/authService';
import { validatePassword, validateConfirmPassword } from '../../utils/validators';

export default function PasswordResetConfirm() {
  const { uidb64, token } = useParams<{ uidb64: string; token: string }>();
  const navigate = useNavigate();
  
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [touched, setTouched] = useState({ newPassword: false, confirmPassword: false });

  const newPasswordError = touched.newPassword ? validatePassword(newPassword) : null;
  const confirmPasswordError = touched.confirmPassword ? validateConfirmPassword(newPassword, confirmPassword) : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setTouched({ newPassword: true, confirmPassword: true });

    const newPasswordValidation = validatePassword(newPassword);
    const confirmPasswordValidation = validateConfirmPassword(newPassword, confirmPassword);

    if (newPasswordValidation || confirmPasswordValidation) {
      return;
    }

    if (!uidb64 || !token) {
      setError('Link de recuperação inválido.');
      return;
    }

    setLoading(true);

    try {
      await authService.confirmPasswordReset(uidb64, token, newPassword);
      setSuccess(true);
      // Redirect to login after 3 seconds
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message);
      else setError('Falha ao redefinir palavra-passe. O link pode ser inválido ou ter expirado.');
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
          <h1 className="text-2xl font-semibold text-green-900">Palavra-passe redefinida!</h1>
        </div>
        
        <div className="mb-6 space-y-3 text-slate-700">
          <p>A sua palavra-passe foi redefinida com sucesso.</p>
          <p className="text-sm text-slate-600">
            Vai ser redirecionado para o login em poucos segundos...
          </p>
        </div>

        <button
          onClick={() => navigate('/login')}
          className="w-full rounded-md bg-slate-900 px-4 py-2 text-white hover:bg-slate-800"
        >
          Ir para o login agora
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-lg border bg-white p-6 shadow-sm">
      <h1 className="mb-2 text-2xl font-semibold">Definir nova palavra-passe</h1>
      <p className="mb-6 text-sm text-slate-600">
        Introduza a nova palavra-passe.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <input
            type="password"
            placeholder="Nova palavra-passe"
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
            Deve ter pelo menos 8 caracteres com letras e números
          </p>
        </div>

        <div>
          <input
            type="password"
            placeholder="Confirmar nova palavra-passe"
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
          {loading ? 'A redefinir...' : 'Redefinir palavra-passe'}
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
          Voltar ao login
        </button>
      </div>
    </div>
  );
}
