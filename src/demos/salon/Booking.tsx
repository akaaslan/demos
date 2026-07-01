import { useEffect, useMemo, useState } from 'react'
import { Check, Clock, Loader2, PartyPopper } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { money, dateLabel } from '../../lib/format'
import { useToast } from '../../components/Toast'
import type { SalonService, SalonStaff } from '../../lib/types'

type Props = {
  services: SalonService[]
  staff: SalonStaff[]
  onDone: () => void
}

// next 7 days
const days = Array.from({ length: 7 }, (_, i) => {
  const d = new Date()
  d.setDate(d.getDate() + i)
  d.setHours(0, 0, 0, 0)
  return d
})

// 10:00 – 19:00 in 30-min steps
const allSlots = Array.from({ length: 18 }, (_, i) => {
  const h = 10 + Math.floor(i / 2)
  const m = i % 2 === 0 ? '00' : '30'
  return `${String(h).padStart(2, '0')}:${m}`
})

const dayName = (d: Date) =>
  d.toLocaleDateString('tr-TR', { weekday: 'short' })

export default function Booking({ services, staff, onDone }: Props) {
  const toast = useToast()
  const [service, setService] = useState<SalonService | null>(null)
  const [person, setPerson] = useState<SalonStaff | null>(null)
  const [day, setDay] = useState<Date>(days[0])
  const [slot, setSlot] = useState<string | null>(null)
  const [taken, setTaken] = useState<string[]>([])
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [saving, setSaving] = useState(false)
  const [done, setDone] = useState(false)
  const [svcCat, setSvcCat] = useState('Tümü')

  const svcCats = useMemo(
    () => ['Tümü', ...Array.from(new Set(services.map((s) => s.category)))],
    [services]
  )
  const shownServices =
    svcCat === 'Tümü'
      ? services
      : services.filter((s) => s.category === svcCat)

  // load taken slots for the chosen staff + day
  useEffect(() => {
    if (!person) return
    setSlot(null)
    const start = new Date(day)
    const end = new Date(day)
    end.setDate(end.getDate() + 1)
    supabase
      .from('salon_appointments')
      .select('starts_at')
      .eq('staff_id', person.id)
      .eq('status', 'confirmed')
      .gte('starts_at', start.toISOString())
      .lt('starts_at', end.toISOString())
      .then(({ data }) => {
        setTaken(
          (data ?? []).map((r) =>
            new Date(r.starts_at).toLocaleTimeString('tr-TR', {
              hour: '2-digit',
              minute: '2-digit',
            })
          )
        )
      })
  }, [person, day])

  const canBook = service && person && slot && name.trim().length > 1

  const book = async () => {
    if (!canBook) return
    setSaving(true)
    const [h, m] = slot!.split(':').map(Number)
    const starts = new Date(day)
    starts.setHours(h, m, 0, 0)
    const { error } = await supabase.from('salon_appointments').insert({
      service_id: service!.id,
      staff_id: person!.id,
      customer_name: name.trim(),
      customer_phone: phone.trim(),
      starts_at: starts.toISOString(),
    })
    setSaving(false)
    if (!error) {
      setDone(true)
      toast({
        kind: 'success',
        title: 'Randevu oluşturuldu',
        desc: `${person!.name} · ${dateLabel(day.toISOString())} ${slot}`,
      })
    } else {
      toast({ kind: 'error', title: 'Randevu alınamadı', desc: 'Tekrar deneyin.' })
    }
  }

  if (done) {
    return (
      <div className="mx-auto max-w-md animate-pop rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
          <PartyPopper className="text-emerald-600" size={30} />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Randevunuz alındı!</h2>
        <p className="mt-2 text-sm text-slate-500">
          {dateLabel(day.toISOString())} · {slot} · {person?.name}
        </p>
        <div className="mt-4 rounded-xl bg-slate-50 p-4 text-left text-sm">
          <Row k="Hizmet" v={service?.name ?? ''} />
          <Row k="Uzman" v={person?.name ?? ''} />
          <Row k="Ücret" v={money(service?.price ?? 0)} />
          <Row k="Ad" v={name} />
        </div>
        <div className="mt-5 flex gap-2">
          <button
            onClick={onDone}
            className="flex-1 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700"
          >
            Salon panelinde gör
          </button>
          <button
            onClick={() => {
              setDone(false)
              setService(null)
              setPerson(null)
              setSlot(null)
              setName('')
              setPhone('')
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
        {/* 1. service */}
        <Section step={1} title="Hizmet seçin">
          <div className="mb-3 flex gap-2 overflow-x-auto thin-scroll pb-1">
            {svcCats.map((c) => (
              <button
                key={c}
                onClick={() => setSvcCat(c)}
                className={`whitespace-nowrap rounded-full px-3 py-1 text-sm font-medium transition ${
                  svcCat === c
                    ? 'bg-violet-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {shownServices.map((s) => (
              <button
                key={s.id}
                onClick={() => setService(s)}
                className={`flex items-center justify-between rounded-xl border p-4 text-left transition ${
                  service?.id === s.id
                    ? 'border-violet-500 bg-violet-50 ring-1 ring-violet-500'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div>
                  <div className="font-semibold text-slate-900">{s.name}</div>
                  <div className="mt-0.5 flex items-center gap-1 text-xs text-slate-400">
                    <Clock size={12} /> {s.duration_min} dk · {s.category}
                  </div>
                </div>
                <span className="font-semibold text-violet-600">
                  {money(s.price)}
                </span>
              </button>
            ))}
          </div>
        </Section>

        {/* 2. staff */}
        <Section step={2} title="Uzman seçin" disabled={!service}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {staff.map((p) => (
              <button
                key={p.id}
                onClick={() => setPerson(p)}
                className={`flex flex-col items-center rounded-xl border p-4 transition ${
                  person?.id === p.id
                    ? 'border-violet-500 bg-violet-50 ring-1 ring-violet-500'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <span className="text-3xl">{p.emoji}</span>
                <span className="mt-2 text-sm font-semibold text-slate-900">
                  {p.name}
                </span>
                <span className="text-[11px] text-slate-400">{p.title}</span>
              </button>
            ))}
          </div>
        </Section>

        {/* 3. date & time */}
        <Section step={3} title="Tarih & saat" disabled={!person}>
          <div className="mb-4 flex gap-2 overflow-x-auto thin-scroll pb-1">
            {days.map((d) => (
              <button
                key={d.toISOString()}
                onClick={() => setDay(d)}
                className={`flex min-w-14 flex-col items-center rounded-xl border px-3 py-2 transition ${
                  day.getTime() === d.getTime()
                    ? 'border-violet-500 bg-violet-600 text-white'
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
                        ? 'border-violet-500 bg-violet-600 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-violet-300'
                  }`}
                >
                  {t}
                </button>
              )
            })}
          </div>
        </Section>
      </div>

      {/* summary / details */}
      <aside className="lg:sticky lg:top-20 h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-900">Randevu özeti</h3>
        <div className="mt-3 space-y-2 text-sm">
          <Row k="Hizmet" v={service?.name ?? '—'} />
          <Row k="Uzman" v={person?.name ?? '—'} />
          <Row
            k="Zaman"
            v={slot ? `${dateLabel(day.toISOString())} · ${slot}` : '—'}
          />
          <div className="my-2 border-t border-slate-100" />
          <Row k="Toplam" v={service ? money(service.price) : '—'} bold />
        </div>

        <div className="mt-4 space-y-2">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ad Soyad"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-violet-500"
          />
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Telefon (opsiyonel)"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-violet-500"
          />
        </div>

        <button
          disabled={!canBook || saving}
          onClick={book}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white transition enabled:hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-40"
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
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-violet-600 text-xs font-bold text-white">
          {step}
        </span>
        <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
      </div>
      {children}
    </section>
  )
}

function Row({ k, v, bold }: { k: string; v: string; bold?: boolean }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-slate-400">{k}</span>
      <span
        className={`text-right ${bold ? 'font-bold text-violet-600' : 'font-medium text-slate-700'}`}
      >
        {v}
      </span>
    </div>
  )
}
