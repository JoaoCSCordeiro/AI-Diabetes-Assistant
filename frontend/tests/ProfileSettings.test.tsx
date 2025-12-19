import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ProfileSettings from '../src/components/domain/ProfileSettings';
import { useAuth } from '../src/context/AuthContext';
import type { AuthContextValue } from '../src/types/auth';
import { MemoryRouter } from 'react-router-dom';
// ProfileService mocks live in this file to avoid hoisting issues
const profileServiceMocks = {
  getProfileMock: vi.fn(),
  updateProfileMock: vi.fn(),
};

vi.mock('../src/context/AuthContext', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../src/services/ProfileService', () => {
  class ProfileService {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    constructor(_token: string) {}
    getProfile = profileServiceMocks.getProfileMock;
    updateProfile = profileServiceMocks.updateProfileMock;
  }
  return { ProfileService };
});

const useAuthMock = vi.mocked(useAuth);

const buildAuthValue = (overrides: Partial<AuthContextValue>): AuthContextValue => ({
  user: null,
  profile: null,
  accessToken: null,
  token: 'token-abc',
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

describe('ProfileSettings', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('loads profile data and saves updates with diabetes tip', async () => {
    const profileData = {
      diabetes_type: 'type1',
      insulin_routine: 'Morning insulin',
      health_goals: [{ category: 'blood_sugar_control', other_text: null }],
      birth_date: '2000-01-01',
      gender: 'male',
      weight_kg: 80,
      height_cm: 175,
      date_of_diagnosis: '2010-01-01',
      activity_level: 'moderate',
      other_medications: 'Metformin',
      other_health_conditions: 'Hypertension',
    };
    profileServiceMocks.getProfileMock.mockResolvedValue(profileData);
    profileServiceMocks.updateProfileMock.mockResolvedValue({ diabetes_tip: 'Keep hydrated.' });
    const refreshProfileMock = vi.fn().mockResolvedValue(profileData);
    useAuthMock.mockReturnValue(
      buildAuthValue({ token: 'token-abc', refreshProfile: refreshProfileMock }),
    );

    render(
      <MemoryRouter>
        <ProfileSettings />
      </MemoryRouter>,
    );

    expect(await screen.findByDisplayValue('80')).toBeInTheDocument();

    const weightInput = screen.getByLabelText(/peso \(kg\)/i);
    await userEvent.clear(weightInput);
    await userEvent.type(weightInput, '81.5');

    await userEvent.click(screen.getByRole('button', { name: /guardar perfil/i }));

    await waitFor(() =>
      expect(profileServiceMocks.updateProfileMock).toHaveBeenCalledWith(
        expect.objectContaining({
          weight_kg: 81.5,
          health_goals: profileData.health_goals,
          diabetes_type: 'type1',
        }),
      ),
    );

    expect(await screen.findByText(/perfil atualizado com sucesso/i)).toBeInTheDocument();
    expect(screen.getByText(/keep hydrated/i)).toBeInTheDocument();
  });

  it('shows authentication error when token is missing', async () => {
    useAuthMock.mockReturnValue(buildAuthValue({ token: null }));

    render(
      <MemoryRouter>
        <ProfileSettings />
      </MemoryRouter>,
    );

    await userEvent.click(await screen.findByRole('button', { name: /guardar perfil/i }));

    expect(await screen.findByText(/authentication required|autentic/i)).toBeInTheDocument();
  });
});
