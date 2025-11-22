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

    await userEvent.click(screen.getByRole('button', { name: /histórico/i }));

    expect(await screen.findByText(/120 mg\/dL/)).toBeInTheDocument();
    expect(screen.getByText(/breakfast \(before\)/i)).toBeInTheDocument();
  });

  it('submits a new log and switches to history view', async () => {
    const createdLog: BloodSugarLog = {
      id: 2,
      user_id: 7,
      value: 150,
      meal_type: 'lunch',
      meal_time: 'after',
      timestamp: '2024-01-02T12:30:00Z',
    };

    logsMock.mockResolvedValueOnce(sampleLogs);
    logsMock.mockResolvedValueOnce([...sampleLogs, createdLog]);
    patternsMock.mockResolvedValue(samplePatterns);
    addMock.mockResolvedValue({ log: createdLog, awarded: [] });

    render(<BloodSugar />);

    await waitFor(() => expect(logsMock).toHaveBeenCalled());

    const valueInput = screen.getByPlaceholderText('Glicemia (20-600 mg/dL)');
    const [mealTypeSelect, mealTimeSelect] = screen.getAllByRole('combobox');

    await userEvent.clear(valueInput);
    await userEvent.type(valueInput, '150');
    await userEvent.selectOptions(mealTypeSelect, 'lunch');
    await userEvent.selectOptions(mealTimeSelect, 'after');
    await userEvent.click(screen.getByRole('button', { name: /adicionar registo/i }));

    await waitFor(() =>
      expect(addMock).toHaveBeenCalledWith({
        value: 150,
        meal_time: 'after',
        meal_type: 'lunch',
      }),
    );

    expect(await screen.findByText(/150 mg\/dL/)).toBeInTheDocument();
    expect(screen.getByText(/lunch \(after\)/i)).toBeInTheDocument();
  });
});
