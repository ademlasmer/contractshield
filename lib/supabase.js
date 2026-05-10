import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
)

// Supabase admin client (server-side only, uses service role key)
export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

// Upsert user after Google login
export async function upsertUser({ email, name, avatar }) {
  const { data, error } = await supabaseAdmin
    .from('users')
    .upsert({ email, name, avatar }, { onConflict: 'email' })
    .select()
    .single()

  if (error) { console.error('upsertUser error:', error); return null }
  return data
}

// Get user by email
export async function getUserByEmail(email) {
  const { data, error } = await supabaseAdmin
    .from('users')
    .select('*')
    .eq('email', email)
    .single()

  if (error) return null
  return data
}

// Save a new analysis
export async function saveAnalysis({ user_id, filename, status = 'pending', result = null }) {
  const { data, error } = await supabaseAdmin
    .from('analyses')
    .insert({ user_id, filename, status, result })
    .select()
    .single()

  if (error) { console.error('saveAnalysis error:', error); return null }
  return data
}

// Get all analyses for a user
export async function getAnalysesByUser(user_id) {
  const { data, error } = await supabaseAdmin
    .from('analyses')
    .select('*')
    .eq('user_id', user_id)
    .order('created_at', { ascending: false })

  if (error) { console.error('getAnalyses error:', error); return [] }
  return data
}

// Get user stats
export async function getUserStats(user_id) {
  const analyses = await getAnalysesByUser(user_id)
  const total = analyses.length
  const scores = analyses.filter(a => a.result?.score).map(a => a.result.score)
  const avgScore = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0
  const issuesFixed = analyses.filter(a => a.status === 'fixed').length
  const secured = analyses.filter(a => a.status === 'clean').length

  return { total, avgScore, issuesFixed, secured }
}
