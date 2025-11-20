import React, { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import type { Trophy, UserTrophy, ProgressItem } from '../../types/api'

export default function Achievements() {
  const { token } = useAuth()
  const [available, setAvailable] = useState<Trophy[]>([])
  const [mine, setMine] = useState<UserTrophy[]>([])
  const [progress, setProgress] = useState<ProgressItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadAchievements = useCallback(
    async ({ silent } = { silent: false }) => {
      if (!token) return
      if (!silent) {
        setLoading(true)
      }
      setError(null)
      try {
        const headers = { Authorization: `Bearer ${token}` }
        const [tRes, mRes, pRes] = await Promise.all([
          fetch('/api/gamification/trophies', { headers }),
          fetch('/api/gamification/my-trophies', { headers }),
          fetch('/api/gamification/progress', { headers }),
        ])
        if (!tRes.ok || !mRes.ok || !pRes.ok) {
          throw new Error('Erro ao carregar dados de gamificação')
        }
        const tData = await tRes.json()
        const mData = await mRes.json()
        const pData = await pRes.json()
        setAvailable(tData.trophies)
        setMine(mData.trophies)
        setProgress(pData.progress)
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Erro desconhecido')
      } finally {
        if (!silent) {
          setLoading(false)
        }
      }
    },
    [token],
  )

  useEffect(() => {
    loadAchievements()
  }, [loadAchievements])
  

  const ownedCodes = new Set(mine.map((m) => m.code))
  const allUnlocked = available.length > 0 && available.every((t) => ownedCodes.has(t.code))

  if (loading) return <div>A carregar…</div>
  if (error) return <div className="rounded-md border border-red-200 bg-red-50 p-4 text-red-700">{error}</div>

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Troféus e progresso</h1>
        <p className="text-sm text-slate-600">Registe hábitos saudáveis para desbloquear novos badges.</p>
      </div>

      <section className="rounded-md border bg-white p-4 shadow-sm">
        <h2 className="mb-2 text-xl font-semibold">O meu progresso</h2>
        {progress.length === 0 ? (
          <p className="text-sm text-slate-600">Ainda sem atividades registadas. Explore uma funcionalidade para começar.</p>
        ) : (
          <ul className="space-y-3">
            {progress.map((p) => {
              const currentValue = Math.min(p.current, p.threshold)
              const pct = p.threshold > 0 ? Math.min((currentValue / p.threshold) * 100, 100) : 0
              return (
                <li key={p.code} className="rounded border p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium">{p.name}</div>
                      <div className="text-sm text-slate-600">{p.description}</div>
                    </div>
                    <div className="text-sm text-right">
                      <span className="font-mono">
                        {currentValue} / {p.threshold}
                      </span>
                      {p.completed && (
                        <span className="ml-2 rounded bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-700">Concluído</span>
                      )}
                    </div>
                  </div>
                  <div className="mt-3 h-2 rounded-full bg-slate-100">
                    <div
                      className={`h-2 rounded-full ${p.completed ? 'bg-green-500' : 'bg-amber-400'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <section className="rounded-md border bg-white p-4 shadow-sm">
        <h2 className="mb-2 text-xl font-semibold">Troféus</h2>
        {available.length === 0 ? (
          <p className="text-sm text-slate-600">Ainda não existem troféus configurados.</p>
        ) : (
          <>
            {allUnlocked && (
              <p className="mb-3 rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800">
                Parabéns! Desbloqueou todos os troféus disponíveis.
              </p>
            )}
            <div className="grid grid-cols-1 gap-3">
            {available.map((t) => {
              const unlocked = ownedCodes.has(t.code)
              return (
                <div key={t.code} className={`rounded border p-3 ${unlocked ? 'border-green-200 bg-green-50' : ''}`}>
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <div className="font-medium">{t.name}</div>
                        <div className="text-sm text-slate-600">{t.description}</div>
                        <div className="mt-1 text-xs text-slate-500">
                          Requisito: {t.requirement} • Meta: {t.threshold}
                        </div>
                      </div>
                      <div>
                        {unlocked ? (
                          <span className="rounded bg-green-200 px-2 py-0.5 text-green-900">Desbloqueado</span>
                        ) : (
                          <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-700">Por desbloquear</span>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}
      </section>
    </div>
  )
}
