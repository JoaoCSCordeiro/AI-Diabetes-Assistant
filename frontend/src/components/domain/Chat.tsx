import React, { useState, useEffect, useRef } from 'react'

export default function Chat() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        'Hello! Ask me about terms related to diabetes (e.g., HbA1c, glycemic index, hypoglycemia, carbohydrate counting, types of insulin, or nutrition tips).',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const listEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  async function postChat(message: string): Promise<{ reply?: string }> {
    // Replace '/api/chat' with your actual backend endpoint.
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message }),
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || 'Network error');
    }
    return res.json();
  }

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    const next = [...messages, { role: 'user', content: trimmed }];
    setMessages(next);
    setInput('');
    setLoading(true);

    try {
      const data = await postChat(trimmed);
      const reply = data?.reply ?? 'Desculpa, não consegui responder agora.';
      setMessages((prev) => [...prev, { role: 'assistant', content: reply }]);
    } catch (err: any) {
      setError(err?.message || 'Erro ao contactar o servidor.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-lg border bg-white p-6 shadow-sm">
      <h1 className="mb-4 text-2xl font-semibold">Chat</h1>
      <div className="mb-3 max-h-[60vh] overflow-y-auto space-y-3">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={
              m.role === 'user'
                ? 'ml-12 rounded-lg bg-slate-100 px-3 py-2 text-slate-900'
                : 'mr-12 rounded-lg bg-slate-50 px-3 py-2 text-slate-800 border'
            }
          >
            {m.content.split('\n').map((line, i) => (
              <p key={i} className="whitespace-pre-wrap leading-relaxed">
                {line}
              </p>
            ))}
          </div>
        ))}
        {loading && (
          <div className="mr-12 inline-flex items-center gap-2 rounded-lg border bg-slate-50 px-3 py-2 text-slate-700">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-slate-700" />
            <span>A pensar…</span>
          </div>
        )}
        <div ref={listEndRef} />
      </div>

      {error && (
        <div className="mb-3 rounded-md border border-red-300 bg-red-50 p-2 text-sm text-red-800">{error}</div>
      )}

      <form onSubmit={sendMessage} className="flex items-center gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Escreva a sua pergunta…"
          className="flex-1 rounded-md border px-3 py-2"
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="inline-flex h-10 items-center justify-center rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
        >
          Enviar
        </button>
      </form>
    </div>
  )
}
