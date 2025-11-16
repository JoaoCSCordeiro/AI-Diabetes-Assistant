import React, { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import type { Profile } from '../../types/api'

// Helper function to generate a personalized diabetes tip
function generateDiabetesTip(profile: Profile): string {
  const {
    diabetes_type,
    activity_level,
    health_goals,
    age,
    weight_kg,
    height_cm,
    date_of_diagnosis,
    insulin_routine,
    other_medications,
    other_health_conditions,
  } = profile

  const tips = []

  if (diabetes_type === 'type1') {
    tips.push("For Type 1 Diabetes, consistent carbohydrate counting is key for insulin dosing. Always monitor your blood sugar closely!");
  } else if (diabetes_type === 'type2') {
    tips.push("If you have Type 2 Diabetes, focusing on a balanced diet with controlled portions and regular physical activity can significantly improve blood sugar management.");
  } else if (diabetes_type === 'gestational') {
    tips.push("For Gestational Diabetes, managing blood sugar through diet and exercise is crucial for both you and your baby's health. Consult your doctor regularly.");
  } else {
    tips.push("Understanding your specific diabetes type is important for tailored management. Discuss this with your healthcare provider.");
  }

  if (activity_level === 'sedentary' || activity_level === 'light') {
    tips.push("Increasing your physical activity, even with short walks, can greatly help with blood sugar control and overall well-being.");
  } else if (activity_level === 'active' || activity_level === 'very_active') {
    tips.push("Great job staying active! Remember to monitor your blood sugar before and after exercise, and adjust your food or insulin as needed to prevent lows.");
  }

  if (health_goals) {
    tips.push(`Keep working towards your health goals: "${health_goals}". Breaking them into smaller steps can make them more achievable.`);
  } else {
    tips.push("Consider setting clear health goals! They can provide direction and motivation for managing your diabetes effectively.");
  }

  if (age && age < 30) {
    tips.push("As a younger individual with diabetes, consistent monitoring and proactive management can help prevent long-term complications.");
  } else if (age && age >= 60) {
    tips.push("For older adults with diabetes, regular check-ups and medication reviews are important to manage potential age-related health changes.");
  }

  if (weight_kg && height_cm) {
    const bmi = weight_kg / ((height_cm / 100) * (height_cm / 100));
    if (bmi > 25) {
      tips.push(`Your BMI is ${bmi.toFixed(1)}. Even a small amount of weight loss can significantly improve insulin sensitivity and blood sugar control.`);
    } else if (bmi < 18.5) {
      tips.push(`Your BMI is ${bmi.toFixed(1)}. Ensure you're getting adequate nutrition to maintain a healthy weight, which is important for diabetes management.`);
    }
  }

  if (insulin_routine) {
    tips.push("Adhering to your insulin routine consistently is vital. If you have questions or concerns, always consult your doctor or diabetes educator.");
  }

  if (other_medications) {
    tips.push("Remember to discuss all your medications, including over-the-counter drugs and supplements, with your doctor to avoid interactions that could affect your diabetes.");
  }

  if (other_health_conditions) {
    tips.push("Managing co-existing health conditions alongside diabetes is important. Work closely with your healthcare team for integrated care.");
  }

  if (date_of_diagnosis) {
    const diagnosisDate = new Date(date_of_diagnosis);
    const now = new Date();
    const yearsSinceDiagnosis = now.getFullYear() - diagnosisDate.getFullYear();
    if (yearsSinceDiagnosis >= 5) {
      tips.push(`You've been managing diabetes for ${yearsSinceDiagnosis} years! Regular screenings for complications (eyes, kidneys, feet) are especially important.`);
    }
  }

  // Fallback tip if no specific tips are generated
  if (tips.length === 0) {
    tips.push("Regularly check your blood sugar, eat a balanced diet, and stay active for better diabetes management. Consult your healthcare provider for personalized advice.");
  }

  // Return a random tip from the generated list
  return tips[Math.floor(Math.random() * tips.length)];
}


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

  // New state for the tip popup
  const [showTipPopup, setShowTipPopup] = useState<boolean>(false)
  const [diabetesTip, setDiabetesTip] = useState<string>('')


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
    setShowTipPopup(false) // Hide popup on new submission

    if (!token) {
      setError('Authentication required')
      setSaving(false)
      return
    }

    const profileDataToSend = {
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
    }

    try {
      const res = await fetch('/api/updateProfile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(profileDataToSend),
      })

      if (!res.ok) {
        if (res.status === 403) {
          throw new Error('Authentication required')
        }
        const errorData = await res.text()
        throw new Error(`HTTP error! status: ${res.status}, message: ${errorData}`)
      }

      // Assuming the backend returns the updated profile or a confirmation
      await res.json()
      setSuccess('Profile updated successfully!')
      
      // Generate and show tip
      const currentProfile: Profile = {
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
      };
      setDiabetesTip(generateDiabetesTip(currentProfile));
      setShowTipPopup(true);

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

      {/* Diabetes Tip Popup */}
      {showTipPopup && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex justify-center items-center z-50">
          <div className="relative p-8 border w-96 shadow-lg rounded-md bg-white">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Personalized Diabetes Tip!</h3>
            <p className="text-gray-700 mb-6">{diabetesTip}</p>
            <div className="flex justify-end">
              <button
                onClick={() => setShowTipPopup(false)}
                className="px-4 py-2 bg-slate-900 text-white text-base font-medium rounded-md w-full shadow-sm hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-500"
              >
                Got it!
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
