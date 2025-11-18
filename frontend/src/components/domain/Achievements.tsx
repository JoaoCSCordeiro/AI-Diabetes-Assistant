import React, { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import type { Trophy, UserTrophy, ProgressItem } from '../../types/api'

export default function Achievements() {
  const { token } = useAuth()
  const [available, setAvailable] = useState<Trophy[]>([])
  const [mine, setMine] = useState<UserTrophy[]>([])
  const [progress, setProgress] = useState<ProgressItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchAll() {
      if (!token) return
      setLoading(true)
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
        setLoading(false)
      }
    }
    fetchAll()
  }, [token])


  const ownedCodes = new Set(mine.map((m) => m.code))

  if (loading) return <div>A carregar…</div>
  if (error) return <div className="text-red-600">{error}</div>

  return (
    <div className="space-y-6">
      <section className="rounded-md border bg-white p-4 shadow-sm">
        <h2 className="mb-2 text-xl font-semibold">O meu progresso</h2>
        <ul className="space-y-2">
          {progress.map((p) => (
            <li key={p.code} className="flex items-center justify-between rounded border p-3">
              <div>
                <div className="font-medium">{p.name}</div>
                <div className="text-sm text-slate-600">{p.description}</div>
              </div>
              <div className="text-sm">
                <span className="font-mono">
                  {p.current} / {p.threshold}
                </span>
                {p.completed && <span className="ml-2 rounded bg-green-100 px-2 py-0.5 text-green-700">Concluído</span>}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-md border bg-white p-4 shadow-sm">
        <h2 className="mb-2 text-xl font-semibold">Troféus</h2>
        <div className="grid grid-cols-1 gap-3">
          {available.map((t) => {
            const unlocked = ownedCodes.has(t.code)
            return (
              <div key={t.code} className={`rounded border p-3 ${unlocked ? 'bg-amber-50 border-amber-200' : ''}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">{t.name}</div>
                    <div className="text-sm text-slate-600">{t.description}</div>
                    <div className="mt-1 text-xs text-slate-500">
                      Requisito: {t.requirement} • Meta: {t.threshold}
                    </div>
                  </div>
                  <div>
                    {unlocked ? (
                      <span className="rounded bg-amber-200 px-2 py-0.5 text-amber-900">Desbloqueado</span>
                    ) : (
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-700">Por desbloquear</span>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </section>

    </div>
  )
}
