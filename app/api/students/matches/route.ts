import { createClient } from '@supabase/supabase-js'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'
export const revalidate = 0
export const fetchCache = 'force-no-store'

const NO_STORE = { 'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0' }

function adminClient() {
  return createClient(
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
}

// Ambil user dari Bearer token (Authorization header) atau cookie sesi.
async function resolveUser(request: NextRequest) {
  const admin = adminClient()
  const auth = request.headers.get('authorization') || ''
  const bearer = auth.toLowerCase().startsWith('bearer ')
    ? auth.slice(7).trim()
    : null

  if (bearer) {
    const { data, error } = await admin.auth.getUser(bearer)
    if (!error && data.user) return { user: data.user, admin }
  }

  // Fallback: sesi cookie (dipakai @supabase/ssr di browser)
  try {
    const store = await cookies()
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll: () => store.getAll(),
          setAll: () => {},
        },
      }
    )
    const { data, error } = await supabase.auth.getUser()
    if (!error && data.user) return { user: data.user, admin }
  } catch {
    // ignore, fall through
  }

  return { user: null, admin }
}

export async function GET(request: NextRequest) {
  try {
    const { user, admin } = await resolveUser(request)

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: NO_STORE })
    }

    const { searchParams } = new URL(request.url)
    const requestedStudentId = searchParams.get('student_id')

    // Student milik user yang login (bukan input bebas dari klien)
    const { data: studentRow, error: studentErr } = await admin
      .from('students')
      .select('id')
      .eq('user_id', user.id)
      .maybeSingle()

    if (studentErr) {
      console.error('[API student matches] student lookup:', studentErr)
      return NextResponse.json({ error: studentErr.message }, { status: 500, headers: NO_STORE })
    }

    if (!studentRow) {
      return NextResponse.json({ matches: [], offers: [] }, { headers: NO_STORE })
    }

    if (requestedStudentId && requestedStudentId !== studentRow.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403, headers: NO_STORE })
    }

    const { data: matches, error } = await admin
      .from('matches')
      .select(
        'id, status, matched_subjects, start_date, lesson_frequency, initiated_by, created_at, student_selected_at, tutor_confirmed_at, tutor_id, student_id, tutors:tutor_id(hourly_rate, experience_years, bio, user_profiles:user_id(name, avatar_url))'
      )
      .eq('student_id', studentRow.id)
      .order('created_at', { ascending: false })
      .limit(20)

    if (error) {
      console.error('[API student matches] query:', error)
      return NextResponse.json({ error: error.message }, { status: 500, headers: NO_STORE })
    }

    const rows = (matches || []).map((m: any) => ({
      ...m,
      tutor_name: m.tutors?.user_profiles?.name ?? null,
      tutor_avatar: m.tutors?.user_profiles?.avatar_url ?? null,
      hourly_rate: m.tutors?.hourly_rate ?? null,
    }))

    const offers = rows.filter(
      (m: any) => m.status === 'pending' && m.initiated_by === 'tutor'
    )

    return NextResponse.json({ matches: rows, offers }, { headers: NO_STORE })
  } catch (err) {
    console.error('[API student matches] unexpected:', err)
    return NextResponse.json({ error: 'Unexpected error' }, { status: 500, headers: NO_STORE })
  }
}
