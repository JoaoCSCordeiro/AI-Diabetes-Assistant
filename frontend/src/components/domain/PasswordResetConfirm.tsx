import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { authService } from '../../services/authService';
import { validatePassword, validateConfirmPassword } from '../../utils/validators';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle2 } from 'lucide-react';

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
  const confirmPasswordError = touched.confirmPassword
    ? validateConfirmPassword(newPassword, confirmPassword)
    : null;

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
      <div className="flex justify-center items-center min-h-[80vh]">
        <Card className="w-full max-w-md">
          <CardHeader>
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle2 className="h-6 w-6 text-green-600" />
              <CardTitle className="text-green-900">Palavra-passe redefinida!</CardTitle>
            </div>
            <CardDescription>A sua palavra-passe foi redefinida com sucesso.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Vai ser redirecionado para o login em poucos segundos...
            </p>
          </CardContent>
          <CardFooter>
            <Button onClick={() => navigate('/login')} className="w-full">
              Ir para o login agora
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex justify-center items-center min-h-[80vh]">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Definir nova palavra-passe</CardTitle>
          <CardDescription>Introduza a nova palavra-passe.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Input
                type="password"
                placeholder="Nova palavra-passe"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                onBlur={() => setTouched((prev) => ({ ...prev, newPassword: true }))}
                className={newPasswordError ? 'border-destructive' : ''}
                disabled={loading}
                required
              />
              {newPasswordError && <p className="text-sm text-destructive">{newPasswordError}</p>}
              <p className="text-xs text-muted-foreground">
                Deve ter pelo menos 8 caracteres com letras e números
              </p>
            </div>

            <div className="space-y-2">
              <Input
                type="password"
                placeholder="Confirmar nova palavra-passe"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                onBlur={() => setTouched((prev) => ({ ...prev, confirmPassword: true }))}
                className={confirmPasswordError ? 'border-destructive' : ''}
                disabled={loading}
                required
              />
              {confirmPasswordError && (
                <p className="text-sm text-destructive">{confirmPasswordError}</p>
              )}
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <Button
              type="submit"
              className="w-full"
              disabled={loading || !!newPasswordError || !!confirmPasswordError}
            >
              {loading ? 'A redefinir...' : 'Redefinir palavra-passe'}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="justify-center">
          <Button
            variant="link"
            onClick={() => navigate('/login')}
            className="text-sm text-muted-foreground"
          >
            Voltar ao login
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
