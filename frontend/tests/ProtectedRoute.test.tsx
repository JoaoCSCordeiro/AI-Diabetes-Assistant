import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { vi, expect, beforeEach, describe, it } from 'vitest';
import ProtectedRoute from '../src/components/domain/ProtectedRoute';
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
  loginWithGoogle: vi.fn(),
  logout: vi.fn(),
  register: vi.fn(),
  fetchWithAuth: vi.fn(),
  refreshAccess: vi.fn(),
  refreshProfile: vi.fn(),
  ...overrides,
});

describe('ProtectedRoute', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows a loading spinner while authentication is loading', () => {
    useAuthMock.mockReturnValue(buildAuthValue({ loading: true }));

    const { container } = render(
      <MemoryRouter initialEntries={['/private']}>
        <Routes>
          <Route
            path="/private"
            element={
              <ProtectedRoute>
                <div>Secret</div>
              </ProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>,
    );

    expect(container.querySelector('.animate-spin')).toBeInTheDocument();
  });

  it('redirects to login when user is not authenticated', async () => {
    useAuthMock.mockReturnValue(buildAuthValue({ user: null, loading: false }));

    render(
      <MemoryRouter initialEntries={['/private']}>
        <Routes>
          <Route
            path="/private"
            element={
              <ProtectedRoute>
                <div>Secret</div>
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<div>Login Page</div>} />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByText(/login page/i)).toBeInTheDocument();
  });

  it('renders children when user is authenticated', () => {
    useAuthMock.mockReturnValue(
      buildAuthValue({
        user: { id: 1, username: 'demo', email: 'demo@example.com' },
        loading: false,
      }),
    );

    render(
      <MemoryRouter initialEntries={['/private']}>
        <Routes>
          <Route
            path="/private"
            element={
              <ProtectedRoute>
                <div>Secret Area</div>
              </ProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText(/secret area/i)).toBeInTheDocument();
  });
});
