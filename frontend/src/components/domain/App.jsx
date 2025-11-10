import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Definitions from './Definitions';
import Chat from './Chat';

// Simple placeholder home component so something always renders
function Home() {
  return (
    <div className="rounded-md border bg-white p-6 shadow-sm">
      <h1 className="mb-2 text-2xl font-semibold">Bem-vindo 👋</h1>
      <p className="text-slate-700">
        Esta é a aplicação <strong>Health Literacy Assistant</strong>. Use o menu acima para navegar para
        <code className="mx-1 rounded bg-slate-100 px-1 py-0.5 text-xs">Definitions</code> ou para o
        módulo de Chat.
      </p>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <header className="sticky top-0 z-40 w-full border-b bg-white">
        <div className="container mx-auto flex h-14 items-center justify-between px-4">
          <span className="text-lg font-semibold">Health Literacy Assistant</span>
          <nav className="flex gap-2">
            <Link
              to="/definitions"
              className="inline-flex h-9 items-center justify-center rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-100"
            >
              Definitions
            </Link>
            <Link
              to="/chat"
              className="inline-flex h-9 items-center justify-center rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-100"
            >
              Chat
            </Link>
          </nav>
        </div>
      </header>
      <main className="container mx-auto px-4 py-6 max-w-2xl">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/definitions" element={<Definitions />} />
          <Route path="/chat" element={<Chat />} />
        </Routes>
        <div className="mt-10 text-center text-xs text-slate-400">Versão experimental – Tailwind + Django</div>
      </main>
    </Router>
  );
}
