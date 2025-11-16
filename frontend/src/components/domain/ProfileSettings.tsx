import React, { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import type { Profile } from '../../types/api'

export default function ProfileSettings() {
  const { token } = useAuth()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [saving, setSaving] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const [diabetesType, setDiabetesType] = useState<string>('')
  const [insulinRoutine, setInsulinRoutine] = useState<string>('')
  const [healthGoals, setHealthGoals] = useState<string>('')

  useEffect(() => {
    async function fetchProfile() {
      if (!token) {
        setLoading(false)
        return
      }

      try {
        const res = await fetch('/api/getProfile', {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (!res.ok) {
          if (res.status === 403) {
            throw new Error('Authentication required')
          }
          throw new Error(`HTTP error! status: ${res.status}`)
        }
        const data: Profile = await res.json()
        setProfile(data)
        setDiabetesType(data.diabetes_type || '')
        setInsulinRoutine(data.insulin_routine || '')
        setHealthGoals(data.health_goals || '')
      } catch (e) {
        const msg = e instanceof Error ? e.message : 'Unknown error'
        setError(msg)
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [token])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)
    setSaving(true)

    if (!token) {
      setError('Authentication required')
      setSaving(false)
      return
    }

    try {
      const res = await fetch('/api/updateProfile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          diabetes_type: diabetesType || null,
          insulin_routine: insulinRoutine || null,
          health_goals: healthGoals || null,
        }),
      })

      if (!res.ok) {
        if (res.status === 403) {
          throw new Error('Authentication required')
        }
        const errorData = await res.text()
        throw new Error(`HTTP error! status: ${res.status}, message: ${errorData}`)
      }

      const data: Profile = await res.json()
      setProfile(data)
      setSuccess('Profile updated successfully!')
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Unknown error'
      setError(msg)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center mt-4">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-300 border-t-slate-900" />
      </div>
    )
  }

  return (
    <div className="rounded-lg border bg-white p-6 shadow-sm">
      <h1 className="mb-4 text-2xl font-semibold">Profile Settings</h1>
      <p className="mb-6 text-slate-600">Manage your diabetes type, insulin routine, and personal health goals.</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="diabetesType" className="block mb-2 text-sm font-medium text-slate-700">
            Diabetes Type
          </label>
          <select
            id="diabetesType"
            value={diabetesType}
            onChange={(e) => setDiabetesType(e.target.value)}
            className="w-full rounded-md border px-3 py-2"
          >
            <option value="">Select diabetes type...</option>
            <option value="type1">Type 1 Diabetes</option>
            <option value="type2">Type 2 Diabetes</option>
            <option value="gestational">Gestational Diabetes</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div>
          <label htmlFor="insulinRoutine" className="block mb-2 text-sm font-medium text-slate-700">
            Insulin Routine
          </label>
          <textarea
            id="insulinRoutine"
            value={insulinRoutine}
            onChange={(e) => setInsulinRoutine(e.target.value)}
            placeholder="Describe your insulin routine and schedule (e.g., 'Take 10 units of long-acting insulin every morning at 8 AM, and 5 units of rapid-acting insulin before each meal')"
            rows={6}
            className="w-full rounded-md border px-3 py-2"
          />
        </div>

        <div>
          <label htmlFor="healthGoals" className="block mb-2 text-sm font-medium text-slate-700">
            Personal Health Goals
          </label>
          <textarea
            id="healthGoals"
            value={healthGoals}
            onChange={(e) => setHealthGoals(e.target.value)}
            placeholder="Describe your personal health goals (e.g., 'Maintain blood sugar levels between 80-130 mg/dL, exercise 30 minutes daily, lose 10 pounds in 3 months')"
            rows={6}
            className="w-full rounded-md border px-3 py-2"
          />
          <p className="mt-1 text-xs text-slate-500">
            Set clear, achievable goals to help track your progress and stay motivated.
          </p>
        </div>

        {error && (
          <div className="rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-800">{error}</div>
        )}

        {success && (
          <div className="rounded-md border border-green-300 bg-green-50 p-3 text-sm text-green-800">{success}</div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-md bg-slate-900 px-4 py-2 text-white hover:bg-slate-800 disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </form>
    </div>
  )
}

