import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Definitions from '../src/components/domain/Definitions';
import { recordGamificationEvent } from '../src/types/api';

vi.mock('../src/context/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 1, username: 'TestUser' },
    accessToken: 'fake-token',
    fetchWithAuth: vi.fn((url, options) => fetch(url, options)),
  }),
}));

vi.mock('../src/types/api', async () => {
  const actual = await vi.importActual<object>('../src/types/api');
  return {
    ...actual,
    recordGamificationEvent: vi.fn(),
  };
});

const recordMock = vi.mocked(recordGamificationEvent);

const sampleDefinitions = [
  { term: 'Insulina', explanation: 'Hormona que reduz glicemia.' },
  { term: 'Glucagon', explanation: 'Hormona que aumenta glicemia.' },
];

describe('Definitions component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Default fetch mock for success cases
    vi.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => sampleDefinitions,
    } as Response);
  });

  afterEach(() => {
    // Restore all mocks after each test
    vi.restoreAllMocks();
  });

  it('filters definitions by search term', async () => {
    render(<Definitions />);

    await waitFor(() => expect(screen.getByText(/termos sobre diabetes/i)).toBeInTheDocument());

    const search = screen.getByPlaceholderText(/pesquisar termos/i);
    await userEvent.type(search, 'gluc');

    expect(screen.getByText(/glucagon/i)).toBeInTheDocument();
    expect(screen.queryByText(/insulina/i)).not.toBeInTheDocument();
  });

  it('marks module completion when expanding a definition', async () => {
    render(<Definitions />);

    const summary = await screen.findByText('Insulina');
    await userEvent.click(summary);

    expect(recordMock).toHaveBeenCalledWith('module_completed', { term: 'Insulina' });
  });

  it('shows error when fetch fails', async () => {
    // Override the default mock for this specific test
    vi.spyOn(global, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 500,
      text: async () => 'boom',
    } as Response);

    render(<Definitions />);

    expect(await screen.findByText(/erro ao obter definições: HTTP error/i)).toBeInTheDocument();
  });
});
