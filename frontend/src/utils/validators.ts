import { ValidationErrors } from '../types/auth';

export const validateEmail = (email: string): string | null => {
  const trimmed = (email || '').trim();
  if (!trimmed) return 'Email is required.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return 'Please enter a valid email address.';
  }
  return null;
};

export const validateUsername = (username: string): string | null => {
  const trimmed = (username || '').trim();
  if (!trimmed || trimmed.length < 3) {
    return 'Username must be at least 3 characters.';
  }
  return null;
};

export const validatePassword = (password: string): string | null => {
  if (!password) return 'Password is required.';
  if (password.length < 8) {
    return 'Password must be at least 8 characters.';
  }
  // Check for complexity (at least one letter and one number)
  if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
    return 'Password must contain both letters and numbers.';
  }
  return null;
};

export const validateConfirmPassword = (password: string, confirmPassword: string): string | null => {
  if (!confirmPassword) return 'Please confirm your password.';
  if (password !== confirmPassword) {
    return 'Passwords do not match.';
  }
  return null;
};

export const validateLogin = ({ username, password }: { username?: string; password?: string }): ValidationErrors => {
  const errors: ValidationErrors = {};
  // Login validation can be less strict or just check for presence
  if (!username) errors.username = 'Username is required.';
  if (!password) errors.password = 'Password is required.';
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
