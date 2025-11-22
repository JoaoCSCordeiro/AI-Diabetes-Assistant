import React, { useState } from 'react';
import { authService } from '../../services/authService';
import { validateEmail } from '../../utils/validators';

interface PasswordResetRequestProps {
  onBack: () => void;
}

export default function PasswordResetRequest({ onBack }: PasswordResetRequestProps) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [touched, setTouched] = useState(false);

  const emailError = touched ? validateEmail(email) : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setTouched(true);

    const validationError = validateEmail(email);
    if (validationError) {
      return;
    }

    setLoading(true);

    try {
      await authService.requestPasswordReset(email);
      setSuccess(true);
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message);
      else setError('Failed to send reset email. Please try again.');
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
          <h1 className="text-2xl font-semibold text-green-900">Verifique o seu email</h1>
        </div>
        
        <div className="mb-6 space-y-3 text-slate-700">
          <p>
            Se existir uma conta com o email <strong>{email}</strong>, enviámos um link para redefinir a palavra-passe.
          </p>
          <p className="text-sm text-slate-600">
            Verifique a caixa de entrada e siga as instruções para redefinir a palavra-passe. O link expira em 3 dias.
          </p>
          <p className="text-sm text-slate-600">
            Se não receber o email em poucos minutos, confirme a pasta de spam.
          </p>
        </div>

        <button
          onClick={onBack}
          className="w-full rounded-md bg-slate-900 px-4 py-2 text-white hover:bg-slate-800"
        >
          Voltar ao login
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-lg border bg-white p-6 shadow-sm">
      <h1 className="mb-2 text-2xl font-semibold">Recuperar palavra-passe</h1>
      <p className="mb-6 text-sm text-slate-600">
        Introduza o seu email e enviaremos um link para redefinir a palavra-passe.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <input
            type="email"
            placeholder="Email"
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
          {loading ? 'A enviar...' : 'Enviar link de recuperação'}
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
          Voltar ao login
        </button>
      </div>
    </div>
  );
}
