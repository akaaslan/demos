import { useEffect, useState } from 'react'
import {
  Scissors,
  Star,
  Clock,
  MapPin,
  Phone,
  AtSign,
  ChevronRight,
  Sparkles,
  Award,
  Users,
  Heart,
  ArrowLeft,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { money } from '../../lib/format'
import BackToDemos from '../../site/BackToDemos'
import type { SalonService, SalonStaff } from '../../lib/types'
import Booking from './Booking'
import Panel from './Panel'

const BRAND = 'Studio M'
const HOURS = [
  ['Pazartesi – Cuma', '09:00 – 20:00'],
  ['Cumartesi', '09:00 – 19:00'],
  ['Pazar', '10:00 – 17:00'],
]
const REVIEWS = [
  { name: 'Ayşe K.', text: 'Yıllardır gittiğim tek yer. Emre usta harikalar yaratıyor, salon tertemiz.', stars: 5 },
  { name: 'Mehmet T.', text: 'Randevu sistemi çok pratik, beklemeden hallettim. Saç + sakal bir numara.', stars: 5 },
  { name: 'Selin A.', text: 'Cilt bakımından sonra cildim resmen ışıldıyor. Kesinlikle tavsiye ederim.', stars: 5 },
]

export default function SalonDemo() {
  const [view, setView] = useState<'site' | 'panel'>('site')
  const [services, setServices] = useState<SalonService[]>([])
  const [staff, setStaff] = useState<SalonStaff[]>([])

  useEffect(() => {
    supabase.from('salon_services').select('*').order('sort').then(({ data }) => setServices(data ?? []))
    supabase.from('salon_staff').select('*').order('sort').then(({ data }) => setStaff(data ?? []))
  }, [])

  if (view === 'panel') {
    return (
      <div className="min-h-screen bg-slate-50">
        <BackToDemos />
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
            <button
              onClick={() => setView('site')}
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
            >
              <ArrowLeft size={16} /> Siteye dön
            </button>
            <div className="h-5 w-px bg-slate-200" />
            <Scissors size={18} className="text-violet-600" />
            <h1 className="text-[15px] font-semibold text-slate-900">
              {BRAND} · Salon Paneli
            </h1>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6">
          <Panel services={services} staff={staff} />
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      <BackToDemos />

      {/* NAVBAR */}
      <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/90 backdrop-blur">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
          <a href="#top" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white">
              <Scissors size={18} />
            </span>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              {BRAND}
            </span>
          </a>
          <div className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
            <a href="#hizmetler" className="hover:text-slate-900">Hizmetler</a>
            <a href="#ekip" className="hover:text-slate-900">Ekip</a>
            <a href="#yorumlar" className="hover:text-slate-900">Yorumlar</a>
            <a href="#iletisim" className="hover:text-slate-900">İletişim</a>
          </div>
          <a
            href="#randevu"
            className="rounded-full bg-violet-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700"
          >
            Randevu Al
          </a>
        </nav>
      </header>

      {/* HERO */}
      <section id="top" className="relative overflow-hidden bg-slate-950 text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            background:
              'radial-gradient(60% 60% at 70% 20%, rgba(168,85,247,0.45), transparent), radial-gradient(50% 50% at 10% 90%, rgba(236,72,153,0.35), transparent)',
          }}
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-20 md:grid-cols-2 md:py-28">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-violet-200">
              <Sparkles size={13} /> 2009'dan beri hizmetinizde
            </div>
            <h1 className="font-serif text-4xl font-bold leading-[1.1] sm:text-6xl">
              Tarzınızı <span className="text-violet-400">yeniden</span> keşfedin
            </h1>
            <p className="mt-5 max-w-md text-lg text-slate-300">
              Kuaför, berber ve güzellik hizmetlerinde uzman ekibimizle, size
              özel bakımın keyfini çıkarın. Online randevu, sıra beklemek yok.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#randevu"
                className="rounded-full bg-violet-600 px-7 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-violet-700"
              >
                Hemen Randevu Al
              </a>
              <a
                href="#hizmetler"
                className="rounded-full border border-white/20 px-7 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Hizmetleri Gör
              </a>
            </div>
            <div className="mt-8 flex items-center gap-2 text-sm text-slate-400">
              <div className="flex text-amber-400">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={15} fill="currentColor" />
                ))}
              </div>
              4.9/5 · 1.200+ değerlendirme
            </div>
          </div>
          <div className="relative hidden md:block">
            <div className="mx-auto flex aspect-square max-w-sm items-center justify-center rounded-[2rem] bg-gradient-to-br from-violet-500/20 to-fuchsia-500/10 text-[10rem] ring-1 ring-white/10">
              💈
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="border-b border-slate-100 bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-8 md:grid-cols-4">
          {[
            { icon: <Award className="text-violet-600" />, v: '15+', l: 'Yıl tecrübe' },
            { icon: <Users className="text-violet-600" />, v: '1.200+', l: 'Mutlu müşteri' },
            { icon: <Scissors className="text-violet-600" />, v: `${services.length || 8}`, l: 'Farklı hizmet' },
            { icon: <Heart className="text-violet-600" />, v: '%98', l: 'Tekrar tercih' },
          ].map((s) => (
            <div key={s.l} className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50">
                {s.icon}
              </div>
              <div>
                <div className="text-xl font-bold text-slate-900">{s.v}</div>
                <div className="text-xs text-slate-400">{s.l}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* HİZMETLER */}
      <section id="hizmetler" className="mx-auto max-w-6xl px-4 py-16 md:py-24">
        <SectionHead
          kicker="Hizmetlerimiz"
          title="Size özel bakım menüsü"
          desc="Saç, sakal, cilt ve güzellik; her ihtiyacınız için uzman dokunuşu."
        />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <div
              key={s.id}
              className="group flex items-start justify-between rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-violet-300 hover:shadow-md"
            >
              <div>
                <div className="text-xs font-medium uppercase tracking-wide text-violet-500">
                  {s.category}
                </div>
                <div className="mt-1 text-lg font-bold text-slate-900">{s.name}</div>
                <div className="mt-1 flex items-center gap-1 text-sm text-slate-400">
                  <Clock size={13} /> {s.duration_min} dakika
                </div>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold text-violet-600">{money(s.price)}</div>
                <a
                  href="#randevu"
                  className="mt-2 inline-flex items-center gap-0.5 text-xs font-semibold text-slate-400 transition group-hover:text-violet-600"
                >
                  Randevu <ChevronRight size={13} />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* EKİP */}
      <section id="ekip" className="bg-slate-50 py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-4">
          <SectionHead
            kicker="Ekibimiz"
            title="Alanında uzman kadromuz"
            desc="Deneyimli ve tutkulu ekibimizle en iyi sonucu alırsınız."
          />
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {staff.map((p) => (
              <div
                key={p.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm"
              >
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-violet-100 to-fuchsia-100 text-4xl">
                  {p.emoji}
                </div>
                <div className="mt-4 font-bold text-slate-900">{p.name}</div>
                <div className="text-sm text-violet-600">{p.title}</div>
                <div className="mt-2 flex justify-center text-amber-400">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={13} fill="currentColor" />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* YORUMLAR */}
      <section id="yorumlar" className="mx-auto max-w-6xl px-4 py-16 md:py-24">
        <SectionHead
          kicker="Yorumlar"
          title="Müşterilerimiz ne diyor?"
          desc="Sizden gelen geri bildirimler bizim en büyük gururumuz."
        />
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {REVIEWS.map((r) => (
            <div key={r.name} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex text-amber-400">
                {Array.from({ length: r.stars }).map((_, i) => (
                  <Star key={i} size={15} fill="currentColor" />
                ))}
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">"{r.text}"</p>
              <div className="mt-4 text-sm font-semibold text-slate-900">— {r.name}</div>
            </div>
          ))}
        </div>
      </section>

      {/* RANDEVU (embedded booking) */}
      <section id="randevu" className="scroll-mt-20 bg-slate-50 py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-4">
          <SectionHead
            kicker="Online Randevu"
            title="Birkaç adımda randevunuzu oluşturun"
            desc="Hizmet ve uzmanınızı seçin, size uygun saati belirleyin. Onay anında."
          />
          <div className="mt-10">
            <Booking services={services} staff={staff} onDone={() => setView('panel')} />
          </div>
        </div>
      </section>

      {/* İLETİŞİM / SAATLER */}
      <section id="iletisim" className="mx-auto max-w-6xl px-4 py-16 md:py-24">
        <div className="grid gap-8 md:grid-cols-2">
          <div>
            <SectionHead
              align="left"
              kicker="İletişim"
              title="Bize ulaşın"
              desc=""
            />
            <div className="mt-6 space-y-4 text-sm">
              <div className="flex items-center gap-3 text-slate-600">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                  <MapPin size={18} />
                </span>
                Bağdat Cad. No:123, Kadıköy / İstanbul
              </div>
              <div className="flex items-center gap-3 text-slate-600">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                  <Phone size={18} />
                </span>
                0216 123 45 67
              </div>
              <div className="flex items-center gap-3 text-slate-600">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                  <AtSign size={18} />
                </span>
                @studiom.kuafor
              </div>
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="flex items-center gap-2 font-bold text-slate-900">
              <Clock size={18} className="text-violet-600" /> Çalışma Saatleri
            </h3>
            <div className="mt-4 space-y-2">
              {HOURS.map(([d, h]) => (
                <div key={d} className="flex justify-between border-b border-slate-100 py-2 text-sm last:border-0">
                  <span className="text-slate-500">{d}</span>
                  <span className="font-semibold text-slate-900">{h}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-slate-950 text-slate-300">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-10 sm:flex-row">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white">
              <Scissors size={18} />
            </span>
            <span className="text-lg font-bold text-white">{BRAND}</span>
          </div>
          <p className="text-sm text-slate-400">
            © {new Date().getFullYear()} {BRAND} Kuaför & Güzellik · Tüm hakları saklıdır
          </p>
          <button
            onClick={() => setView('panel')}
            className="text-sm font-medium text-slate-400 underline-offset-4 transition hover:text-white hover:underline"
          >
            İşletme Girişi →
          </button>
        </div>
      </footer>
    </div>
  )
}

function SectionHead({
  kicker,
  title,
  desc,
  align = 'center',
}: {
  kicker: string
  title: string
  desc?: string
  align?: 'center' | 'left'
}) {
  return (
    <div className={align === 'center' ? 'mx-auto max-w-2xl text-center' : ''}>
      <div className="text-sm font-bold uppercase tracking-wide text-violet-600">
        {kicker}
      </div>
      <h2 className="mt-2 font-serif text-3xl font-bold text-slate-900 sm:text-4xl">
        {title}
      </h2>
      {desc && <p className="mt-3 text-slate-500">{desc}</p>}
    </div>
  )
}
