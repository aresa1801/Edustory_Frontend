import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'
export const revalidate = 0
export const fetchCache = 'force-no-store'

export async function GET() {
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      {
        global: {
          fetch: (input, init) => fetch(input, { ...init, cache: 'no-store' }),
        },
      }
    )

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
      return NextResponse.json({ error: error.message }, { status: 500 })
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

    return NextResponse.json(
      { tutors: rows },
      { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0' } }
    )
  } catch (err) {
    console.error('[API student tutors] Unexpected error:', err)
    return NextResponse.json({ error: 'Unexpected error' }, { status: 500 })
  }
}
