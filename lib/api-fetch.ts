'use client'

import { createClient } from '@/lib/supabase/client'

/** Ambil access token dari cookie Supabase (@supabase/ssr menyimpan sesi di cookie). */
function tokenFromCookie(): string | undefined {
  if (typeof document === 'undefined') return undefined
  try {
    const raw = document.cookie
      .split('; ')
      .find((c) => /(^|; )sb-.*-auth-token=/.test(c))
    if (!raw) return undefined
    const value = raw.split('=').slice(1).join('=')
    const b64 = value.startsWith('base64-') ? value.slice(7) : value
    const binary = atob(b64)
    const bytes = Uint8Array.from(binary, (ch) => ch.charCodeAt(0))
    const json = JSON.parse(new TextDecoder().decode(bytes))
    return json?.access_token || undefined
  } catch {
    return undefined
  }
}

async function tokenFromSession(): Promise<string | undefined> {
  try {
    const supabase = createClient()
    const session = await Promise.race([
      supabase.auth.getSession().then((r) => r.data.session),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 2000)),
    ])
    return session?.access_token || undefined
  } catch {
    return undefined
  }
}

/**
 * fetch ke route API internal dengan Authorization: Bearer <access_token>.
 * Middleware memverifikasi cookie, tapi sebagian route butuh identitas user
 * eksplisit — header ini membuatnya tahan terhadap timing/lock Supabase.
 */
export async function apiFetch(input: string, init: RequestInit = {}) {
  const token = tokenFromCookie() || (await tokenFromSession())

  const headers = new Headers(init.headers || {})
  if (token) headers.set('Authorization', `Bearer ${token}`)

  return fetch(input, { ...init, headers, cache: 'no-store' })
}
