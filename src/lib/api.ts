import { createClient } from './supabase'
import type { Reptile, Activity, HealthRecord, ShedRecord, Equipment, Reminder, Profile } from './types'

const supabase = () => createClient()

// ── Profiles ──────────────────────────────────────────────

export async function getProfile(): Promise<Profile | null> {
  const { data: { user } } = await supabase().auth.getUser()
  if (!user) return null
  const { data } = await supabase()
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()
  return data
}

export async function updateProfile(updates: Partial<Pick<Profile, 'full_name' | 'avatar_url' | 'feeding_reminders' | 'health_alerts' | 'maintenance_reminders' | 'shedding_alerts'>>) {
  const { data: { user } } = await supabase().auth.getUser()
  if (!user) throw new Error('Not authenticated')
  const { data, error } = await supabase()
    .from('profiles')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', user.id)
    .select()
    .single()
  if (error) throw error
  return data as Profile
}

// ── Reptiles ──────────────────────────────────────────────

export async function getReptiles(): Promise<Reptile[]> {
  const { data, error } = await supabase()
    .from('reptiles')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

export async function getReptile(id: string): Promise<Reptile | null> {
  const { data, error } = await supabase()
    .from('reptiles')
    .select('*')
    .eq('id', id)
    .single()
  if (error) return null
  return data
}

export async function createReptile(reptile: {
  name: string
  species: string
  morph?: string | null
  sex?: 'Male' | 'Female' | 'Unknown'
  date_hatched?: string | null
  acquisition_date?: string | null
  weight_grams?: number | null
  length_cm?: number | null
  source?: string | null
  notes?: string | null
  photo_url?: string | null
}): Promise<Reptile> {
  const { data: { user } } = await supabase().auth.getUser()
  if (!user) throw new Error('Not authenticated')
  const { data, error } = await supabase()
    .from('reptiles')
    .insert({ ...reptile, user_id: user.id })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateReptile(id: string, updates: Partial<Reptile>): Promise<Reptile> {
  const { data, error } = await supabase()
    .from('reptiles')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteReptile(id: string) {
  const { error } = await supabase()
    .from('reptiles')
    .delete()
    .eq('id', id)
  if (error) throw error
}

// ── Activities ────────────────────────────────────────────

export async function getActivities(reptileId?: string, limit = 20): Promise<(Activity & { reptiles?: { name: string; species: string } })[]> {
  let query = supabase()
    .from('activities')
    .select('*, reptiles(name, species)')
    .order('log_date', { ascending: false })
    .limit(limit)
  if (reptileId) query = query.eq('reptile_id', reptileId)
  const { data, error } = await query
  if (error) throw error
  return data ?? []
}

export async function createActivity(activity: {
  reptile_id: string
  type: Activity['type']
  title?: string | null
  description?: string | null
  weight_grams?: number | null
  length_cm?: number | null
  log_date?: string
  notes?: string | null
}): Promise<Activity> {
  const { data: { user } } = await supabase().auth.getUser()
  if (!user) throw new Error('Not authenticated')
  const { data, error } = await supabase()
    .from('activities')
    .insert({ ...activity, user_id: user.id })
    .select()
    .single()
  if (error) throw error
  return data
}

// ── Health Records ────────────────────────────────────────

export async function getHealthRecords(reptileId?: string): Promise<(HealthRecord & { reptiles?: { name: string; species: string } })[]> {
  let query = supabase()
    .from('health_records')
    .select('*, reptiles(name, species)')
    .order('record_date', { ascending: false })
  if (reptileId) query = query.eq('reptile_id', reptileId)
  const { data, error } = await query
  if (error) throw error
  return data ?? []
}

export async function createHealthRecord(record: {
  reptile_id: string
  type: HealthRecord['type']
  title: string
  description?: string | null
  veterinarian?: string | null
  record_date?: string
}): Promise<HealthRecord> {
  const { data: { user } } = await supabase().auth.getUser()
  if (!user) throw new Error('Not authenticated')
  const { data, error } = await supabase()
    .from('health_records')
    .insert({ ...record, user_id: user.id })
    .select()
    .single()
  if (error) throw error
  return data
}

// ── Shed Records ──────────────────────────────────────────

export async function getShedRecords(reptileId?: string): Promise<(ShedRecord & { reptiles?: { name: string; species: string } })[]> {
  let query = supabase()
    .from('shed_records')
    .select('*, reptiles(name, species)')
    .order('shed_date', { ascending: false })
  if (reptileId) query = query.eq('reptile_id', reptileId)
  const { data, error } = await query
  if (error) throw error
  return data ?? []
}

export async function createShedRecord(record: {
  reptile_id: string
  quality: ShedRecord['quality']
  notes?: string | null
  shed_date?: string
}): Promise<ShedRecord> {
  const { data: { user } } = await supabase().auth.getUser()
  if (!user) throw new Error('Not authenticated')
  const { data, error } = await supabase()
    .from('shed_records')
    .insert({ ...record, user_id: user.id })
    .select()
    .single()
  if (error) throw error
  return data
}

// ── Equipment ─────────────────────────────────────────────

export async function getEquipment(): Promise<(Equipment & { reptiles?: { name: string; species: string } })[]> {
  const { data, error } = await supabase()
    .from('equipment')
    .select('*, reptiles(name, species)')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

export async function createEquipment(equipment: {
  reptile_id: string
  name: string
  type: Equipment['type']
  install_date?: string | null
  lifespan_days?: number
  notes?: string | null
}): Promise<Equipment> {
  const { data: { user } } = await supabase().auth.getUser()
  if (!user) throw new Error('Not authenticated')
  const { data, error } = await supabase()
    .from('equipment')
    .insert({ ...equipment, user_id: user.id })
    .select()
    .single()
  if (error) throw error
  return data
}

// ── Reminders ─────────────────────────────────────────────

export async function getReminders(): Promise<(Reminder & { reptiles?: { name: string; species: string } })[]> {
  const { data, error } = await supabase()
    .from('reminders')
    .select('*, reptiles(name, species)')
    .eq('is_active', true)
    .order('next_due', { ascending: true })
  if (error) throw error
  return data ?? []
}

export async function createReminder(reminder: {
  reptile_id?: string | null
  type: Reminder['type']
  title: string
  description?: string | null
  frequency?: Reminder['frequency']
  next_due?: string | null
}): Promise<Reminder> {
  const { data: { user } } = await supabase().auth.getUser()
  if (!user) throw new Error('Not authenticated')
  const { data, error } = await supabase()
    .from('reminders')
    .insert({ ...reminder, user_id: user.id })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function toggleReminder(id: string, isActive: boolean) {
  const { error } = await supabase()
    .from('reminders')
    .update({ is_active: isActive })
    .eq('id', id)
  if (error) throw error
}

// ── Photo Upload ──────────────────────────────────────────

export async function uploadPhoto(file: File, folder = 'reptiles'): Promise<string> {
  const { data: { user } } = await supabase().auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const ext = file.name.split('.').pop() || 'jpg'
  const fileName = `${user.id}/${folder}/${Date.now()}.${ext}`

  const { error } = await supabase().storage
    .from('photos')
    .upload(fileName, file, { upsert: true })
  if (error) throw error

  const { data } = supabase().storage
    .from('photos')
    .getPublicUrl(fileName)

  return data.publicUrl
}

// ── Dashboard Stats ───────────────────────────────────────

export async function getDashboardStats() {
  const [reptiles, reminders, activities] = await Promise.all([
    getReptiles(),
    getReminders(),
    getActivities(undefined, 10),
  ])

  const now = new Date()
  const dueReminders = reminders.filter(r => r.next_due && new Date(r.next_due) <= now).length

  return {
    reptileCount: reptiles.length,
    remindersDue: dueReminders,
    reptiles,
    recentActivities: activities,
  }
}
