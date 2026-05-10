import { NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import { getAnalysesByUser } from '@/lib/supabase'

export async function GET() {
  const session = await getSession()
  if (!session) return NextResponse.json([], { status: 401 })
  const analyses = await getAnalysesByUser(session.id)
  return NextResponse.json(analyses)
}