import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, expect, describe, it, beforeEach } from 'vitest';
import BloodSugar from '../src/components/domain/BloodSugar';
import {
  addBloodSugarLog,
  deleteBloodSugarLog,
  getBloodSugarLogs,
  getBloodSugarPatterns,
  updateBloodSugarLog,
} from '../src/types/api';
import type { BloodSugarLog, BloodSugarPattern } from '../src/types/api';

vi.mock('../src/context/AuthContext', () => ({
  useAuth: () => ({
    profile: {
      critical_high_threshold: 240,
      critical_low_threshold: 70,
    },
  }),
}));

vi.mock('../src/components/domain/PatternChart', () => ({
  default: ({ title }: { title: string }) => <div data-testid="pattern-chart">{title}</div>,
}));

vi.mock('../src/types/api', () => ({
  getBloodSugarLogs: vi.fn(),
  addBloodSugarLog: vi.fn(),
  updateBloodSugarLog: vi.fn(),
  deleteBloodSugarLog: vi.fn(),
  getBloodSugarPatterns: vi.fn(),
}));

const logsMock = vi.mocked(getBloodSugarLogs);
const patternsMock = vi.mocked(getBloodSugarPatterns);
const addMock = vi.mocked(addBloodSugarLog);
const updateMock = vi.mocked(updateBloodSugarLog);
const deleteMock = vi.mocked(deleteBloodSugarLog);

const sampleLogs: BloodSugarLog[] = [
  {
    id: 1,
    user_id: 7,
    value: 120,
    meal_type: 'breakfast',
    meal_time: 'before',
    timestamp: '2024-01-01T08:00:00Z',
  },
];

const samplePatterns: BloodSugarPattern[] = [
  { meal_type: 'breakfast', meal_time: 'before', avg_value: 120, min_value: 120, max_value: 120 },
];

describe('BloodSugar component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    logsMock.mockResolvedValue(sampleLogs);
    patternsMock.mockResolvedValue(samplePatterns);
    addMock.mockResolvedValue({ log: sampleLogs[0], awarded: [] });
    updateMock.mockResolvedValue(sampleLogs[0]);
    deleteMock.mockResolvedValue();
  });

  it('renders history entries after data load', async () => {
    render(<BloodSugar />);

    await waitFor(() => expect(logsMock).toHaveBeenCalled());

    const historyTab = screen.getByRole('tab', { name: /histórico/i });
    await userEvent.click(historyTab);

    expect(await screen.findByText(/120 mg\/dL/)).toBeInTheDocument();
    expect(screen.getByText(/pequeno-almoço/i)).toBeInTheDocument();
  });
});
