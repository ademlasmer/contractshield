import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET(request, { params }) {
  const { id } = await params
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })

  const { data, error } = await supabaseAdmin
    .from('analyses')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !data) return NextResponse.json({ error: 'Analysis not found' }, { status: 404 })
  return NextResponse.json(data)
}

export async function PATCH(request, { params }) {
  try {
    const secret = request.headers.get('x-webhook-secret')
    if (secret !== (process.env.WEBHOOK_SECRET || 'contractshield2026')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    if (!id) return NextResponse.json({ error: 'Missing analysis id' }, { status: 400 })

    const body = await request.json()
    const { status, result } = body
    const parsed = typeof result === 'string' ? JSON.parse(result) : result

    const { data, error } = await supabaseAdmin
      .from('analyses')
      .update({ status: status || 'done', result: parsed })
      .eq('id', id)
      .select()
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ success: true, data })
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}