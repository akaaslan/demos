import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Check,
  Loader2,
  Stethoscope,
  CheckCircle2,
  XCircle,
  CalendarDays,
  Users,
  Search,
  ArrowLeft,
  HeartPulse,
  MapPin,
  Phone,
  Clock,
  ShieldCheck,
  Ambulance,
  Star,
  ChevronRight,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { timeLabel, dateLabel } from '../../lib/format'
import { useToast } from '../../components/Toast'
import BackToDemos from '../../site/BackToDemos'
import type {
  ClinicDepartment,
  ClinicDoctor,
  ClinicAppointment,
} from '../../lib/types'

const BRAND = 'Vita Sağlık'
const HOURS = [
  ['Pazartesi – Cuma', '08:00 – 18:00'],
  ['Cumartesi', '09:00 – 15:00'],
  ['Acil Servis', '7/24 Açık'],
]

const days = Array.from({ length: 7 }, (_, i) => {
  const d = new Date()
  d.setDate(d.getDate() + i)
  d.setHours(0, 0, 0, 0)
  return d
})
// 09:00 – 17:00, 30-min steps
const allSlots = Array.from({ length: 16 }, (_, i) => {
  const h = 9 + Math.floor(i / 2)
  const m = i % 2 === 0 ? '00' : '30'
  return `${String(h).padStart(2, '0')}:${m}`
})
const dayName = (d: Date) => d.toLocaleDateString('tr-TR', { weekday: 'short' })

const REVIEWS = [
  { name: 'Fatma Y.', text: 'Randevu aldım, hiç beklemeden muayene oldum. Hekimler çok ilgili.', stars: 5 },
  { name: 'Ahmet D.', text: 'Modern cihazlar, güler yüzlü ekip. Tüm ailem buraya geliyor.', stars: 5 },
  { name: 'Zeynep K.', text: 'Online randevu sistemi çok pratik. Sonuçlar da hızlı geldi.', stars: 5 },
]
const FEATURES = [
  { icon: <ShieldCheck className="text-teal-600" />, t: 'Uzman Kadro', d: 'Alanında deneyimli hekimler' },
  { icon: <Ambulance className="text-teal-600" />, t: '7/24 Acil', d: 'Kesintisiz acil servis' },
  { icon: <HeartPulse className="text-teal-600" />, t: 'Modern Cihazlar', d: 'Son teknoloji tıbbi ekipman' },
  { icon: <Clock className="text-teal-600" />, t: 'Hızlı Randevu', d: 'Beklemeden online randevu' },
]

export default function ClinicDemo() {
  const [view, setView] = useState<'site' | 'panel'>('site')
  const [deps, setDeps] = useState<ClinicDepartment[]>([])
  const [doctors, setDoctors] = useState<ClinicDoctor[]>([])

  useEffect(() => {
    supabase.from('clinic_departments').select('*').order('sort').then(({ data }) => setDeps(data ?? []))
    supabase.from('clinic_doctors').select('*').order('sort').then(({ data }) => setDoctors(data ?? []))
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
            <HeartPulse size={18} className="text-teal-600" />
            <h1 className="text-[15px] font-semibold text-slate-900">{BRAND} · Klinik Paneli</h1>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6">
          <Panel deps={deps} doctors={doctors} />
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
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-teal-600 to-cyan-600 text-white">
              <HeartPulse size={18} />
            </span>
            <span className="text-lg font-bold tracking-tight text-slate-900">{BRAND}</span>
          </a>
          <div className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
            <a href="#bolumler" className="hover:text-slate-900">Bölümler</a>
            <a href="#doktorlar" className="hover:text-slate-900">Hekimler</a>
            <a href="#neden" className="hover:text-slate-900">Neden Biz</a>
            <a href="#iletisim" className="hover:text-slate-900">İletişim</a>
          </div>
          <a href="#randevu" className="rounded-full bg-teal-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700">
            Randevu Al
          </a>
        </nav>
      </header>

      {/* HERO */}
      <section id="top" className="relative overflow-hidden bg-gradient-to-br from-teal-600 to-cyan-700 text-white">
        <div className="pointer-events-none absolute inset-0 opacity-20" style={{ background: 'radial-gradient(50% 60% at 80% 10%, white, transparent)' }} />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-20 md:grid-cols-2 md:py-28">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium">
              <ShieldCheck size={13} /> Sağlığınız güvende
            </div>
            <h1 className="font-serif text-4xl font-bold leading-[1.1] sm:text-6xl">
              Sağlığınız için <br />güvenilir eller
            </h1>
            <p className="mt-5 max-w-md text-lg text-teal-50">
              Uzman hekim kadromuz ve modern donanımımızla, tüm sağlık
              ihtiyaçlarınızda yanınızdayız. Online randevu ile beklemeden gelin.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#randevu" className="rounded-full bg-white px-7 py-3 text-sm font-semibold text-teal-700 shadow-lg transition hover:bg-teal-50">
                Randevu Al
              </a>
              <a href="#bolumler" className="rounded-full border border-white/30 px-7 py-3 text-sm font-semibold text-white transition hover:bg-white/10">
                Bölümlerimiz
              </a>
            </div>
          </div>
          <div className="hidden md:block">
            <div className="mx-auto flex aspect-square max-w-sm items-center justify-center rounded-[2rem] bg-white/10 text-[10rem] ring-1 ring-white/20">
              🏥
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="border-b border-slate-100 bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-10 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <div key={f.t} className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50">{f.icon}</div>
              <div>
                <div className="font-bold text-slate-900">{f.t}</div>
                <div className="text-xs text-slate-400">{f.d}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* BÖLÜMLER */}
      <section id="bolumler" className="mx-auto max-w-6xl px-4 py-16 md:py-24">
        <SectionHead kicker="Bölümlerimiz" title="Tüm branşlarda hizmet" desc="İhtiyacınıza uygun bölümü seçin, uzman hekimlerimizden randevu alın." />
        <div className="mt-10 grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
          {deps.map((d) => (
            <a key={d.id} href="#randevu" className="group flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-5 text-center transition hover:border-teal-300 hover:shadow-md">
              <span className="text-3xl">{d.emoji}</span>
              <span className="mt-2 text-sm font-semibold text-slate-900">{d.name}</span>
            </a>
          ))}
        </div>
      </section>

      {/* DOKTORLAR */}
      <section id="doktorlar" className="bg-slate-50 py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-4">
          <SectionHead kicker="Hekimlerimiz" title="Uzman doktor kadromuz" desc="Deneyimli hekimlerimiz sağlığınız için burada." />
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {doctors.map((d) => (
              <div key={d.id} className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-teal-100 to-cyan-100 text-4xl">{d.emoji}</div>
                <div className="mt-4 font-bold text-slate-900">{d.name}</div>
                <div className="text-sm text-teal-600">{d.title}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* NEDEN + YORUMLAR */}
      <section id="neden" className="mx-auto max-w-6xl px-4 py-16 md:py-24">
        <SectionHead kicker="Yorumlar" title="Hastalarımızın güveni" desc="Binlerce memnun hastamızdan bazı yorumlar." />
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {REVIEWS.map((r) => (
            <div key={r.name} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex text-amber-400">
                {Array.from({ length: r.stars }).map((_, i) => (<Star key={i} size={15} fill="currentColor" />))}
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">"{r.text}"</p>
              <div className="mt-4 text-sm font-semibold text-slate-900">— {r.name}</div>
            </div>
          ))}
        </div>
      </section>

      {/* RANDEVU */}
      <section id="randevu" className="scroll-mt-20 bg-slate-50 py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-4">
          <SectionHead kicker="Online Randevu" title="Randevunuzu oluşturun" desc="Bölüm ve hekiminizi seçin, size uygun saati belirleyin." />
          <div className="mt-10">
            <Booking deps={deps} doctors={doctors} onDone={() => setView('panel')} />
          </div>
        </div>
      </section>

      {/* İLETİŞİM */}
      <section id="iletisim" className="mx-auto max-w-6xl px-4 py-16 md:py-24">
        <div className="grid gap-8 md:grid-cols-2">
          <div>
            <SectionHead align="left" kicker="İletişim" title="Bize ulaşın" />
            <div className="mt-6 space-y-4 text-sm">
              <div className="flex items-center gap-3 text-slate-600">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600"><MapPin size={18} /></span>
                Atatürk Bulvarı No:45, Çankaya / Ankara
              </div>
              <div className="flex items-center gap-3 text-slate-600">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600"><Phone size={18} /></span>
                0312 987 65 43
              </div>
              <div className="flex items-center gap-3 text-slate-600">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600"><ChevronRight size={18} /></span>
                info@vitasaglik.com
              </div>
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="flex items-center gap-2 font-bold text-slate-900"><Clock size={18} className="text-teal-600" /> Çalışma Saatleri</h3>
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
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-teal-600 to-cyan-600 text-white"><HeartPulse size={18} /></span>
            <span className="text-lg font-bold text-white">{BRAND}</span>
          </div>
          <p className="text-sm text-slate-400">© {new Date().getFullYear()} {BRAND} Kliniği · Tüm hakları saklıdır</p>
          <button onClick={() => setView('panel')} className="text-sm font-medium text-slate-400 underline-offset-4 transition hover:text-white hover:underline">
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
      <div className="text-sm font-bold uppercase tracking-wide text-teal-600">{kicker}</div>
      <h2 className="mt-2 font-serif text-3xl font-bold text-slate-900 sm:text-4xl">{title}</h2>
      {desc && <p className="mt-3 text-slate-500">{desc}</p>}
    </div>
  )
}

/* ---------------- BOOKING ---------------- */
function Booking({
  deps,
  doctors,
  onDone,
}: {
  deps: ClinicDepartment[]
  doctors: ClinicDoctor[]
  onDone: () => void
}) {
  const toast = useToast()
  const [dep, setDep] = useState<ClinicDepartment | null>(null)
  const [doc, setDoc] = useState<ClinicDoctor | null>(null)
  const [day, setDay] = useState<Date>(days[0])
  const [slot, setSlot] = useState<string | null>(null)
  const [taken, setTaken] = useState<string[]>([])
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [complaint, setComplaint] = useState('')
  const [saving, setSaving] = useState(false)
  const [done, setDone] = useState(false)

  const depDoctors = doctors.filter((d) => d.department_id === dep?.id)

  useEffect(() => {
    if (!doc) return
    setSlot(null)
    const start = new Date(day)
    const end = new Date(day)
    end.setDate(end.getDate() + 1)
    supabase
      .from('clinic_appointments')
      .select('starts_at')
      .eq('doctor_id', doc.id)
      .eq('status', 'confirmed')
      .gte('starts_at', start.toISOString())
      .lt('starts_at', end.toISOString())
      .then(({ data }) =>
        setTaken(
          (data ?? []).map((r) =>
            new Date(r.starts_at).toLocaleTimeString('tr-TR', {
              hour: '2-digit',
              minute: '2-digit',
            })
          )
        )
      )
  }, [doc, day])

  const canBook = dep && doc && slot && name.trim().length > 1

  const book = async () => {
    if (!canBook) return
    setSaving(true)
    const [h, m] = slot!.split(':').map(Number)
    const starts = new Date(day)
    starts.setHours(h, m, 0, 0)
    const { error } = await supabase.from('clinic_appointments').insert({
      department_id: dep!.id,
      doctor_id: doc!.id,
      patient_name: name.trim(),
      patient_phone: phone.trim(),
      complaint: complaint.trim(),
      starts_at: starts.toISOString(),
    })
    setSaving(false)
    if (!error) {
      setDone(true)
      toast({
        kind: 'success',
        title: 'Randevunuz oluşturuldu',
        desc: `${doc!.name} · ${dateLabel(day.toISOString())} ${slot}`,
      })
    }
  }

  if (done) {
    return (
      <div className="mx-auto max-w-md animate-pop rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-teal-100">
          <CheckCircle2 className="text-teal-600" size={30} />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Randevunuz alındı!</h2>
        <p className="mt-2 text-sm text-slate-500">
          {dateLabel(day.toISOString())} · {slot} · {doc?.name}
        </p>
        <div className="mt-4 space-y-1 rounded-xl bg-slate-50 p-4 text-left text-sm">
          <Row k="Bölüm" v={dep?.name ?? ''} />
          <Row k="Hekim" v={doc?.name ?? ''} />
          <Row k="Hasta" v={name} />
          {complaint && <Row k="Şikayet" v={complaint} />}
        </div>
        <div className="mt-5 flex gap-2">
          <button
            onClick={onDone}
            className="flex-1 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700"
          >
            Panelde gör
          </button>
          <button
            onClick={() => {
              setDone(false)
              setDep(null)
              setDoc(null)
              setSlot(null)
              setName('')
              setPhone('')
              setComplaint('')
            }}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Yeni randevu
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        <Section step={1} title="Bölüm seçin">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {deps.map((d) => (
              <button
                key={d.id}
                onClick={() => {
                  setDep(d)
                  setDoc(null)
                }}
                className={`flex flex-col items-center rounded-xl border p-4 transition ${
                  dep?.id === d.id
                    ? 'border-teal-500 bg-teal-50 ring-1 ring-teal-500'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <span className="text-2xl">{d.emoji}</span>
                <span className="mt-1.5 text-sm font-semibold text-slate-900">
                  {d.name}
                </span>
              </button>
            ))}
          </div>
        </Section>

        <Section step={2} title="Hekim seçin" disabled={!dep}>
          <div className="grid gap-3 sm:grid-cols-2">
            {depDoctors.map((d) => (
              <button
                key={d.id}
                onClick={() => setDoc(d)}
                className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${
                  doc?.id === d.id
                    ? 'border-teal-500 bg-teal-50 ring-1 ring-teal-500'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-xl">
                  {d.emoji}
                </span>
                <div>
                  <div className="font-semibold text-slate-900">{d.name}</div>
                  <div className="text-xs text-slate-400">{d.title}</div>
                </div>
              </button>
            ))}
          </div>
        </Section>

        <Section step={3} title="Tarih & saat" disabled={!doc}>
          <div className="mb-4 flex gap-2 overflow-x-auto thin-scroll pb-1">
            {days.map((d) => (
              <button
                key={d.toISOString()}
                onClick={() => setDay(d)}
                className={`flex min-w-14 flex-col items-center rounded-xl border px-3 py-2 transition ${
                  day.getTime() === d.getTime()
                    ? 'border-teal-500 bg-teal-600 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                }`}
              >
                <span className="text-[11px] uppercase opacity-80">
                  {dayName(d)}
                </span>
                <span className="text-lg font-bold leading-none">
                  {d.getDate()}
                </span>
              </button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {allSlots.map((t) => {
              const isTaken = taken.includes(t)
              return (
                <button
                  key={t}
                  disabled={isTaken}
                  onClick={() => setSlot(t)}
                  className={`rounded-lg border py-2 text-sm font-medium transition ${
                    isTaken
                      ? 'cursor-not-allowed border-slate-100 bg-slate-50 text-slate-300 line-through'
                      : slot === t
                        ? 'border-teal-500 bg-teal-600 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-teal-300'
                  }`}
                >
                  {t}
                </button>
              )
            })}
          </div>
        </Section>
      </div>

      <aside className="lg:sticky lg:top-20 h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-900">Randevu özeti</h3>
        <div className="mt-3 space-y-2 text-sm">
          <Row k="Bölüm" v={dep?.name ?? '—'} />
          <Row k="Hekim" v={doc?.name ?? '—'} />
          <Row
            k="Zaman"
            v={slot ? `${dateLabel(day.toISOString())} · ${slot}` : '—'}
          />
        </div>
        <div className="mt-4 space-y-2">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Hasta adı soyadı"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-500"
          />
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Telefon (opsiyonel)"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-500"
          />
          <textarea
            value={complaint}
            onChange={(e) => setComplaint(e.target.value)}
            placeholder="Şikayet / not (opsiyonel)"
            rows={2}
            aria-label="Şikayet"
            className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-500"
          />
        </div>
        <button
          disabled={!canBook || saving}
          onClick={book}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white transition enabled:hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {saving ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <Check size={16} />
          )}
          Randevuyu onayla
        </button>
      </aside>
    </div>
  )
}

/* ---------------- PANEL ---------------- */
const statusStyles: Record<string, string> = {
  confirmed: 'bg-teal-100 text-teal-700',
  done: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-slate-100 text-slate-400 line-through',
}
const statusLabel: Record<string, string> = {
  confirmed: 'Bekliyor',
  done: 'Muayene edildi',
  cancelled: 'İptal',
}

function Panel({
  deps,
  doctors,
}: {
  deps: ClinicDepartment[]
  doctors: ClinicDoctor[]
}) {
  const toast = useToast()
  const [rows, setRows] = useState<ClinicAppointment[]>([])
  const [depId, setDepId] = useState('all')
  const [q, setQ] = useState('')

  const load = useCallback(async () => {
    const { data } = await supabase
      .from('clinic_appointments')
      .select('*, clinic_departments(*), clinic_doctors(*)')
      .order('starts_at', { ascending: true })
    setRows((data as ClinicAppointment[]) ?? [])
  }, [])

  useEffect(() => {
    load()
    const ch = supabase
      .channel('clinic-panel')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'clinic_appointments' },
        () => load()
      )
      .subscribe()
    return () => {
      supabase.removeChannel(ch)
    }
  }, [load])

  const setStatus = async (id: string, status: string) => {
    setRows((r) =>
      r.map((a) => (a.id === id ? { ...a, status: status as never } : a))
    )
    await supabase.from('clinic_appointments').update({ status }).eq('id', id)
    toast({
      kind: status === 'cancelled' ? 'info' : 'success',
      title:
        status === 'cancelled' ? 'Randevu iptal edildi' : 'Muayene tamamlandı',
    })
  }

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const tomorrow = new Date(today.getTime() + 864e5)
  const todays = rows.filter((r) => {
    const d = new Date(r.starts_at)
    return d >= today && d < tomorrow
  })

  const filtered = useMemo(
    () =>
      rows.filter((r) => {
        if (depId !== 'all' && r.department_id !== depId) return false
        if (q && !r.patient_name.toLowerCase().includes(q.toLowerCase()))
          return false
        return true
      }),
    [rows, depId, q]
  )

  const groups = filtered.reduce<Record<string, ClinicAppointment[]>>(
    (acc, r) => {
      const key = new Date(r.starts_at).toLocaleDateString('tr-TR', {
        weekday: 'long',
        day: '2-digit',
        month: 'long',
      })
      ;(acc[key] ??= []).push(r)
      return acc
    },
    {}
  )

  return (
    <div>
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Stat
          icon={<CalendarDays className="text-teal-600" />}
          label="Bugünkü randevu"
          value={String(todays.length)}
        />
        <Stat
          icon={<Stethoscope className="text-cyan-600" />}
          label="Aktif hekim"
          value={String(doctors.length)}
        />
        <Stat
          icon={<Users className="text-indigo-600" />}
          label="Toplam kayıt"
          value={String(rows.length)}
        />
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Hasta ara..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-teal-500"
          />
        </div>
        <select
          value={depId}
          onChange={(e) => setDepId(e.target.value)}
          aria-label="Bölüm filtresi"
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-teal-500"
        >
          <option value="all">Tüm bölümler</option>
          {deps.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center text-sm text-slate-400">
          Randevu yok. "Randevu Al" sekmesinden oluşturun — burada canlı görünür.
        </div>
      )}

      <div className="space-y-6">
        {Object.entries(groups).map(([date, list]) => (
          <div key={date}>
            <h3 className="mb-2 text-sm font-semibold capitalize text-slate-500">
              {date}
            </h3>
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              {list.map((a, i) => (
                <div
                  key={a.id}
                  className={`flex items-center gap-4 px-4 py-3 ${
                    i > 0 ? 'border-t border-slate-100' : ''
                  }`}
                >
                  <div className="w-14 text-center text-base font-bold text-slate-900">
                    {timeLabel(a.starts_at)}
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-lg">
                    {a.clinic_doctors?.emoji ?? '👨‍⚕️'}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-semibold text-slate-900">
                      {a.patient_name}
                    </div>
                    <div className="truncate text-xs text-slate-400">
                      {a.clinic_departments?.name} · {a.clinic_doctors?.name}
                      {a.complaint ? ` · ${a.complaint}` : ''}
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[a.status]}`}
                  >
                    {statusLabel[a.status]}
                  </span>
                  {a.status === 'confirmed' && (
                    <div className="flex gap-1">
                      <button
                        aria-label="Muayene edildi"
                        title="Muayene edildi"
                        onClick={() => setStatus(a.id, 'done')}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-emerald-50 hover:text-emerald-600"
                      >
                        <CheckCircle2 size={18} />
                      </button>
                      <button
                        aria-label="İptal et"
                        title="İptal"
                        onClick={() => setStatus(a.id, 'cancelled')}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                      >
                        <XCircle size={18} />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ---------------- shared bits ---------------- */
function Section({
  step,
  title,
  disabled,
  children,
}: {
  step: number
  title: string
  disabled?: boolean
  children: React.ReactNode
}) {
  return (
    <section
      className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition ${
        disabled ? 'pointer-events-none opacity-40' : ''
      }`}
    >
      <div className="mb-4 flex items-center gap-2">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-teal-600 text-xs font-bold text-white">
          {step}
        </span>
        <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
      </div>
      {children}
    </section>
  )
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-slate-400">{k}</span>
      <span className="text-right font-medium text-slate-700">{v}</span>
    </div>
  )
}

function Stat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-50">
        {icon}
      </div>
      <div>
        <div className="text-xs text-slate-400">{label}</div>
        <div className="text-xl font-bold text-slate-900">{value}</div>
      </div>
    </div>
  )
}
