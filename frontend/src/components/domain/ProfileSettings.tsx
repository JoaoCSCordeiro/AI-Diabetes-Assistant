import React, { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import type { Profile } from '../../types/api'

export default function ProfileSettings() {
  const { token } = useAuth()
  const [loading, setLoading] = useState<boolean>(true)
  const [saving, setSaving] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const [diabetesType, setDiabetesType] = useState<string>('')
  const [insulinRoutine, setInsulinRoutine] = useState<string>('')
  const [healthGoals, setHealthGoals] = useState<string>('')
  const [age, setAge] = useState<string>('')
  const [gender, setGender] = useState<string>('')
  const [weightKg, setWeightKg] = useState<string>('')
  const [heightCm, setHeightCm] = useState<string>('')
  const [dateOfDiagnosis, setDateOfDiagnosis] = useState<string>('')
  const [activityLevel, setActivityLevel] = useState<string>('')
  const [otherMedications, setOtherMedications] = useState<string>('')
  const [otherHealthConditions, setOtherHealthConditions] = useState<string>('')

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
        setDiabetesType(data.diabetes_type || '')
        setInsulinRoutine(data.insulin_routine || '')
        setHealthGoals(data.health_goals || '')
        setAge(data.age?.toString() || '')
        setGender(data.gender || '')
        setWeightKg(data.weight_kg?.toString() || '')
        setHeightCm(data.height_cm?.toString() || '')
        setDateOfDiagnosis(data.date_of_diagnosis || '')
        setActivityLevel(data.activity_level || '')
        setOtherMedications(data.other_medications || '')
        setOtherHealthConditions(data.other_health_conditions || '')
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
          age: age ? parseInt(age) : null,
          gender: gender || null,
          weight_kg: weightKg ? parseFloat(weightKg) : null,
          height_cm: heightCm ? parseFloat(heightCm) : null,
          date_of_diagnosis: dateOfDiagnosis || null,
          activity_level: activityLevel || null,
          other_medications: otherMedications || null,
          other_health_conditions: otherHealthConditions || null,
        }),
      })

      if (!res.ok) {
        if (res.status === 403) {
          throw new Error('Authentication required')
        }
        const errorData = await res.text()
        throw new Error(`HTTP error! status: ${res.status}, message: ${errorData}`)
      }

      await res.json() // Response data not needed after successful update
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
      <p className="mb-6 text-slate-600">
        Complete your profile to receive personalized diabetes recommendations. All information is kept private and secure.
      </p>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-800 border-b pb-2">Personal Information</h2>
          
          <div>
            <label htmlFor="age" className="block mb-2 text-sm font-medium text-slate-700">
              Age
            </label>
            <input
              type="number"
              id="age"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              placeholder="Enter your age"
              min="1"
              max="120"
              className="w-full rounded-md border px-3 py-2"
            />
          </div>

          <div>
            <label htmlFor="gender" className="block mb-2 text-sm font-medium text-slate-700">
              Gender
            </label>
            <select
              id="gender"
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="w-full rounded-md border px-3 py-2"
            >
              <option value="">Select gender...</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
              <option value="prefer_not_to_say">Prefer not to say</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="weightKg" className="block mb-2 text-sm font-medium text-slate-700">
                Weight (kg)
              </label>
              <input
                type="number"
                id="weightKg"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                placeholder="Enter weight in kilograms"
                min="0"
                step="0.1"
                className="w-full rounded-md border px-3 py-2"
              />
            </div>

            <div>
              <label htmlFor="heightCm" className="block mb-2 text-sm font-medium text-slate-700">
                Height (cm)
              </label>
              <input
                type="number"
                id="heightCm"
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value)}
                placeholder="Enter height in centimeters"
                min="0"
                step="0.1"
                className="w-full rounded-md border px-3 py-2"
              />
            </div>
          </div>

          <div>
            <label htmlFor="dateOfDiagnosis" className="block mb-2 text-sm font-medium text-slate-700">
              Date of Diagnosis
            </label>
            <input
              type="date"
              id="dateOfDiagnosis"
              value={dateOfDiagnosis}
              onChange={(e) => setDateOfDiagnosis(e.target.value)}
              className="w-full rounded-md border px-3 py-2"
            />
            <p className="mt-1 text-xs text-slate-500">
              When were you first diagnosed with diabetes?
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-800 border-b pb-2">Diabetes Information</h2>
          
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
          <label htmlFor="activityLevel" className="block mb-2 text-sm font-medium text-slate-700">
            Activity Level
          </label>
          <select
            id="activityLevel"
            value={activityLevel}
            onChange={(e) => setActivityLevel(e.target.value)}
            className="w-full rounded-md border px-3 py-2"
          >
            <option value="">Select activity level...</option>
            <option value="sedentary">Sedentary (little or no exercise)</option>
            <option value="light">Light (exercise 1-3 days/week)</option>
            <option value="moderate">Moderate (exercise 3-5 days/week)</option>
            <option value="active">Active (exercise 6-7 days/week)</option>
            <option value="very_active">Very Active (hard exercise daily)</option>
          </select>
        </div>

        <div>
          <label htmlFor="otherMedications" className="block mb-2 text-sm font-medium text-slate-700">
            Other Medications
          </label>
          <textarea
            id="otherMedications"
            value={otherMedications}
            onChange={(e) => setOtherMedications(e.target.value)}
            placeholder="List any other medications you're taking (besides insulin), e.g., 'Metformin 500mg twice daily, Lisinopril 10mg once daily'"
            rows={4}
            className="w-full rounded-md border px-3 py-2"
          />
        </div>

        <div>
          <label htmlFor="otherHealthConditions" className="block mb-2 text-sm font-medium text-slate-700">
            Other Health Conditions
          </label>
          <textarea
            id="otherHealthConditions"
            value={otherHealthConditions}
            onChange={(e) => setOtherHealthConditions(e.target.value)}
            placeholder="List any other health conditions or comorbidities, e.g., 'Hypertension, High cholesterol, Sleep apnea'"
            rows={4}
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

