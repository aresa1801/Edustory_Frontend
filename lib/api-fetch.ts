'use client'

import { createClient } from '@/lib/supabase/client'

/**
 * fetch ke route API internal dengan Authorization: Bearer <access_token>.
 * Sesi Supabase di browser disimpan di localStorage, sehingga middleware
 * (yang hanya membaca cookie) akan menolak request tanpa header ini.
 */
export async function apiFetch(input: string, init: RequestInit = {}) {
  let token: string | undefined
  try {
    const supabase = createClient()
    const {
      data: { session },
    } = await supabase.auth.getSession()
    token = session?.access_token
  } catch {
    token = undefined
  }

  const headers = new Headers(init.headers || {})
  if (token) headers.set('Authorization', `Bearer ${token}`)
  if (!headers.has('Cache-Control')) headers.set('Cache-Control', 'no-cache')

  return fetch(input, { cache: 'no-store', ...init, headers })
}
