import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Auth from '../src/components/domain/Auth';
import { useAuth } from '../src/context/AuthContext';
import type { AuthContextValue } from '../src/types/auth';

vi.mock('../src/context/AuthContext', () => ({
  useAuth: vi.fn(),
}));

const useAuthMock = vi.mocked(useAuth);

const buildAuthValue = (overrides: Partial<AuthContextValue>): AuthContextValue => ({
  user: null,
  profile: null,
  accessToken: null,
  token: null,
  refreshToken: null,
  loading: false,
  error: null,
  login: vi.fn(),
  logout: vi.fn(),
  register: vi.fn(),
  fetchWithAuth: vi.fn(),
  refreshAccess: vi.fn(),
  refreshProfile: vi.fn(),
  ...overrides,
});

describe('Auth component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows validation errors when login fields are empty', async () => {
    useAuthMock.mockReturnValue(buildAuthValue({}));

    render(<Auth />);

    const loginButton = screen.getByRole('button', { name: /login/i });
    const form = loginButton.closest('form');
    if (form) {
      form.noValidate = true;
    }

    await userEvent.click(loginButton);

    expect(await screen.findByText(/username is required/i)).toBeInTheDocument();
    expect(screen.getByText(/password is required/i)).toBeInTheDocument();
  });

  it('calls login with provided credentials', async () => {
    const login = vi.fn().mockResolvedValue(undefined);
    useAuthMock.mockReturnValue(buildAuthValue({ login }));

    render(<Auth />);

    await userEvent.type(screen.getByPlaceholderText(/username/i), 'tester');
    await userEvent.type(screen.getByPlaceholderText(/password/i), 'password1');
    await userEvent.click(screen.getByRole('button', { name: /login/i }));

    await waitFor(() => expect(login).toHaveBeenCalledWith('tester', 'password1'));
  });

  it('registers a user and returns to login mode', async () => {
    const register = vi.fn().mockResolvedValue({
      id: 42,
      username: 'newbie',
      email: 'newbie@example.com',
    });
    useAuthMock.mockReturnValue(buildAuthValue({ register }));

    vi.spyOn(window, 'alert').mockImplementation(() => undefined);

    render(<Auth />);

    await userEvent.click(screen.getByRole('button', { name: /need an account\? register/i }));
    await userEvent.type(screen.getByPlaceholderText('Username'), 'newbie');
    await userEvent.type(screen.getByPlaceholderText('Email'), 'newbie@example.com');
    await userEvent.type(screen.getByPlaceholderText('Password'), 'password1');
    await userEvent.type(screen.getByPlaceholderText('Confirm password'), 'password1');
    await userEvent.click(screen.getByRole('button', { name: /^register$/i }));

    await waitFor(() =>
      expect(register).toHaveBeenCalledWith('newbie', 'password1', 'newbie@example.com', 'password1'),
    );

    expect(await screen.findByRole('heading', { name: /login/i })).toBeInTheDocument();
  });
});
