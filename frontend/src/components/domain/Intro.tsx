import React from 'react';
import { Link } from 'react-router-dom';
import type { User } from '../../types/auth';

interface IntroProps {
  user: User;
}

export default function Intro({ user }: IntroProps) {
  return (
    <div className="space-y-8 rounded-lg border bg-white p-6 shadow-sm">
      <div className="space-y-3">
        <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Health Literacy Assistant</p>
        <h1 className="text-3xl font-semibold text-slate-900">
          Olá, {user.username}! Bem-vindo de volta.
        </h1>
        <p className="text-slate-700">
          Continue a aprendizagem, acompanhe a glicemia , e mantenha o seu perfil atualizado para receber dicas personalizadas.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/blood-sugar"
            className="inline-flex items-center gap-2 rounded-md bg-slate-900 px-4 py-2 text-white hover:bg-slate-800"
          >
            Registar glicemia
          </Link>
          <Link
            to="/achievements"
            className="inline-flex items-center gap-2 rounded-md border border-amber-200 bg-amber-50 px-4 py-2 text-amber-800 hover:bg-amber-100"
          >
            Badges e progresso
          </Link>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <h2 className="text-lg font-semibold text-slate-900">Explorar conhecimento</h2>
          <p className="mt-2 text-sm text-slate-700">
            Consulte definições rápidas ou fale com o assistente para esclarecer dúvidas.
          </p>
          <div className="mt-3 flex gap-2">
            <Link
              to="/definitions"
              className="inline-flex items-center rounded-md bg-slate-900 px-3 py-2 text-sm text-white hover:bg-slate-800"
            >
              Dicionário
            </Link>
            <Link
              to="/chat"
              className="inline-flex items-center rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-800 hover:bg-slate-200"
            >
              Chat
            </Link>
          </div>
        </div>

        <div className="rounded-lg border border-green-200 bg-green-50 p-4">
          <h2 className="text-lg font-semibold text-green-900">Auto‑cuidado rápido</h2>
          <p className="mt-2 text-sm text-green-800">
            Mantenha as metas e registos em dia para receber recomendações ajustadas ao seu perfil.
          </p>
          <ul className="mt-3 space-y-2 text-sm text-green-900">
            <li>• Registe medições diárias para ver padrões.</li>
            <li>• Atualize saúde e hábitos no perfil.</li>
            <li>• Acompanhe os troféus e progresso pessoal.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
