import { NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import { saveAnalysis } from '@/lib/supabase'

export async function POST(request) {
  try {
    const session = await getSession()
    if (!session) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

    const formData = await request.formData()
    const file = formData.get('file')

    if (!file) return NextResponse.json({ error: 'Missing file' }, { status: 400 })
    if (!file.name.endsWith('.sol')) return NextResponse.json({ error: 'Only .sol files accepted' }, { status: 400 })
    if (file.size > 512 * 1024) return NextResponse.json({ error: 'File too large (max 500 KB)' }, { status: 400 })

    // Save analysis record in Supabase with status pending
    const analysis = await saveAnalysis({
      user_id: session.id,
      filename: file.name,
      status: 'pending',
      result: null,
    })

    // Forward to n8n webhook
    const n8nForm = new FormData()
    n8nForm.append('file', file)
    n8nForm.append('email', session.email)
    n8nForm.append('analysis_id', analysis?.id || '')

    const n8nRes = await fetch(process.env.N8N_WEBHOOK_URL, {
      method: 'POST',
      body: n8nForm,
    })

    if (!n8nRes.ok) throw new Error(`n8n returned ${n8nRes.status}`)

    return NextResponse.json({
      status: 'processing',
      analysis_id: analysis?.id,
      message: `Audit started for ${file.name}. Report will be emailed to ${session.email}`,
    })
  } catch (err) {
    console.error('Analyze error:', err)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
