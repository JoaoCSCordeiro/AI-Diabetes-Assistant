import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import PasswordResetRequest from './PasswordResetRequest';
import { validateLogin, validateRegister } from '../../utils/validators';
import { ValidationErrors } from '../../types/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (options: unknown) => void;
          renderButton: (element: HTMLElement, options: unknown) => void;
          prompt: () => void;
        };
      };
    };
  }
}

const GOOGLE_CLIENT_ID =
  import.meta.env.VITE_GOOGLE_CLIENT_ID ||
  '619816574110-1gb2e4ao9ldhgnqm3nm0he9p7nricnld.apps.googleusercontent.com';

export default function Auth() {
  const navigate = useNavigate();
  const { user, login, loginWithGoogle, register, loading: authLoading } = useAuth();
  const [mode, setMode] = useState<'login' | 'register' | 'reset'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [email, setEmail] = useState('');
  const [componentError, setComponentError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<ValidationErrors>({});
  const [touched, setTouched] = useState({
    username: false,
    email: false,
    password: false,
    confirmPassword: false,
  });
  const googleButtonRef = useRef<HTMLDivElement | null>(null);

  const validate = (
    m: 'login' | 'register' | 'reset',
    values: { username?: string; email?: string; password?: string; confirmPassword?: string },
  ) => {
    if (m === 'register') {
      return validateRegister(values);
    }
    if (m === 'login') {
      return validateLogin(values);
    }
    return {};
  };

  useEffect(() => {
    setFormErrors(validate(mode, { username, email, password, confirmPassword }));
  }, [username, email, password, confirmPassword, mode]);

  const setFieldTouched = (field: keyof typeof touched) =>
    setTouched((prev) => ({ ...prev, [field]: true }));

  useEffect(() => {
    setTouched({ username: false, email: false, password: false, confirmPassword: false });
    setComponentError(null);
  }, [mode]);

  useEffect(() => {
    if (mode !== 'login') return;
    if (!GOOGLE_CLIENT_ID) return;

    const initializeGoogleButton = () => {
      if (!window.google || !googleButtonRef.current) return;

      googleButtonRef.current.innerHTML = '';

      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: async (response: any) => {
          if (response.credential) {
            try {
              await loginWithGoogle(response.credential);
              navigate('/home', { replace: true });
            } catch (error) {
              if (error instanceof Error) {
                setComponentError(error.message);
              } else {
                setComponentError('Falha ao autenticar com Google.');
              }
            }
          }
        },
      });

      window.google.accounts.id.renderButton(googleButtonRef.current, {
        theme: 'outline',
        size: 'large',
        width: '100%',
      });
    };

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[data-google-identity="true"]',
    );

    if (existingScript) {
      if (window.google) {
        initializeGoogleButton();
      } else {
        existingScript.addEventListener('load', initializeGoogleButton);
      }
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.dataset.googleIdentity = 'true';
    script.onload = initializeGoogleButton;
    document.body.appendChild(script);

    return () => {
      script.onload = null;
    };
  }, [mode, navigate, loginWithGoogle]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setComponentError(null);
    setSuccessMessage(null);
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
        setSuccessMessage('Registo efetuado com sucesso! Faça login.');
      }
    } catch (e: unknown) {
      if (e instanceof Error) setComponentError(e.message);
      else setComponentError('An unknown error occurred');
    }
  };

  if (authLoading && !user) {
    return (
      <div className="flex justify-center mt-4">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-300 border-t-slate-900" />
      </div>
    );
  }

  if (mode === 'reset') {
    return (
      <PasswordResetRequest
        onBack={() => {
          setMode('login');
          setSuccessMessage(null);
        }}
      />
    );
  }

  return (
    <div className="flex justify-center items-center min-h-[80vh]">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>{mode === 'login' ? 'Iniciar sessão' : 'Criar conta'}</CardTitle>
          <CardDescription>
            {mode === 'login'
              ? 'Bem-vindo de volta! Introduza os seus dados.'
              : 'Preencha os dados para criar a sua conta.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">Utilizador</Label>
              <Input
                id="username"
                type="text"
                placeholder="Utilizador"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                onBlur={() => setFieldTouched('username')}
                className={touched.username && formErrors.username ? 'border-destructive' : ''}
              />
              {touched.username && formErrors.username && (
                <p className="text-sm text-destructive">{formErrors.username}</p>
              )}
            </div>

            {mode === 'register' && (
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onBlur={() => setFieldTouched('email')}
                  className={touched.email && formErrors.email ? 'border-destructive' : ''}
                />
                {touched.email && formErrors.email && (
                  <p className="text-sm text-destructive">{formErrors.email}</p>
                )}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="password">Palavra-passe</Label>
              <Input
                id="password"
                type="password"
                placeholder="Palavra-passe"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onBlur={() => setFieldTouched('password')}
                className={touched.password && formErrors.password ? 'border-destructive' : ''}
              />
              {touched.password && formErrors.password && (
                <p className="text-sm text-destructive">{formErrors.password}</p>
              )}
            </div>

            {mode === 'register' && (
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirmar palavra-passe</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="Confirmar palavra-passe"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  onBlur={() => setFieldTouched('confirmPassword')}
                  className={
                    touched.confirmPassword && formErrors.confirmPassword
                      ? 'border-destructive'
                      : ''
                  }
                />
                {touched.confirmPassword && formErrors.confirmPassword && (
                  <p className="text-sm text-destructive">{formErrors.confirmPassword}</p>
                )}
              </div>
            )}

            {componentError && (
              <Alert variant="destructive">
                <AlertDescription>{componentError}</AlertDescription>
              </Alert>
            )}

            {successMessage && (
              <Alert className="border-green-500 text-green-700 bg-green-50">
                <AlertDescription>{successMessage}</AlertDescription>
              </Alert>
            )}

            <Button type="submit" className="w-full" disabled={authLoading}>
              {authLoading ? 'A processar...' : mode === 'login' ? 'Entrar' : 'Registar'}
            </Button>

            {mode === 'login' && (
              <>
                <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">
                      ou continuar com
                    </span>
                  </div>
                </div>
                <div ref={googleButtonRef} className="flex justify-center" />
              </>
            )}
          </form>
        </CardContent>
        <CardFooter className="flex flex-col gap-2">
          {mode === 'login' && (
            <Button
              variant="link"
              onClick={() => {
                setMode('reset');
                setSuccessMessage(null);
              }}
              className="text-sm text-muted-foreground"
            >
              Esqueceu-se da palavra-passe?
            </Button>
          )}
          <Button
            variant="link"
            onClick={() => {
              setMode(mode === 'login' ? 'register' : 'login');
              setSuccessMessage(null);
            }}
            className="text-sm"
          >
            {mode === 'login' ? 'Precisa de uma conta? Registar' : 'Já tem conta? Entrar'}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
