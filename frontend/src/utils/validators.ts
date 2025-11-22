import { ValidationErrors } from '../types/auth';

export const validateEmail = (email: string): string | null => {
  const trimmed = (email || '').trim();
  if (!trimmed) return 'Email é obrigatório.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return 'Introduza um email válido.';
  }
  return null;
};

export const validateUsername = (username: string): string | null => {
  const trimmed = (username || '').trim();
  if (!trimmed || trimmed.length < 3) {
    return 'Nome de utilizador deve ter pelo menos 3 caracteres.';
  }
  return null;
};

export const validatePassword = (password: string): string | null => {
  if (!password) return 'Palavra-passe é obrigatória.';
  if (password.length < 8) {
    return 'A palavra-passe deve ter pelo menos 8 caracteres.';
  }
  // Check for complexity (at least one letter and one number)
  if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
    return 'A palavra-passe deve conter letras e números.';
  }
  return null;
};

export const validateConfirmPassword = (password: string, confirmPassword: string): string | null => {
  if (!confirmPassword) return 'Confirme a palavra-passe.';
  if (password !== confirmPassword) {
    return 'As palavras-passe não coincidem.';
  }
  return null;
};

export const validateLogin = ({ username, password }: { username?: string; password?: string }): ValidationErrors => {
  const errors: ValidationErrors = {};
  // Login validation can be less strict or just check for presence
  if (!username) errors.username = 'Nome de utilizador é obrigatório.';
  if (!password) errors.password = 'Palavra-passe é obrigatória.';
  return errors;
};

export const validateRegister = ({ username, email, password, confirmPassword }: { username?: string; email?: string; password?: string; confirmPassword?: string }): ValidationErrors => {
  const errors: ValidationErrors = {};
  
  const uErr = validateUsername(username || '');
  if (uErr) errors.username = uErr;

  const eErr = validateEmail(email || '');
  if (eErr) errors.email = eErr;

  const pErr = validatePassword(password || '');
  if (pErr) errors.password = pErr;

  const cpErr = validateConfirmPassword(password || '', confirmPassword || '');
  if (cpErr) errors.confirmPassword = cpErr;

  return errors;
};
