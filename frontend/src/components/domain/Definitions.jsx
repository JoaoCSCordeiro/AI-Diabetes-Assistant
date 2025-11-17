import React, { useState, useEffect } from 'react';
import { fetchDefinitions, fetchDefinition } from '../../services/api';

export default function Definitions() {
  const [definitions, setDefinitions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const data = await fetchDefinitions();
        setDefinitions(data);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  const [explanations, setExplanations] = useState({}); // term -> { text, loading, error }

  const filteredDefinitions = definitions.filter((def) =>
    def.term.toLowerCase().includes(searchTerm.toLowerCase())
  );

  async function ensureExplanation(term) {
    if (explanations[term]?.text || explanations[term]?.loading) return;
    setExplanations((prev) => ({ ...prev, [term]: { ...prev[term], loading: true, error: null } }));
    try {
      const data = await fetchDefinition(term);
      setExplanations((prev) => ({ ...prev, [term]: { text: data.explanation, loading: false, error: null } }));
    } catch (e) {
      setExplanations((prev) => ({ ...prev, [term]: { text: '', loading: false, error: e.message } }));
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center mt-4">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-300 border-t-slate-900" />
      </div>
    );
  }

  if (error) {
    return <div className="rounded-md border border-red-300 bg-red-50 p-3 text-red-800">Error fetching definitions: {error}</div>;
  }

  return (
    <div className="rounded-lg border bg-white p-6 shadow-sm">
      <h1 className="mb-4 text-2xl font-semibold">Diabetes Terms</h1>
      <input
        type="text"
        placeholder="Search Terms"
        className="mb-4 w-full rounded-md border px-3 py-2"
        onChange={(e) => setSearchTerm(e.target.value)}
      />
      {filteredDefinitions.length > 0 ? (
        <ul className="space-y-2">
          {filteredDefinitions.map((def, index) => {
            const state = explanations[def.term] || {};
            return (
              <li key={index} className="rounded-md border">
                <details onToggle={(e) => { if (e.target.open) ensureExplanation(def.term); }}>
                  <summary className="cursor-pointer select-none rounded-md bg-slate-50 px-4 py-2 font-medium">
                    {def.term}
                  </summary>
                  <div className="px-4 py-3 text-slate-700">
                    {state.loading && (
                      <div className="flex items-center gap-2 text-slate-500">
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-slate-900" />
                        Generating definition...
                      </div>
                    )}
                    {state.error && (
                      <div className="rounded-md border border-red-300 bg-red-50 p-2 text-red-800">{state.error}</div>
                    )}
                    {state.text && (
                      <div>{state.text}</div>
                    )}
                    {!state.loading && !state.error && !state.text && (
                      <div className="text-slate-500">Expand to load definition.</div>
                    )}
                  </div>
                </details>
              </li>
            );
          })}
        </ul>
      ) : (
        <p>No definitions found.</p>
      )}
    </div>
  );
}
