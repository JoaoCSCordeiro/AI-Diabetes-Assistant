import type { Profile } from '../types/api'

export interface UpdateProfileRequest {
  diabetes_type?: string | null
  insulin_routine?: string | null
  health_goal_category?: string | null
  health_goals_other?: string | null
  birth_date?: string | null
  gender?: string | null
  weight_kg?: number | null
  height_cm?: number | null
  date_of_diagnosis?: string | null
  activity_level?: string | null
  other_medications?: string | null
  other_health_conditions?: string | null
}

export class ProfileService {
  private token: string

  constructor(token: string) {
    this.token = token
  }

  async getProfile(): Promise<Profile> {
    const res = await fetch('/api/getProfile', {
      headers: { Authorization: `Bearer ${this.token}` },
    })

    if (!res.ok) {
      if (res.status === 403) {
        throw new Error('Authentication required')
      }
      throw new Error(`HTTP error! status: ${res.status}`)
    }

    return await res.json()
  }

  async updateProfile(profileData: UpdateProfileRequest): Promise<Profile> {
    const res = await fetch('/api/updateProfile', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.token}`,
      },
      body: JSON.stringify(profileData),
    })

    if (!res.ok) {
      if (res.status === 403) {
        throw new Error('Authentication required')
      }
      const errorData = await res.text()
      throw new Error(`HTTP error! status: ${res.status}, message: ${errorData}`)
    }

    return await res.json()
  }
}

