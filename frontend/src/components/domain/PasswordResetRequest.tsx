import React, { useState } from 'react';
import { authService } from '../../services/authService';
import { validateEmail } from '../../utils/validators';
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
      <div className="flex justify-center items-center min-h-[80vh]">
        <Card className="w-full max-w-md">
          <CardHeader>
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle2 className="h-6 w-6 text-green-600" />
              <CardTitle className="text-green-900">Verifique o seu email</CardTitle>
            </div>
            <CardDescription>
              Se existir uma conta com o email <strong>{email}</strong>, enviámos um link para
              redefinir a palavra-passe.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            <p>
              Verifique a caixa de entrada e siga as instruções para redefinir a palavra-passe. O
              link expira em 3 dias.
            </p>
            <p>Se não receber o email em poucos minutos, confirme a pasta de spam.</p>
          </CardContent>
          <CardFooter>
            <Button onClick={onBack} className="w-full">
              Voltar ao login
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
          <CardTitle>Recuperar palavra-passe</CardTitle>
          <CardDescription>
            Introduza o seu email e enviaremos um link para redefinir a palavra-passe.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => setTouched(true)}
                className={emailError ? 'border-destructive' : ''}
                disabled={loading}
                required
              />
              {emailError && <p className="text-sm text-destructive">{emailError}</p>}
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <Button type="submit" className="w-full" disabled={loading || !!emailError}>
              {loading ? 'A enviar...' : 'Enviar link de recuperação'}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="justify-center">
          <Button variant="link" onClick={onBack} className="text-sm text-muted-foreground">
            Voltar ao login
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
