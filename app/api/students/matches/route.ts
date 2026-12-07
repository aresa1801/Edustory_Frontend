import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'
export const revalidate = 0
export const fetchCache = 'force-no-store'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    let studentId = searchParams.get('student_id')
    const userId = searchParams.get('user_id')

    if (!studentId && !userId) {
      return NextResponse.json(
        { error: 'student_id or user_id is required' },
        { status: 400 }
      )
    }

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      {
        global: {
          fetch: (input, init) => fetch(input, { ...init, cache: 'no-store' }),
        },
      }
    )

    if (!studentId && userId) {
      const { data: studentRow, error: studentErr } = await supabase
        .from('students')
        .select('id')
        .eq('user_id', userId)
        .maybeSingle()

      if (studentErr) {
        return NextResponse.json({ error: studentErr.message }, { status: 500 })
      }
      if (!studentRow) {
        return NextResponse.json({ matches: [], offers: [] })
      }
      studentId = studentRow.id
    }

    const { data: matches, error } = await supabase
      .from('matches')
      .select(
        'id, status, matched_subjects, start_date, lesson_frequency, initiated_by, created_at, student_selected_at, tutor_confirmed_at, tutor_id, student_id, tutors:tutor_id(hourly_rate, experience_years, bio, user_profiles:user_id(name, avatar_url, bio))'
      )
      .eq('student_id', studentId)
      .order('created_at', { ascending: false })
      .limit(20)

    if (error) {
      console.error('[API student matches] Error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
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

    return NextResponse.json(
      { matches: rows, offers },
      { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0' } }
    )
  } catch (err) {
    console.error('[API student matches] Unexpected error:', err)
    return NextResponse.json({ error: 'Unexpected error' }, { status: 500 })
  }
}
