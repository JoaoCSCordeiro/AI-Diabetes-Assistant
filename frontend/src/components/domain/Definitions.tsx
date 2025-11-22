import React, { useState, useEffect, useCallback } from 'react'
import type { Definition } from '../../types/api'
import { recordGamificationEvent } from '../../types/api'

export default function Definitions() {
  const [definitions, setDefinitions] = useState<Definition[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [moduleMarked, setModuleMarked] = useState(false)

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/definitions')
        if (!res.ok) {
          const errorData = await res.text()
          throw new Error(`HTTP error! status: ${res.status}, message: ${errorData}`)
        }
        const data: Definition[] = await res.json()
        setDefinitions(data)
      } catch (e) {
        const msg = e instanceof Error ? e.message : 'Unknown error'
        setError(msg)
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [])

  const registerModuleCompletion = useCallback(
    async (term: string) => {
      if (moduleMarked) return
      setActionError(null)
      try {
        setModuleMarked(true)
        await recordGamificationEvent('module_completed', { term })
      } catch (e) {
        const msg = e instanceof Error ? e.message : 'Erro ao registar leitura'
        setActionError(msg)
        setModuleMarked(false)
      }
    },
    [moduleMarked],
  )

  const filteredDefinitions = definitions.filter((def) => def.term.toLowerCase().includes(searchTerm.toLowerCase()))

  if (loading) {
    return (
      <div className="flex justify-center mt-4">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-300 border-t-slate-900" />
      </div>
    )
  }

  if (error) {
    return <div className="rounded-md border border-red-300 bg-red-50 p-3 text-red-800">Erro ao obter definições: {error}</div>
  }

  return (
    <div className="rounded-lg border bg-white p-6 shadow-sm">
      <h1 className="mb-4 text-2xl font-semibold">Termos sobre diabetes</h1>
      <p className="mb-4 text-sm text-slate-600">Expanda qualquer termo para o marcar como lido e ganhar progresso no módulo educativo.</p>
      {actionError && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">{actionError}</div>
      )}
      <input
        type="text"
        placeholder="Pesquisar termos"
        className="mb-4 w-full rounded-md border px-3 py-2"
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
      />
      {filteredDefinitions.length > 0 ? (
        <ul className="space-y-2">
          {filteredDefinitions.map((def, index) => (
            <li key={index} className="rounded-md border">
              <details
                onToggle={(event) => {
                  if ((event.currentTarget as HTMLDetailsElement).open) {
                    void registerModuleCompletion(def.term)
                  }
                }}
              >
                <summary className="cursor-pointer select-none rounded-md bg-slate-50 px-4 py-2 font-medium">{def.term}</summary>
                <div className="px-4 py-3 text-slate-700">{def.explanation}</div>
              </details>
            </li>
          ))}
        </ul>
      ) : (
        <p>Não foram encontradas definições.</p>
      )}
    </div>
  )
}
