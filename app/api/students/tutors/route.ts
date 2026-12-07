import { createClient } from '@supabase/supabase-js'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'
export const revalidate = 0
export const fetchCache = 'force-no-store'

const NO_STORE = { 'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0' }

export async function GET(request: NextRequest) {
  try {
    const auth = request.headers.get('authorization') || ''
    const bearer = auth.toLowerCase().startsWith('bearer ')
      ? auth.slice(7).trim()
      : null

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      {
        auth: { persistSession: false, autoRefreshToken: false },
        global: {
          fetch: (input: RequestInfo | URL, init?: RequestInit) =>
            fetch(input, { ...init, cache: 'no-store' }),
        },
      }
    )

    // Butuh sesi valid: Bearer token atau cookie sesi @supabase/ssr
    let authenticated = false
    if (bearer) {
      const { data, error } = await supabase.auth.getUser(bearer)
      authenticated = !error && !!data.user
    }
    if (!authenticated) {
      try {
        const store = await cookies()
        const ssr = createServerClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
          {
            cookies: {
              getAll: () => store.getAll(),
              setAll: () => {},
            },
          }
        )
        const { data, error } = await ssr.auth.getUser()
        authenticated = !error && !!data.user
      } catch {
        authenticated = false
      }
    }
    if (!authenticated) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: NO_STORE })
    }

    const { data, error } = await supabase
      .from('tutors')
      .select(`
        id,
        user_id,
        qualifications,
        experience_years,
        hourly_rate,
        rating,
        total_reviews,
        verified,
        full_name,
        bio,
        phone,
        avatar_url,
        specializations_sd,
        specializations_smp,
        specializations_sma,
        user_profiles:user_id(name, avatar_url)
      `)
      .eq('approval_status', 'approved')
      .order('rating', { ascending: false, nullsFirst: false })

    if (error) {
      console.error('[API student tutors] Error:', error)
      return NextResponse.json({ error: error.message }, { status: 500, headers: NO_STORE })
    }

    const rows = (data || []).map((t: any) => ({
      ...t,
      specializations: [
        ...(t.specializations_sd || []),
        ...(t.specializations_smp || []),
        ...(t.specializations_sma || []),
      ],
      user_profiles: {
        name: t.full_name || t.user_profiles?.name || 'Tutor',
        avatar_url: t.avatar_url || t.user_profiles?.avatar_url || null,
        bio: t.bio || null,
        phone: t.phone || null,
      },
    }))

    return NextResponse.json({ tutors: rows }, { headers: NO_STORE })
  } catch (err) {
    console.error('[API student tutors] Unexpected error:', err)
    return NextResponse.json({ error: 'Unexpected error' }, { status: 500, headers: NO_STORE })
  }
}
