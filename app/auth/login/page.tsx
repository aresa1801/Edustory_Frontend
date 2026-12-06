'use client'

import { Suspense, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Loader2 } from 'lucide-react'
import { createClient } from '@/lib/auth'
import { BrandLogo } from '@/components/brand/logo'
import { GoogleIcon } from '@/components/brand/google-icon'

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const nextPath = (() => {
    const raw = searchParams.get('redirect') || searchParams.get('next')
    if (!raw || !raw.startsWith('/') || raw.startsWith('//')) return null
    return raw
  })()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(searchParams.get('error'))
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [emailLoading, setEmailLoading] = useState(false)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) router.replace(nextPath || '/dashboard')
    })
  }, [router, nextPath])

  const handleGoogle = async () => {
    setLoading(true)
    setError(null)
    try {
      const callbackUrl = new URL('/auth/callback', window.location.origin)
      if (nextPath) callbackUrl.searchParams.set('next', nextPath)

      const supabase = createClient()
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: callbackUrl.toString(),
          queryParams: { prompt: 'select_account' },
        },
      })
      if (error) throw error
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal masuk dengan Google')
      setLoading(false)
    }
  }

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setEmailLoading(true)
    setError(null)
    try {
      const supabase = createClient()
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })
      if (signInError) throw signInError
      router.replace(nextPath || '/dashboard')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal masuk. Periksa email dan kata sandi.')
      setEmailLoading(false)
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="rounded-3xl border border-border bg-card p-7 shadow-sm">
          <div className="flex justify-center">
            <BrandLogo size="md" href={null} />
          </div>

          <h1 className="mt-7 text-center font-display text-2xl font-bold">Masuk ke Edustory</h1>
          <p className="mt-1 text-center text-sm text-muted-foreground">
            Satu akun untuk siswa, tutor, dan orang tua.
          </p>

          {error ? (
            <p className="mt-5 rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {error}
            </p>
          ) : null}

          <button
            onClick={handleGoogle}
            disabled={loading}
            className="mt-6 flex h-12 w-full items-center justify-center gap-2.5 rounded-xl border border-border bg-background text-sm font-semibold transition hover:bg-muted disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <GoogleIcon className="h-4 w-4" />}
            {loading ? 'Mengalihkan...' : 'Lanjutkan dengan Google'}
          </button>

          <div className="mt-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-border" />
            <span className="text-[11px] uppercase tracking-wide text-muted-foreground">atau</span>
            <span className="h-px flex-1 bg-border" />
          </div>

          <form onSubmit={handleEmailLogin} className="mt-5 space-y-3">
            <div className="space-y-1.5">
              <label htmlFor="email" className="text-xs font-medium text-muted-foreground">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="h-12 w-full rounded-xl border border-border bg-background px-3.5 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="password" className="text-xs font-medium text-muted-foreground">
                Kata sandi
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="h-12 w-full rounded-xl border border-border bg-background px-3.5 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <button
              type="submit"
              disabled={emailLoading || loading}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
            >
              {emailLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {emailLoading ? 'Memeriksa...' : 'Masuk dengan email'}
            </button>
          </form>

          <p className="mt-5 text-center text-[11px] leading-relaxed text-muted-foreground">
            Dengan masuk, kamu menyetujui{' '}
            <Link href="/terms" className="text-primary underline">
              Ketentuan Layanan
            </Link>{' '}
            dan{' '}
            <Link href="/privacy" className="text-primary underline">
              Kebijakan Privasi
            </Link>
            .
          </p>
        </div>

        <p className="mt-5 text-center text-xs text-muted-foreground">
          <Link href="/" className="hover:text-foreground">
            ← Kembali ke beranda
          </Link>
        </p>
      </div>
    </main>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  )
}
