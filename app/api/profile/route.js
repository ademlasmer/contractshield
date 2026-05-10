import { NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import { supabaseAdmin } from '@/lib/supabase'
import { cookies } from 'next/headers'

export async function GET() {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const { data, error } = await supabaseAdmin
    .from('users').select('*').eq('id', session.id).single()

  if (error) return NextResponse.json({ error: 'User not found' }, { status: 404 })
  return NextResponse.json(data)
}

export async function PUT(request) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  try {
    const formData = await request.formData()
    const name = formData.get('name')
    const username = formData.get('username')
    const avatarFile = formData.get('avatar')

    if (name && name.trim().length < 2)
      return NextResponse.json({ error: 'Name must be at least 2 characters' }, { status: 400 })

    if (username && !/^[a-zA-Z0-9_]{3,20}$/.test(username))
      return NextResponse.json({ error: 'Username: 3-20 chars, letters/numbers/underscore only' }, { status: 400 })

    if (username) {
      const { data: existing } = await supabaseAdmin
        .from('users').select('id').eq('username', username).neq('id', session.id).single()
      if (existing) return NextResponse.json({ error: 'Username already taken' }, { status: 409 })
    }

    const updates = {}
    if (name !== null) updates.name = name.trim()
    if (username !== null) updates.username = username.trim() || null

    // Upload avatar to Supabase Storage
    if (avatarFile && avatarFile.size > 0) {
      const ext = avatarFile.name.split('.').pop()
      const path = `${session.id}.${ext}`
      const buffer = Buffer.from(await avatarFile.arrayBuffer())

      const { error: uploadError } = await supabaseAdmin.storage
        .from('avatars')
        .upload(path, buffer, {
          contentType: avatarFile.type,
          upsert: true,
        })

      if (uploadError) {
        console.error('Upload error:', uploadError)
        return NextResponse.json({ error: 'Image upload failed' }, { status: 500 })
      }

      const { data: urlData } = supabaseAdmin.storage.from('avatars').getPublicUrl(path)
      updates.avatar = urlData.publicUrl + '?t=' + Date.now()
    }

    // Handle preset avatar (URL string)
    const presetAvatar = formData.get('preset_avatar')
    if (presetAvatar) updates.avatar = presetAvatar

    // Handle remove avatar
    const removeAvatar = formData.get('remove_avatar')
    if (removeAvatar === 'true') updates.avatar = null

    const { data, error } = await supabaseAdmin
      .from('users').update(updates).eq('id', session.id).select().single()

    if (error) return NextResponse.json({ error: 'Update failed: ' + error.message }, { status: 500 })

    const response = NextResponse.json({ success: true, user: data })
    response.cookies.set('cs_session', JSON.stringify({
      id: data.id, email: data.email, name: data.name, avatar: data.avatar,
    }), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    })

    return response
  } catch (err) {
    console.error('Profile PUT error:', err)
    return NextResponse.json({ error: 'Internal error: ' + err.message }, { status: 500 })
  }
}