'use client'

import Link from 'next/link'
import {
  ArrowRight,
  BadgeCheck,
  BookOpenCheck,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  GraduationCap,
  Laptop,
  MessageCircle,
  Search,
  Sparkles,
  Star,
  Users,
} from 'lucide-react'
import { BrandLogo } from '@/components/brand/logo'

const QUICK_ACTIONS = [
  {
    href: '/les-privat',
    label: 'Les Privat',
    hint: 'Ke rumah',
    icon: GraduationCap,
  },
  {
    href: '/les-online',
    label: 'Les Online',
    hint: 'Live 1-on-1',
    icon: Laptop,
  },
  {
    href: '/kelas-semi-privat',
    label: 'Semi Privat',
    hint: 'Grup kecil',
    icon: Users,
  },
  {
    href: '/homeschooling',
    label: 'Homeschool',
    hint: 'Fleksibel',
    icon: BookOpenCheck,
  },
] as const

const PROGRAMS = [
  {
    level: 'SD',
    title: 'Fondasi kuat kelas 1–6',
    detail: 'Calistung, tematik, dan kebiasaan belajar',
    price: 'Mulai Rp75rb/sesi',
    href: '/les-privat/sd',
    tone: 'from-emerald-500/20 to-emerald-500/5',
  },
  {
    level: 'SMP',
    title: 'Naik kelas tanpa drama',
    detail: 'Matematika, IPA, IPS, dan bahasa',
    price: 'Mulai Rp85rb/sesi',
    href: '/les-privat/smp',
    tone: 'from-sky-500/20 to-sky-500/5',
  },
  {
    level: 'SMA',
    title: 'Siap UTBK & sekolah',
    detail: 'Saintek, soshum, dan pendampingan tugas',
    price: 'Mulai Rp95rb/sesi',
    href: '/les-privat/sma',
    tone: 'from-amber-500/20 to-amber-500/5',
  },
] as const

const REASONS = [
  { icon: BadgeCheck, title: 'Tutor terkurasi', body: 'Seleksi ketat, microteaching, dan evaluasi berkala.' },
  { icon: CalendarClock, title: 'Jadwal ikut kamu', body: 'Atur sesi harian, mingguan, atau menjelang ujian.' },
  { icon: MessageCircle, title: 'Laporan tiap sesi', body: 'Catatan tutor dan progres belajar transparan.' },
] as const

const TESTIMONIALS = [
  {
    name: 'Rani, ibu siswa SMP',
    body: 'Anak saya jadi mau belajar sendiri. Tutornya sabar dan laporan tiap sesi jelas.',
  },
  {
    name: 'Dimas, siswa SMA',
    body: 'Persiapan UTBK jadi terarah. Try out dan pembahasan soal sangat membantu.',
  },
  {
    name: 'Sarah, ibu siswa SD',
    body: 'Praktis atur jadwal dari HP. Tutor datang tepat waktu dan komunikatif.',
  },
] as const

export default function MobileHome() {
  return (
    <div className="md:hidden">
      {/* App bar */}
      <header className="sticky top-0 z-40 border-b border-border/50 bg-background/85 backdrop-blur-xl">
        <div className="flex h-14 items-center justify-between px-4">
          <BrandLogo size="sm" />
          <div className="flex items-center gap-1">
            <Link
              href="/layanan"
              aria-label="Cari layanan"
              className="flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground active:bg-accent"
            >
              <Search className="h-5 w-5" />
            </Link>
            <Link
              href="/dashboard"
              aria-label="Akun saya"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border/60 bg-card text-sm font-semibold text-foreground active:bg-accent"
            >
              AK
            </Link>
          </div>
        </div>
      </header>

      <div className="space-y-6 px-4 pb-6 pt-4">
        {/* Greeting */}
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Selamat datang</p>
          <h1 className="mt-1 text-2xl font-semibold leading-tight text-foreground">
            Mau belajar apa hari ini?
          </h1>
        </div>

        {/* Hero card */}
        <section className="relative overflow-hidden rounded-3xl border border-primary/25 bg-gradient-to-br from-primary/25 via-primary/10 to-transparent p-5">
          <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-primary/20 blur-2xl" />
          <div className="relative">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-2.5 py-1 text-[11px] font-semibold text-primary">
              <Sparkles className="h-3 w-3" /> Tutor terkurasi
            </span>
            <h2 className="mt-3 text-xl font-semibold leading-snug text-foreground">
              Belajar privat yang terasa personal
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              Ke rumah di Yogyakarta atau online di seluruh Indonesia.
            </p>
            <div className="mt-4 flex gap-2">
              <a
                href="https://wa.me/6282113113063?text=Halo%20Edustory%2C%20saya%20mau%20konsultasi%20belajar"
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground active:opacity-90"
              >
                Konsultasi gratis <ArrowRight className="h-4 w-4" />
              </a>
              <Link
                href="/layanan"
                className="inline-flex h-11 items-center justify-center rounded-xl border border-border/70 bg-card px-4 text-sm font-semibold text-foreground active:bg-accent"
              >
                Program
              </Link>
            </div>
            <div className="mt-4 flex items-center gap-4 border-t border-border/40 pt-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> 4,9/5
              </span>
              <span>1.200+ tutor</span>
              <span>8.000+ sesi</span>
            </div>
          </div>
        </section>

        {/* Quick actions */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground">Pilih layanan</h2>
            <Link href="/layanan" className="text-xs font-medium text-primary">
              Semua
            </Link>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {QUICK_ACTIONS.map(({ href, label, hint, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="flex flex-col items-center gap-1.5 rounded-2xl border border-border/50 bg-card px-1 py-3 text-center active:bg-accent"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/12 text-primary">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="text-[11px] font-semibold leading-tight text-foreground">{label}</span>
                <span className="text-[10px] leading-tight text-muted-foreground">{hint}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Programs */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground">Program populer</h2>
            <Link href="/layanan" className="text-xs font-medium text-primary">
              Lihat semua
            </Link>
          </div>
          <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {PROGRAMS.map((p) => (
              <Link
                key={p.href}
                href={p.href}
                className={`w-[72%] shrink-0 snap-start rounded-2xl border border-border/50 bg-gradient-to-br ${p.tone} p-4 active:opacity-90`}
              >
                <span className="inline-flex rounded-lg bg-background/60 px-2 py-0.5 text-[11px] font-bold text-foreground">
                  {p.level}
                </span>
                <h3 className="mt-2 text-sm font-semibold leading-snug text-foreground">{p.title}</h3>
                <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{p.detail}</p>
                <p className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                  {p.price} <ChevronRight className="h-3.5 w-3.5" />
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* Learning card */}
        <Link
          href="/dashboard/student"
          className="flex items-center gap-3 rounded-2xl border border-primary/30 bg-primary/10 p-4 active:opacity-90"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/20 text-primary">
            <BookOpenCheck className="h-5 w-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-foreground">Lanjut belajar</span>
            <span className="block truncate text-xs text-muted-foreground">
              Lihat jadwal, progres, dan catatan tutor
            </span>
          </span>
          <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" />
        </Link>

        {/* Why us */}
        <section>
          <h2 className="mb-3 text-sm font-semibold text-foreground">Kenapa Edustory</h2>
          <div className="space-y-2">
            {REASONS.map(({ icon: Icon, title, body }) => (
              <div key={title} className="flex gap-3 rounded-2xl border border-border/50 bg-card p-3.5">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary">
                  <Icon className="h-4.5 w-4.5" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground">{title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{body}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Testimonials */}
        <section>
          <h2 className="mb-3 text-sm font-semibold text-foreground">Kata mereka</h2>
          <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {TESTIMONIALS.map((t) => (
              <figure
                key={t.name}
                className="w-[78%] shrink-0 snap-start rounded-2xl border border-border/50 bg-card p-4"
              >
                <div className="flex items-center gap-0.5 text-amber-400">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                <blockquote className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  “{t.body}”
                </blockquote>
                <figcaption className="mt-2.5 text-[11px] font-semibold text-foreground">{t.name}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section>
          <h2 className="mb-3 text-sm font-semibold text-foreground">Pertanyaan populer</h2>
          <div className="space-y-2">
            {[
              ['Bagaimana cara mulai les?', 'Isi konsultasi singkat, kami carikan tutor sesuai kebutuhan. Sesi pertama bisa dijadwalkan dalam 24 jam.'],
              ['Tutor datang ke rumah?', 'Ya, untuk area Yogyakarta. Di luar itu tersedia les online interaktif dan kelas semi-privat.'],
              ['Apa ada laporan progres?', 'Setiap sesi punya catatan tutor, dan kamu bisa memantau progres dari dashboard.'],
            ].map(([q, a]) => (
              <details key={q} className="group rounded-2xl border border-border/50 bg-card px-4 py-3">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium text-foreground">
                  {q}
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-90" />
                </summary>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="rounded-3xl border border-primary/25 bg-gradient-to-br from-primary/20 to-transparent p-5 text-center">
          <CheckCircle2 className="mx-auto h-8 w-8 text-primary" />
          <h2 className="mt-2 text-base font-semibold text-foreground">Mulai dari satu percakapan</h2>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Ceritakan kebutuhan belajar, kami bantu susun rencananya.
          </p>
          <a
            href="https://wa.me/6282113113063?text=Halo%20Edustory%2C%20saya%20mau%20konsultasi%20belajar"
            className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-xl bg-primary text-sm font-semibold text-primary-foreground active:opacity-90"
          >
            Chat Edustory sekarang
          </a>
        </section>

        <p className="pb-2 text-center text-[10px] text-muted-foreground">
          © {new Date().getFullYear()} Edustory · Yogyakarta
        </p>
      </div>
    </div>
  )
}
