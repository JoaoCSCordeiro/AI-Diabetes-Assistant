import React, { useState, useEffect, useMemo } from 'react'
import { useAuth } from '../../context/AuthContext'
import { ProfileService } from '../../services/ProfileService'
import type { HealthGoal } from '../../types/api'

export default function ProfileSettings() {
  const { token, refreshProfile } = useAuth()
  const [loading, setLoading] = useState<boolean>(true)
  const [saving, setSaving] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const today = new Date().toISOString().split('T')[0]

  const [diabetesType, setDiabetesType] = useState<string>('')
  const [insulinRoutine, setInsulinRoutine] = useState<string>('')
  const [healthGoals, setHealthGoals] = useState<HealthGoal[]>([])
  const [birthDate, setBirthDate] = useState<string>('')
  const [gender, setGender] = useState<string>('')
  const [weightKg, setWeightKg] = useState<string>('')
  const [heightCm, setHeightCm] = useState<string>('')
  const [dateOfDiagnosis, setDateOfDiagnosis] = useState<string>('')
  const [activityLevel, setActivityLevel] = useState<string>('')
  const [otherMedications, setOtherMedications] = useState<string>('')
  const [otherHealthConditions, setOtherHealthConditions] = useState<string>('')
  const [criticalHighThreshold, setCriticalHighThreshold] = useState<string>('240')
  const [criticalLowThreshold, setCriticalLowThreshold] = useState<string>('70')

  // New state for the tip popup
  const [showTipPopup, setShowTipPopup] = useState<boolean>(false)
  const [diabetesTip, setDiabetesTip] = useState<string>('')

  const profileService = useMemo(() => (token ? new ProfileService(token) : null), [token])

  useEffect(() => {
    async function fetchProfile() {
      if (!profileService) {
        setLoading(false)
        return
      }

      try {
        const data = await profileService.getProfile()
        setDiabetesType(data.diabetes_type || '')
        setInsulinRoutine(data.insulin_routine || '')
        setHealthGoals(data.health_goals || [])
        setBirthDate(data.birth_date || '')
        setGender(data.gender || '')
        setWeightKg(data.weight_kg?.toString() || '')
        setHeightCm(data.height_cm?.toString() || '')
        setDateOfDiagnosis(data.date_of_diagnosis || '')
        setActivityLevel(data.activity_level || '')
        setOtherMedications(data.other_medications || '')
        setOtherHealthConditions(data.other_health_conditions || '')
        setCriticalHighThreshold(data.critical_high_threshold?.toString() || '240')
        setCriticalLowThreshold(data.critical_low_threshold?.toString() || '70')
      } catch (e) {
        const msg = e instanceof Error ? e.message : 'Unknown error'
        setError(msg)
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [profileService])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)
    setSaving(true)
    setShowTipPopup(false)

    if (!profileService) {
      setError('Authentication required')
      setSaving(false)
      return
    }

    const profileDataToSend: any = {
      diabetes_type: diabetesType || null,
      insulin_routine: insulinRoutine || null,
      health_goals: healthGoals,
      birth_date: birthDate || null,
      gender: gender || null,
      weight_kg: weightKg ? parseFloat(weightKg) : null,
      height_cm: heightCm ? parseFloat(heightCm) : null,
      date_of_diagnosis: dateOfDiagnosis || null,
      activity_level: activityLevel || null,
      other_medications: otherMedications || null,
      other_health_conditions: otherHealthConditions || null,
      critical_high_threshold: criticalHighThreshold ? parseInt(criticalHighThreshold, 10) : null,
      critical_low_threshold: criticalLowThreshold ? parseInt(criticalLowThreshold, 10) : null,
    }

    try {
      const data = await profileService.updateProfile(profileDataToSend)
      setSuccess('Profile updated successfully!')
      await refreshProfile(); // Refresh the profile in the context

      if (data.diabetes_tip) {
        setDiabetesTip(data.diabetes_tip)
        setShowTipPopup(true)
        setTimeout(() => {
          setShowTipPopup(false)
        }, 7000)
      }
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
            <label htmlFor="birthDate" className="block mb-2 text-sm font-medium text-slate-700">
              Date of Birth
            </label>
            <input
              type="date"
              id="birthDate"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              max={today}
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
                max="500"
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
                max="230"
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
              min={birthDate || undefined}
              max={today}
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
          <label className="block mb-2 text-sm font-medium text-slate-700">
            Health Goals
          </label>
          <p className="mb-3 text-xs text-slate-500">
            Select one or more health goals by clicking on them. Click again to deselect.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
            {[
              { value: 'blood_sugar_control', label: 'Blood Sugar Control' },
              { value: 'weight_management', label: 'Weight Management' },
              { value: 'medication_adherence', label: 'Medication Adherence' },
              { value: 'lifestyle_improvement', label: 'Lifestyle Improvement' },
              { value: 'other', label: 'Other' },
            ].map((option) => {
              const isSelected = healthGoals.some(goal => goal.category === option.value)
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    if (isSelected) {
                      // Remove the goal
                      setHealthGoals(healthGoals.filter(goal => goal.category !== option.value))
                    } else {
                      // Add the goal
                      setHealthGoals([...healthGoals, { category: option.value, other_text: null }])
                    }
                  }}
                  className={`p-3 rounded-md border-2 text-left transition-colors ${
                    isSelected
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center">
                    <div className={`w-5 h-5 rounded border-2 mr-3 flex items-center justify-center ${
                      isSelected ? 'border-white bg-white' : 'border-slate-400'
                    }`}>
                      {isSelected && (
                        <svg className="w-3 h-3 text-slate-900" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      )}
                    </div>
                    <span className="font-medium">{option.label}</span>
                  </div>
                </button>
              )
            })}
          </div>

          {/* Show text input for "other" goal if selected */}
          {healthGoals.some(goal => goal.category === 'other') && (
            <div className="mb-4">
              <label htmlFor="healthGoalOtherText" className="block mb-2 text-sm font-medium text-slate-700">
                Describe Your "Other" Health Goal
              </label>
              <textarea
                id="healthGoalOtherText"
                value={healthGoals.find(goal => goal.category === 'other')?.other_text || ''}
                onChange={(e) => {
                  const otherGoalIndex = healthGoals.findIndex(goal => goal.category === 'other')
                  if (otherGoalIndex !== -1) {
                    const newGoals = [...healthGoals]
                    newGoals[otherGoalIndex] = {
                      category: 'other',
                      other_text: e.target.value
                    }
                    setHealthGoals(newGoals)
                  } else {
                    setHealthGoals([...healthGoals, { category: 'other', other_text: e.target.value }])
                  }
                }}
                placeholder="Describe your personal health goal (e.g., 'Maintain blood sugar levels between 80-130 mg/dL, exercise 30 minutes daily, lose 10 pounds in 3 months')"
                rows={4}
                className="w-full rounded-md border px-3 py-2"
              />
              <p className="mt-1 text-xs text-slate-500">
                Please describe your specific health goal in detail.
              </p>
            </div>
          )}
        </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-800 border-b pb-2">Alert Settings</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="criticalLowThreshold" className="block mb-2 text-sm font-medium text-slate-700">
                Critical Low Threshold (mg/dL)
              </label>
              <input
                type="number"
                id="criticalLowThreshold"
                value={criticalLowThreshold}
                onChange={(e) => setCriticalLowThreshold(e.target.value)}
                placeholder="e.g., 70"
                min="50"
                max="100"
                className="w-full rounded-md border px-3 py-2"
              />
            </div>
            <div>
              <label htmlFor="criticalHighThreshold" className="block mb-2 text-sm font-medium text-slate-700">
                Critical High Threshold (mg/dL)
              </label>
              <input
                type="number"
                id="criticalHighThreshold"
                value={criticalHighThreshold}
                onChange={(e) => setCriticalHighThreshold(e.target.value)}
                placeholder="e.g., 240"
                min="150"
                max="400"
                className="w-full rounded-md border px-3 py-2"
              />
            </div>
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

      {/* Diabetes Tip Toast Notification */}
      {showTipPopup && (
        <div className="fixed top-4 right-4 z-50 w-80 rounded-lg border border-green-300 bg-green-50 p-4 shadow-lg">
          <div className="flex items-start">
            <div className="flex-shrink-0">
              {/* You can add an icon here, e.g., an SVG checkmark */}
              <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="ml-3 w-0 flex-1 pt-0.5">
              <p className="text-sm font-medium text-green-800">Personalized Diabetes Tip!</p>
              <p className="mt-1 text-sm text-green-700">{diabetesTip}</p>
            </div>
            <div className="ml-4 flex flex-shrink-0">
              <button
                onClick={() => setShowTipPopup(false)}
                className="inline-flex rounded-md bg-green-50 text-green-500 hover:text-green-700 focus:outline-none focus:ring-2 focus:ring-green-600 focus:ring-offset-2"
              >
                <span className="sr-only">Close</span>
                <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path d="M6.293 6.293a1 1 0 011.414 0L10 8.586l2.293-2.293a1 1 0 111.414 1.414L11.414 10l2.293 2.293a1 1 0 01-1.414 1.414L10 11.414l-2.293 2.293a1 1 0 01-1.414-1.414L8.586 10 6.293 7.707a1 1 0 010-1.414z" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
