import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Achievements from '../src/components/domain/Achievements';
import { useAuth } from '../src/context/AuthContext';
import type { AuthContextValue } from '../src/types/auth';

vi.mock('../src/context/AuthContext', () => ({
  useAuth: vi.fn(),
}));

const useAuthMock = vi.mocked(useAuth);
const originalFetch = global.fetch;

const buildAuthValue = (overrides: Partial<AuthContextValue>): AuthContextValue => {
  const { profile, refreshProfile, ...rest } = overrides;
  return {
    user: null,
    accessToken: null,
    token: 'token-123',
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

describe('Achievements component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    global.fetch = originalFetch;
  });

  it('shows progress and unlocked trophies when user owns all', async () => {
    const trophiesResponse = {
      trophies: [
        { code: 'A', name: 'Badge A', description: 'Desc A', requirement: 'Do A', threshold: 5 },
      ],
    };
    const myTrophiesResponse = {
      trophies: [{ code: 'A', name: 'Badge A', description: 'Desc A', awarded_at: '2024-01-01' }],
    };
    const progressResponse = {
      progress: [
        {
          code: 'A',
          name: 'Progress A',
          description: 'Do stuff',
          requirement: 'Do A',
          threshold: 5,
          current: 5,
          completed: true,
        },
      ],
    };

    global.fetch = vi
      .fn()
      .mockResolvedValueOnce({ ok: true, json: async () => trophiesResponse })
      .mockResolvedValueOnce({ ok: true, json: async () => myTrophiesResponse })
      .mockResolvedValueOnce({ ok: true, json: async () => progressResponse }) as unknown as typeof fetch;

    useAuthMock.mockReturnValue(buildAuthValue({}));

    render(<Achievements />);

    expect(await screen.findByText(/badge a/i)).toBeInTheDocument();
    expect(screen.getByText(/parabéns/i)).toBeInTheDocument();
    expect(screen.getByText(/5 \/ 5/)).toBeInTheDocument();
  });

  it('shows an error message when fetch fails', async () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: false }) as unknown as typeof fetch;
    useAuthMock.mockReturnValue(buildAuthValue({}));

    render(<Achievements />);

    await waitFor(() =>
      expect(screen.getByText(/erro ao carregar dados de gamificação/i)).toBeInTheDocument(),
    );
  });
});
