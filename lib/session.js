import { cookies } from 'next/headers'

export async function getSession() {
  try {
    const cookieStore = await cookies()
    const raw = cookieStore.get('cs_session')?.value
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}