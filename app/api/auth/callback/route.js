import { NextResponse } from 'next/server'
import { upsertUser } from '@/lib/supabase'

export async function GET(request) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get('code')
  const base = process.env.NEXT_PUBLIC_URL

  if (!code) return NextResponse.redirect(`${base}/?error=no_code`)

  try {
    // 1. Exchange code for tokens
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        redirect_uri: `${base}/api/auth/callback`,
        grant_type: 'authorization_code',
      }),
    })
    const tokens = await tokenRes.json()
    if (!tokens.access_token) return NextResponse.redirect(`${base}/?error=token_failed`)

    // 2. Get Google user info
    const userRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    })
    const googleUser = await userRes.json()

    // 3. Upsert user in Supabase
    const dbUser = await upsertUser({
      email: googleUser.email,
      name: googleUser.name,
      avatar: googleUser.picture,
    })

    if (!dbUser) return NextResponse.redirect(`${base}/?error=db_error`)

    // 4. Set session cookie with real DB user id
    const response = NextResponse.redirect(`${base}/dashboard`)
    response.cookies.set('cs_session', JSON.stringify({
      id: dbUser.id,
      email: dbUser.email,
      name: dbUser.name,
      avatar: dbUser.avatar,
    }), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    })

    return response
  } catch (err) {
    console.error('OAuth callback error:', err)
    return NextResponse.redirect(`${base}/?error=auth_failed`)
  }
}
