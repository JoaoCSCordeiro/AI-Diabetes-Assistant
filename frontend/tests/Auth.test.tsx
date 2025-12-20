import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Auth from '../src/components/domain/Auth';
import { useAuth } from '../src/context/AuthContext';
import type { AuthContextValue } from '../src/types/auth';

vi.mock('../src/context/AuthContext', () => ({
  useAuth: vi.fn(),
}));

const useAuthMock = vi.mocked(useAuth);

const renderWithRouter = (ui: React.ReactElement) => render(<MemoryRouter>{ui}</MemoryRouter>);

const buildAuthValue = (overrides: Partial<AuthContextValue>): AuthContextValue => {
  const { profile, refreshProfile, ...rest } = overrides;
  return {
    user: null,
    accessToken: null,
    token: null,
    refreshToken: null,
    loading: false,
    error: null,
    login: vi.fn(),
    loginWithGoogle: vi.fn(),
    logout: vi.fn(),
    register: vi.fn(),
    fetchWithAuth: vi.fn(),
    refreshAccess: vi.fn(),
    profile: profile ?? null,
    refreshProfile: refreshProfile ?? vi.fn(),
    ...rest,
  };
};

describe('Auth component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows validation errors when login fields are empty', async () => {
    useAuthMock.mockReturnValue(buildAuthValue({}));

    renderWithRouter(<Auth />);

    const loginButton = screen.getByRole('button', { name: /entrar/i });
    const form = loginButton.closest('form');
    if (form) {
      form.noValidate = true;
    }

    await userEvent.click(loginButton);

    expect(await screen.findByText(/nome de utilizador é obrigatório/i)).toBeInTheDocument();
    expect(screen.getByText(/palavra-passe é obrigatória/i)).toBeInTheDocument();
  });

  it('calls login with provided credentials', async () => {
    const login = vi.fn().mockResolvedValue(undefined);
    useAuthMock.mockReturnValue(buildAuthValue({ login }));

    renderWithRouter(<Auth />);

    await userEvent.type(screen.getByPlaceholderText(/utilizador/i), 'tester');
    await userEvent.type(screen.getByPlaceholderText(/palavra-passe/i), 'password1');
    await userEvent.click(screen.getByRole('button', { name: /entrar/i }));

    await waitFor(() => expect(login).toHaveBeenCalledWith('tester', 'password1'));
  });

  it('registers a user and returns to login mode', async () => {
    const register = vi.fn().mockResolvedValue({
      id: 42,
      username: 'newbie',
      email: 'newbie@example.com',
    });
    useAuthMock.mockReturnValue(buildAuthValue({ register }));

    renderWithRouter(<Auth />);

    await userEvent.click(screen.getByRole('button', { name: /precisa de uma conta\? registar/i }));
    await userEvent.type(screen.getByPlaceholderText('Utilizador'), 'newbie');
    await userEvent.type(screen.getByPlaceholderText('Email'), 'newbie@example.com');
    await userEvent.type(screen.getByPlaceholderText('Palavra-passe'), 'password1');
    await userEvent.type(screen.getByPlaceholderText('Confirmar palavra-passe'), 'password1');
    await userEvent.click(screen.getByRole('button', { name: /^registar$/i }));

    await waitFor(() =>
      expect(register).toHaveBeenCalledWith(
        'newbie',
        'password1',
        'newbie@example.com',
        'password1',
      ),
    );

    expect(await screen.findByRole('heading', { name: /iniciar sessão/i })).toBeInTheDocument();
    expect(screen.getByText(/registo efetuado com sucesso/i)).toBeInTheDocument();
  });
});
