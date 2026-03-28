export interface Profile {
  id: string
  full_name: string | null
  email: string | null
  role: string | null
  location: string | null
  avatar_url: string | null
  feeding_reminders: boolean
  health_alerts: boolean
  maintenance_reminders: boolean
  shedding_alerts: boolean
  created_at: string
  updated_at: string
}

export interface Reptile {
  id: string
  user_id: string
  name: string
  species: string
  morph: string | null
  sex: 'Male' | 'Female' | 'Unknown' | null
  date_hatched: string | null
  acquisition_date: string | null
  weight_grams: number | null
  length_cm: number | null
  source: string | null
  notes: string | null
  photo_url: string | null
  status: 'healthy' | 'attention' | 'critical'
  created_at: string
  updated_at: string
}

export interface Activity {
  id: string
  reptile_id: string
  user_id: string
  type: 'feeding' | 'shedding' | 'growth' | 'cleaning'
  title: string | null
  description: string | null
  weight_grams: number | null
  length_cm: number | null
  log_date: string
  log_time: string | null
  notes: string | null
  created_at: string
}

export interface HealthRecord {
  id: string
  reptile_id: string
  user_id: string
  type: 'vet_visit' | 'observation' | 'treatment'
  title: string
  description: string | null
  veterinarian: string | null
  status: 'clear' | 'concern' | 'critical'
  record_date: string
  created_at: string
}

export interface ShedRecord {
  id: string
  reptile_id: string
  user_id: string
  quality: 'complete' | 'incomplete' | 'stuck'
  notes: string | null
  photo_url: string | null
  shed_date: string
  created_at: string
}

export interface Equipment {
  id: string
  reptile_id: string
  user_id: string
  name: string
  type: 'lighting' | 'heating' | 'misting' | 'filter' | 'other'
  install_date: string | null
  lifespan_days: number
  status: 'healthy' | 'replace_soon' | 'overdue'
  notes: string | null
  created_at: string
}

export interface Reminder {
  id: string
  user_id: string
  reptile_id: string | null
  type: 'feeding' | 'supplement' | 'cleaning' | 'vet' | 'other'
  title: string
  description: string | null
  frequency: 'daily' | 'weekly' | 'biweekly' | 'monthly' | 'custom' | null
  next_due: string | null
  is_active: boolean
  created_at: string
}
