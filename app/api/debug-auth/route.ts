import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET() {
  const store = await cookies()
  const names = store.getAll().map((c) => c.name)
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  let user: any = null
  let err: any = null
  try {
    const supabase = createServerClient(url!, key!, {
      cookies: {
        getAll: () => store.getAll(),
        setAll: () => {},
      },
    })
    const res = await supabase.auth.getUser()
    user = res.data.user?.email ?? null
    err = res.error?.message ?? null
  } catch (e: any) {
    err = 'throw: ' + (e?.message || String(e))
  }

  return NextResponse.json({
    hasUrl: !!url,
    hasKey: !!key,
    cookieNames: names,
    user,
    err,
  })
}
