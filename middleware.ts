import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// DAFTAR EMAIL YANG DIIZINKAN BYPASS MAINTENANCE
const ALLOWED_EMAILS = [
  'gabriel.arelius@gmail.com',
  'program.struck30@gmail.com',
  'admin@edustory.com' // <-- tambahkan juga admin utama jika perlu
]

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  const isMaintenance = process.env.MAINTENANCE_MODE === 'true'
  const needsUser =
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/api/') ||
    isMaintenance

  // ============================================================
  // 0. FAST PATH — halaman publik tidak perlu round-trip ke Supabase.
  //    Ini memotong 1 network hop di setiap request marketing/landing.
  // ============================================================
  if (!needsUser) {
    return NextResponse.next()
  }

  // ============================================================
  // 1. SIAPKAN SUPABASE CLIENT UNTUK AMBIL USER
  // ============================================================
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set({ name, value, ...options })
          })
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          })
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options)
          })
        },
      },
    }
  )

  // Ambil user dari session cookie
  let { data: { user }, error } = await supabase.auth.getUser()

  // FALLBACK: klien browser (localStorage) mengirim Bearer token, bukan cookie.
  // Tanpa ini semua /api/* mengembalikan 401 dan halaman menggantung.
  const authHeader = request.headers.get('authorization') || ''
  if ((!user || error) && authHeader.toLowerCase().startsWith('bearer ')) {
    const token = authHeader.slice(7).trim()
    const { data: bearerData, error: bearerError } = await supabase.auth.getUser(token)
    if (!bearerError && bearerData.user) {
      user = bearerData.user
      error = null as any
    }
  }

  // ============================================================
  // API GUARD — session required + no cross-user access
  // ============================================================
  if (pathname.startsWith('/api/')) {
    const PUBLIC_API = [
      '/api/auth/callback',
      '/api/auth/logout',
      '/api/midtrans/webhook',
      '/api/payouts/webhook',
      '/api/cron/',
      '/api/debug-auth',
    ]
    const isPublicApi = PUBLIC_API.some((prefix) => pathname.startsWith(prefix))
    if (isPublicApi) return response

    if (!user || error) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const claimedUserId = request.nextUrl.searchParams.get('user_id')
    if (claimedUserId && claimedUserId !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    return response
  }

  // ============================================================
  // 2. CEK MAINTENANCE DENGAN PENGECUALIAN EMAIL
  // ============================================================
  // Jika maintenance aktif DAN user belum di halaman maintenance
  if (isMaintenance && !pathname.startsWith('/maintenance')) {
    // Cek apakah user login dan emailnya ada di whitelist
    const isAllowed = user && !error && ALLOWED_EMAILS.includes(user.email ?? '')

    // Jika bukan allowed user, redirect ke maintenance
    if (!isAllowed) {
      return NextResponse.redirect(new URL('/maintenance', request.url))
    }
    // Jika allowed, biarkan lanjut (tidak di-redirect)
  }

    // ============================================================
  // 3. PROTEKSI ROUTE DASHBOARD + ROLE-BASED ROUTING
  // ============================================================
  if (pathname.startsWith('/dashboard')) {
    if (!user || error) {
      const loginUrl = new URL('/auth/login', request.url)
      loginUrl.searchParams.set('redirect', pathname)
      return NextResponse.redirect(loginUrl)
    }

    // ⬇️ Admin email selalu bypass
    if (user.email === 'admin@edustory.com') {
      return response
    }

    // Ambil role user
    const { data: profile } = await supabase
      .from('user_profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle()

    if (!profile?.role) {
      const selectRoleUrl = new URL('/auth/select-role', request.url)
      return NextResponse.redirect(selectRoleUrl)
    }

    // ⬇️ Normalize role: 'siswa' dan 'student' dianggap sama
    const roleRaw = String(profile.role).toLowerCase()
    const role =
      roleRaw === 'siswa' || roleRaw === 'student' ? 'student'
      : roleRaw === 'tutor' ? 'tutor'
      : roleRaw === 'admin' ? 'admin'
      : null

    // ⬇️ CEK ROLE-BASED ACCESS
    // /dashboard/tutor → hanya untuk tutor
    if (pathname.startsWith('/dashboard/tutor') && role !== 'tutor') {
      return NextResponse.redirect(new URL(`/dashboard/${role ?? ''}`, request.url))
    }

    // /dashboard/student → hanya untuk student
    if (pathname.startsWith('/dashboard/student') && role !== 'student') {
      return NextResponse.redirect(new URL(`/dashboard/${role ?? ''}`, request.url))
    }

    // /dashboard/admin → hanya untuk admin
    if (pathname.startsWith('/dashboard/admin') && role !== 'admin') {
      return NextResponse.redirect(new URL(`/dashboard/${role ?? ''}`, request.url))
    }

    return response
  }

  // ============================================================
  // 4. ROUTE LAINNYA DIBIARKAN BEBAS
  // ============================================================
  return response
}

// Konfigurasi matcher: middleware berjalan di SEMUA halaman (kecuali asset statis & API)
// Ini penting agar maintenance berlaku global, tapi tetap tidak ganggu asset statis
export const config = {
  matcher: '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
}