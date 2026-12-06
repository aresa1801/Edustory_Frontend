import type { Metadata } from 'next'
import { ServicePage } from '@/components/marketing/service-page'

export const metadata: Metadata = {
  alternates: { canonical: '/les-online' },
  title: 'Les Online — EduStory',
  description:
    'Les privat daring EduStory lewat video call dengan tutor terkurasi, catatan sesi, dan laporan progres tiap pekan.',
}

export default function LesOnlinePage() {
  return (
    <ServicePage
      eyebrow="Layanan"
      title="Les online dengan kualitas tatap muka."
      intro="Sesi daring berjalan lewat video call bersama tutor yang sama setiap pekan. Setelah sesi, tutor mengirim catatan belajar dan orang tua bisa memantau progres dari dashboard."
      highlights={[
        { value: '90 menit', label: 'durasi sesi standar' },
        { value: '1 tutor', label: 'tetap tiap pekan' },
        { value: '1:1', label: 'satu siswa, satu tutor' },
      ]}
      sections={[
        {
          heading: 'Bagaimana sesi daring berjalan',
          body: 'Sesi berlangsung lewat video call. Tutor menjelaskan konsep, membahas materi yang dibagikan sebelum sesi, lalu mengerjakan soal bersama siswa secara langsung sehingga tutor melihat di titik mana pemahaman mulai goyah.',
          points: ['Video call dua arah', 'Berbagi layar materi', 'Latihan soal bersama', 'Catatan sesi dikirim setelah kelas'],
        },
        {
          heading: 'Yang menjaga kualitasnya tetap tinggi',
          body: 'Kami membatasi jumlah sesi daring per tutor per hari agar tidak kelelahan, dan mewajibkan kamera aktif minimal pada 10 menit pertama untuk menjaga keterlibatan siswa.',
          points: ['Kamera aktif di awal sesi', 'Batas sesi harian tutor', 'Evaluasi acak oleh tim akademik'],
        },
        {
          heading: 'Kebutuhan teknis',
          body: 'Cukup laptop atau tablet dengan koneksi stabil 5 Mbps. Tidak perlu perangkat khusus. Bila koneksi siswa terputus, sesi dilanjutkan dan sisa waktu tidak hangus.',
          points: ['Laptop/tablet + koneksi 5 Mbps', 'Headset disarankan', 'Tanpa instalasi aplikasi tambahan'],
        },
      ]}
      audience={['Keluarga di luar Yogyakarta', 'Siswa dengan jadwal padat', 'Keluarga yang memindahkan anak antar kota']}
      faq={[
        {
          q: 'Apakah orang tua bisa memantau sesi daring?',
          a: 'Bisa. Catatan sesi, jadwal, dan laporan progres tersedia di dashboard siswa dan dapat dilihat kapan saja.',
        },
        {
          q: 'Bagaimana bila internet siswa bermasalah?',
          a: 'Sesi dapat dilanjutkan setelah koneksi pulih, atau dijadwalkan ulang tanpa biaya tambahan bila gangguan berlangsung lebih dari 15 menit.',
        },
        {
          q: 'Apakah les online lebih murah?',
          a: 'Umumnya ya, karena tidak ada biaya perjalanan tutor. Selisihnya kami sampaikan saat konsultasi.',
        },
      ]}
    />
  )
}
