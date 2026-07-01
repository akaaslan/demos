import { Link } from 'react-router-dom'
import { ArrowRight, Sparkles, Check } from 'lucide-react'

type Demo = {
  to: string
  emoji: string
  title: string
  tag: string
  desc: string
  features: string[]
  accent: string
  ring: string
}

type Group = { label: string; demos: Demo[] }

const groups: Group[] = [
  {
    label: 'Randevu Sistemleri',
    demos: [
      {
        to: '/salon',
        emoji: '💈',
        title: 'Berber & Güzellik Salonu',
        tag: 'Randevu Sistemi',
        desc: 'Müşteri online randevu alır, salon panelden tüm randevuları canlı takip eder.',
        features: ['Hizmet & personel seçimi', 'Saat bazlı takvim', 'Salon yönetim paneli'],
        accent: 'from-violet-500 to-fuchsia-500',
        ring: 'group-hover:ring-violet-300',
      },
      {
        to: '/klinik',
        emoji: '🏥',
        title: 'Sağlık Kliniği',
        tag: 'Klinik / Muayenehane',
        desc: 'Bölüm ve hekim seçerek randevu; klinik panelinde hasta takibi ve durum yönetimi.',
        features: ['Bölüm → hekim akışı', 'Şikayet notu', 'Hasta takip paneli'],
        accent: 'from-teal-500 to-cyan-500',
        ring: 'group-hover:ring-teal-300',
      },
    ],
  },
  {
    label: 'Satış & Vitrin',
    demos: [
      {
        to: '/shop',
        emoji: '🛍️',
        title: 'E-Ticaret Sitesi',
        tag: 'Online Mağaza',
        desc: 'Ürün vitrini, favoriler, sepet, kupon ve sipariş akışı. Modern alışveriş deneyimi.',
        features: ['Katalog, filtre & sıralama', 'Sepet, favori & kupon', 'Sipariş oluşturma'],
        accent: 'from-emerald-500 to-teal-500',
        ring: 'group-hover:ring-emerald-300',
      },
      {
        to: '/emlak',
        emoji: '🏘️',
        title: 'Emlak & Araç Portalı',
        tag: 'İlan Sitesi',
        desc: 'Satılık/kiralık ilan vitrini, detaylı filtreler, favoriler ve danışmana talep formu.',
        features: ['Gelişmiş filtreler', 'İlan detay & galeri', 'İletişim / talep formu'],
        accent: 'from-sky-500 to-indigo-500',
        ring: 'group-hover:ring-sky-300',
      },
    ],
  },
  {
    label: 'Restoran & Kafe',
    demos: [
      {
        to: '/menu',
        emoji: '🍽️',
        title: 'QR Menü & Masa Sipariş',
        tag: 'Restoran / Kafe',
        desc: 'Masadaki QR ile sipariş, mutfak ekranında canlı takip, garson çağır & hesap iste.',
        features: ['Dijital QR menü', 'Canlı mutfak ekranı', 'Garson çağır & adisyon'],
        accent: 'from-orange-500 to-rose-500',
        ring: 'group-hover:ring-orange-300',
      },
    ],
  },
  {
    label: 'Yönetim',
    demos: [
      {
        to: '/panel',
        emoji: '📊',
        title: 'İşletme Yönetim Paneli',
        tag: 'Analitik Dashboard',
        desc: 'Tüm kanallardan gerçek zamanlı ciro, sipariş ve randevu verileri tek ekranda.',
        features: ['Canlı KPI & grafikler', 'Kanal bazlı ciro', 'Anlık hareket akışı'],
        accent: 'from-slate-700 to-slate-900',
        ring: 'group-hover:ring-slate-300',
      },
    ],
  },
]

const total = groups.reduce((s, g) => s + g.demos.length, 0)

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.4]"
          style={{
            backgroundImage: 'radial-gradient(#e2e8f0 1px, transparent 1px)',
            backgroundSize: '22px 22px',
          }}
        />
        <div className="relative mx-auto max-w-6xl px-4 pt-20 pb-10 text-center">
          <div className="mx-auto mb-5 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-1.5 text-sm font-medium text-slate-600 shadow-sm">
            <Sparkles size={15} className="text-violet-500" />
            İşletmeler için {total} hazır dijital çözüm
          </div>
          <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            İşletmenizi dijitale taşıyan{' '}
            <span className="bg-gradient-to-r from-violet-600 via-fuchsia-600 to-orange-500 bg-clip-text text-transparent">
              canlı demolar
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-slate-500">
            Tüm demolar tamamen çalışır durumda. İncelemek istediğiniz çözümü
            seçin, gerçek sistemi deneyimleyin.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 pb-16">
        {groups.map((g) => (
          <section key={g.label} className="mb-10">
            <div className="mb-4 flex items-center gap-3">
              <h2 className="text-sm font-bold uppercase tracking-wide text-slate-400">
                {g.label}
              </h2>
              <div className="h-px flex-1 bg-slate-200" />
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {g.demos.map((d) => (
                <Link
                  key={d.to}
                  to={d.to}
                  className={`group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm ring-2 ring-transparent transition hover:-translate-y-1 hover:shadow-xl ${d.ring}`}
                >
                  <div
                    className={`mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${d.accent} text-3xl shadow-lg`}
                  >
                    {d.emoji}
                  </div>
                  <span className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
                    {d.tag}
                  </span>
                  <h3 className="text-xl font-bold text-slate-900">{d.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-500">
                    {d.desc}
                  </p>
                  <ul className="mt-4 space-y-2">
                    {d.features.map((f) => (
                      <li
                        key={f}
                        className="flex items-center gap-2 text-sm text-slate-600"
                      >
                        <span className="flex h-4 w-4 items-center justify-center rounded-full bg-slate-100">
                          <Check size={11} className="text-slate-500" />
                        </span>
                        {f}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6 flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                    Demoyu aç
                    <ArrowRight
                      size={16}
                      className="transition group-hover:translate-x-1"
                    />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-sm text-slate-400 sm:flex-row">
          <span>Vite · React · Supabase ile geliştirildi</span>
          <span>Tüm demolar canlı & etkileşimlidir</span>
        </div>
      </footer>
    </div>
  )
}
