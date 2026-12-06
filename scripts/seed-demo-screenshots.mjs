// Seed demo accounts + realistic data for Play Store screenshots.
// Idempotent-ish: re-running reuses existing auth users and resets related rows.
import fs from 'node:fs'

const env = {}
for (const line of fs.readFileSync(new URL('../.env.local', import.meta.url), 'utf8').split('\n')) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/)
  if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, '')
}
const SB = env.NEXT_PUBLIC_SUPABASE_URL
const KEY = env.SUPABASE_SERVICE_ROLE_KEY
const H = { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' }

const api = async (path, opts = {}) => {
  const { headers, ...init } = opts
  const res = await fetch(`${SB}${path}`, { ...init, headers: { ...H, ...(headers || {}) } })
  const text = await res.text()
  let body = text
  try { body = JSON.parse(text) } catch {}
  if (!res.ok) throw new Error(`${opts.method || 'GET'} ${path} -> ${res.status} ${text.slice(0, 400)}`)
  return body
}
const rest = (table, q = '') => `/rest/v1/${table}${q}`

const STUDENT = { email: 'demo.siswa@edustory.id', password: 'EduStoryDemo2026', name: 'Nadia Putri Ramadhani' }
const TUTOR = { email: 'demo.tutor@edustory.id', password: 'EduStoryDemo2026', name: 'Bagas Prakoso' }

const EXTRA_TUTORS = [
  { email: 'rani.kusuma@edustory.id', name: 'Rani Kusuma', qual: 'S1 Kimia, Universitas Gadjah Mada', years: 3, rate: 85000, rating: 4.80, reviews: 19, sd: ['Matematika', 'IPA'], smp: ['Matematika', 'IPA'], sma: ['Matematika', 'Kimia'], grades: ['SMP Kelas 7', 'SMP Kelas 8', 'SMA Kelas 10', 'SMA Kelas 11'], bio: 'Membantu siswa memahami konsep kimia lewat analogi sehari-hari dan latihan bertahap.' },
  { email: 'dimas.aryo@edustory.id', name: 'Dimas Aryo Nugroho', qual: 'S1 Fisika, Universitas Gadjah Mada', years: 5, rate: 100000, rating: 4.95, reviews: 41, sd: [], smp: ['IPA'], sma: ['Fisika', 'Matematika'], grades: ['SMA Kelas 10', 'SMA Kelas 11', 'SMA Kelas 12'], bio: 'Fokus persiapan UTBK fisika. Setiap sesi ditutup dengan pembahasan soal tipe ujian.' },
  { email: 'sinta.maharani@edustory.id', name: 'Sinta Maharani', qual: 'S2 Linguistik Terapan, Universitas Negeri Yogyakarta', years: 6, rate: 110000, rating: 4.90, reviews: 33, sd: ['Bahasa Inggris'], smp: ['Bahasa Inggris'], sma: ['Bahasa Inggris'], grades: ['SD Kelas 5', 'SD Kelas 6', 'SMP Kelas 7', 'SMA Kelas 10'], bio: 'Melatih speaking dan writing dengan pendekatan percakapan terarah, bukan hafalan.' },
  { email: 'yoga.pratama@edustory.id', name: 'Yoga Pratama', qual: 'S1 Matematika, Universitas Gadjah Mada', years: 2, rate: 75000, rating: 4.70, reviews: 12, sd: ['Matematika'], smp: ['Matematika'], sma: ['Matematika'], grades: ['SD Kelas 4', 'SMP Kelas 7', 'SMP Kelas 8', 'SMA Kelas 10'], bio: 'Spesialis siswa yang butuh penguatan dasar berhitung dan aljabar.' },
]

const avatar = (name, bg) => `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=${bg}&color=ffffff&size=256&bold=true`

async function ensureUser({ email, password, name, role }) {
  const list = await api(`/auth/v1/admin/users?page=1&per_page=200`)
  const found = (list.users || []).find(u => u.email?.toLowerCase() === email.toLowerCase())
  let user = found
  if (!user) {
    user = await api('/auth/v1/admin/users', { method: 'POST', body: JSON.stringify({ email, password, email_confirm: true, user_metadata: { name, role } }) })
    console.log('created user', email, user.id)
  } else {
    await api(`/auth/v1/admin/users/${user.id}`, { method: 'PUT', body: JSON.stringify({ password, email_confirm: true, user_metadata: { name, role } }) })
    console.log('reused user', email, user.id)
  }
  await api(rest('user_profiles', '?on_conflict=id'), {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify([{ id: user.id, email, name, role, avatar_url: null }]),
  })
  return user
}

const iso = d => d.toISOString()
const day = (offset) => { const d = new Date(); d.setDate(d.getDate() + offset); d.setHours(16, 0, 0, 0); return d }
const ymd = d => d.toISOString().slice(0, 10)

async function main() {
  // 1. users
  const sUser = await ensureUser({ ...STUDENT, role: 'siswa' })
  const tUser = await ensureUser({ ...TUTOR, role: 'tutor' })
  const extra = []
  let i = 0
  for (const t of EXTRA_TUTORS) {
    const u = await ensureUser({ email: t.email, password: 'EduStoryDemo2026', name: t.name, role: 'tutor' })
    extra.push({ ...t, user: u, bg: ['0f766e', '1d4ed8', '7c3aed', 'b45309'][i++ % 4] })
  }

  // 2. students row
  await api(rest('students', `?user_id=eq.${sUser.id}`), { method: 'DELETE' })
  const [student] = await api(rest('students'), {
    method: 'POST', headers: { Prefer: 'return=representation' },
    body: JSON.stringify([{
      user_id: sUser.id, name: STUDENT.name, grade_level: 'SMA Kelas 11',
      subjects: ['Matematika', 'Fisika', 'Bahasa Inggris'],
      learning_goals: 'Menaikkan nilai Matematika dan Fisika ke 85, siap UTBK tahun depan',
      preferred_schedule: 'Senin–Kamis, 16.00–19.00', budget_per_month: 1200000, sessions_per_month: 8,
      city: 'Yogyakarta', status: 'active', onboarding_complete: true,
      parent_name: 'Ibu Ratna Wulandari', parent_phone: '081234567890', parent_relation: 'ibu',
      school_name: 'SMA Negeri 3 Yogyakarta', school_type: 'SMA', school_city: 'Yogyakarta',
      address: 'Jl. Kaliurang KM 5, Sleman, Yogyakarta', gender: 'perempuan',
      phone: '081234567891', avatar_url: avatar(STUDENT.name, '1d4ed8'),
      is_online: true, credit_score: 100,
    }]),
  })

  // 3. tutors rows (demo tutor + extras)
  const tutorRows = []
  const mkTutor = async ({ user, name, qual, years, rate, rating, reviews, sd = [], smp = [], sma = [], grades = [], bio, bg }) => {
    await api(rest('tutors', `?user_id=eq.${user.id}`), { method: 'DELETE' })
    const [row] = await api(rest('tutors'), {
      method: 'POST', headers: { Prefer: 'return=representation' },
      body: JSON.stringify([{
        user_id: user.id, full_name: name, qualifications: qual, experience_years: years,
        hourly_rate: rate, rating, total_reviews: reviews, verified: true, approval_status: 'approved',
        target_grade_level: grades[0] || 'SMA Kelas 11', verified_grade_levels: grades,
        specializations_sd: sd, specializations_smp: smp, specializations_sma: sma,
        bio, avatar_url: avatar(name, bg), latitude: -7.797, longitude: 110.370,
        phone: '081200000000', credit_score: 100,
      }]),
    })
    return row
  }

  const tMain = await mkTutor({
    user: tUser, name: TUTOR.name, qual: 'S1 Teknik Elektro, Universitas Gadjah Mada',
    years: 4, rate: 90000, rating: 4.90, reviews: 27,
    smp: ['Matematika', 'IPA'], sma: ['Matematika', 'Fisika'],
    grades: ['SMP Kelas 8', 'SMP Kelas 9', 'SMA Kelas 10', 'SMA Kelas 11', 'SMA Kelas 12'],
    bio: 'Mengajar Matematika dan Fisika dengan pendekatan soal-dulu: siswa mencoba, lalu kita bedah bersama sampai paham asal-usul rumusnya.',
    bg: '0f766e',
  })
  tutorRows.push({ row: tMain, meta: { name: TUTOR.name } })

  for (const t of extra) {
    const row = await mkTutor({ user: t.user, name: t.name, qual: t.qual, years: t.years, rate: t.rate, rating: t.rating, reviews: t.reviews, sd: t.sd, smp: t.smp, sma: t.sma, grades: t.grades, bio: t.bio, bg: t.bg })
    tutorRows.push({ row, meta: t })
  }

  const t2 = tutorRows[1].row, t3 = tutorRows[2].row, t4 = tutorRows[3].row

  // 4. matches
  const mkMatch = async ({ tutor, status, subjects, upcoming = true, completedSessions = 0 }) => {
    const body = {
      student_id: student.id, tutor_id: tutor.id, status,
      lesson_frequency: '2x per pekan', start_date: ymd(day(-42)),
      initiated_by: 'student', student_full_name: STUDENT.name, student_grade: 'SMA Kelas 11',
      student_budget_per_month: 1200000, student_sessions_per_month: 8,
      student_schedule: 'Senin–Kamis, 16.00–19.00', student_address: 'Jl. Kaliurang KM 5, Sleman, Yogyakarta',
      student_avatar: avatar(STUDENT.name, '1d4ed8'), student_phone: '081234567891',
      student_latitude: -7.78, student_longitude: 110.37, student_is_online: true,
      matched_subjects: subjects,
      tutor_experience_years: tutor.experience_years, tutor_hourly_rate: tutor.hourly_rate,
      tutor_rating: tutor.rating, tutor_total_reviews: tutor.total_reviews,
      tutor_verified_grade_levels: tutor.verified_grade_levels, tutor_full_name: tutor.full_name,
      tutor_bio: tutor.bio, tutor_avatar_url: tutor.avatar_url,
      schedules_summary: [{ day: 'Senin', time: '16.00 - 17.30', subject: subjects[0] }, { day: 'Kamis', time: '16.00 - 17.30', subject: subjects[subjects.length - 1] }],
      accepted_at: status === 'active' || status === 'completed' ? iso(day(-42)) : null,
      contract_end_date: status === 'completed' ? iso(day(-3)) : iso(day(60)),
      schedule_submitted_at: iso(day(-42)),
      ended_at: status === 'completed' ? iso(day(-3)) : null,
      completion_type: status === 'completed' ? 'natural' : null,
      tutor_confirmed_at: status === 'pending' ? null : iso(day(-42)),
      pending_deadline: status === 'pending' ? iso(day(3)) : null,
    }
    const [row] = await api(rest('matches'), { method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify([body]) })
    return row
  }

  const m1 = await mkMatch({ tutor: tMain, status: 'active', subjects: ['Matematika', 'Fisika'] })
  const m2 = await mkMatch({ tutor: t2, status: 'active', subjects: ['Kimia'] })
  const m3 = await mkMatch({ tutor: t3, status: 'completed', subjects: ['Fisika'] })
  const m4 = await mkMatch({ tutor: t4, status: 'pending', subjects: ['Bahasa Inggris'] })
  // incoming request for tutor demo account (from another student)
  const otherStudent = await api(rest('students', '?select=id,name,user_id&user_id=eq.' + '30966e9f-c6fe-463a-bf7a-08c776e3ca4a'))
  if (otherStudent[0]) {
    await api(rest('matches'), {
      method: 'POST', body: JSON.stringify([{
        student_id: otherStudent[0].id, tutor_id: tMain.id, status: 'pending', initiated_by: 'student',
        student_full_name: otherStudent[0].name, student_grade: 'SMA Kelas 12',
        student_budget_per_month: 900000, student_sessions_per_month: 6,
        student_schedule: 'Selasa & Jumat, 15.00–17.00', matched_subjects: ['Matematika'],
        student_avatar: avatar(otherStudent[0].name, '7c3aed'),
        tutor_experience_years: tMain.experience_years, tutor_hourly_rate: tMain.hourly_rate,
        tutor_rating: tMain.rating, tutor_total_reviews: tMain.total_reviews,
        tutor_full_name: tMain.full_name, tutor_bio: tMain.bio, tutor_avatar_url: tMain.avatar_url,
        pending_deadline: iso(day(4)), schedule_submitted_at: iso(day(-1)),
      }]),
    })
  }

  // 5. match_schedules
  for (const [m, tutor] of [[m1, tMain], [m2, t2], [m3, t3]]) {
    await api(rest('match_schedules', `?match_id=eq.${m.id}`), { method: 'DELETE' })
    await api(rest('match_schedules'), {
      method: 'POST', body: JSON.stringify([{
        match_id: m.id, student_id: student.id, tutor_id: tutor.id, status: 'active',
        schedules_summary_fix: m.schedules_summary,
        gmeet_link: 'https://meet.google.com/edu-story-demo',
      }]),
    })
  }

  // 6. sessions
  await api(rest('sessions', `?student_id=eq.${student.id}`), { method: 'DELETE' })
  const rows = []
  const plan = [[m1, tMain, 6, 'Matematika'], [m2, t2, 4, 'Kimia'], [m3, t3, 4, 'Fisika']]
  let n = 0
  for (const [m, tutor, count, subject] of plan) {
    for (let k = count; k >= 1; k--) {
      const at = day(-(k * 7) + (n % 2))
      rows.push({
        tutor_id: tutor.id, student_id: student.id, match_id: m.id,
        scheduled_at: iso(at), duration_minutes: 90, status: 'completed',
        notes: `Membahas ${subject}: latihan soal dan pembahasan kesalahan. PR: ${k % 2 ? '10 soal halaman 84' : 'ringkasan rumus bab 5'}.`,
        completed_at: iso(at), started_at: iso(at), tutor_ready_at: iso(at), student_ready_at: iso(at),
      })
      n++
    }
  }
  await api(rest('sessions'), { method: 'POST', body: JSON.stringify(rows) })
  // upcoming
  const upcoming = [
    { tutor_id: tMain.id, student_id: student.id, match_id: m1.id, scheduled_at: iso(day(1)), duration_minutes: 90, status: 'scheduled' },
    { tutor_id: t2.id, student_id: student.id, match_id: m2.id, scheduled_at: iso(day(3)), duration_minutes: 90, status: 'scheduled' },
  ]
  await api(rest('sessions'), { method: 'POST', body: JSON.stringify(upcoming) })

  // 7. reviews for demo tutor
  await api(rest('reviews', `?match_id=eq.${m1.id}`), { method: 'DELETE' })
  const reviews = [
    { rating: 5, comment: 'Penjelasan rumus turunan jadi masuk akal, bukan cuma dihafal. Nilai ulangan naik dari 68 ke 86.' },
    { rating: 5, comment: 'Selalu datang tepat waktu dan sabar mengulang bagian yang belum paham.' },
    { rating: 4, comment: 'Latihan soalnya menantang, tapi penjelasan setelahnya jelas.' },
  ]
  try {
    await api(rest('reviews'), {
      method: 'POST', body: JSON.stringify(reviews.map(r => ({
        student_id: student.id, match_id: m1.id, ...r, created_at: iso(day(-10)),
      }))),
    })
  } catch (e) { console.log('reviews skipped:', e.message.slice(0, 200)) }

  console.log(JSON.stringify({
    student: { id: student.id, user: sUser.id, email: STUDENT.email, password: STUDENT.password },
    tutor: { id: tMain.id, user: tUser.id, email: TUTOR.email, password: TUTOR.password },
    tutors: tutorRows.length, matches: [m1.id, m2.id, m3.id, m4.id], sessions: rows.length,
  }, null, 2))
}

main().catch(e => { console.error('FAILED:', e.message); process.exit(1) })
