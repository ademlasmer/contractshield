import { NextResponse } from 'next/server'

export async function GET(request) {
  const response = NextResponse.redirect(`${process.env.NEXT_PUBLIC_URL}/`)
  response.cookies.delete('cs_session')
  return response
}
