'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, LayoutGrid, CalendarClock, MessageCircle, User } from 'lucide-react'

type NavItem = {
  href: string
  label: string
  icon: typeof Home
  external?: boolean
}

const ITEMS: NavItem[] = [
  { href: '/', label: 'Beranda', icon: Home },
  { href: '/layanan', label: 'Program', icon: LayoutGrid },
  { href: '/dashboard/student/schedule', label: 'Jadwal', icon: CalendarClock },
  {
    href: 'https://wa.me/6282113113063?text=Halo%20Edustory%2C%20saya%20mau%20konsultasi%20belajar',
    label: 'Chat',
    icon: MessageCircle,
    external: true,
  },
  { href: '/dashboard', label: 'Akun', icon: User },
]

export default function BottomNav() {
  const pathname = usePathname()

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border/60 bg-background/92 backdrop-blur-xl md:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      aria-label="Navigasi utama"
    >
      <div className="mx-auto flex h-[60px] max-w-lg items-stretch justify-between px-2">
        {ITEMS.map(({ href, label, icon: Icon, external }) => {
          const active =
            !external &&
            (href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`))
          const cls = `flex flex-1 flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-medium transition-colors ${
            active ? 'text-primary' : 'text-muted-foreground'
          }`
          const inner = (
            <>
              <Icon className={`h-5 w-5 ${active ? 'stroke-[2.4]' : ''}`} />
              <span>{label}</span>
            </>
          )
          return external ? (
            <a key={label} href={href} target="_blank" rel="noreferrer" className={cls}>
              {inner}
            </a>
          ) : (
            <Link key={label} href={href} className={cls} aria-current={active ? 'page' : undefined}>
              {inner}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
