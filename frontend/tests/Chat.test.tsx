import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Chat from '../src/components/domain/Chat';

const originalFetch = global.fetch;

describe('Chat component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('sends a message and shows assistant reply', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ reply: 'Olá!' }),
    }) as unknown as typeof fetch;

    render(<Chat />);

    const input = screen.getByPlaceholderText(/escreva a sua pergunta/i);
    await userEvent.type(input, 'O que é HbA1c?');
    await userEvent.click(screen.getByRole('button', { name: /enviar/i }));

    await waitFor(() => expect(global.fetch).toHaveBeenCalled());

    expect(screen.getByText(/o que é hba1c\?/i)).toBeInTheDocument();
    const replies = await screen.findAllByText(/olá!/i);
    expect(replies.length).toBeGreaterThan(0);
  });

  it('shows error when request fails', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      text: async () => 'Falha',
    }) as unknown as typeof fetch;

    render(<Chat />);

    const input = screen.getByPlaceholderText(/escreva a sua pergunta/i);
    await userEvent.type(input, 'Teste erro');
    await userEvent.click(screen.getByRole('button', { name: /enviar/i }));

    expect(await screen.findByText(/falha/i)).toBeInTheDocument();
  });
});
