import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  CalendarDays,
  CheckCircle2,
  XCircle,
  Wallet,
  Users,
  Search,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { money, timeLabel } from '../../lib/format'
import { useToast } from '../../components/Toast'
import type { SalonService, SalonStaff, SalonAppointment } from '../../lib/types'

type Props = { services: SalonService[]; staff: SalonStaff[] }
type Segment = 'today' | 'upcoming' | 'past' | 'all'

const statusStyles: Record<string, string> = {
  confirmed: 'bg-violet-100 text-violet-700',
  done: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-slate-100 text-slate-400 line-through',
}
const statusLabel: Record<string, string> = {
  confirmed: 'Onaylı',
  done: 'Tamamlandı',
  cancelled: 'İptal',
}
const SEGMENTS: { key: Segment; label: string }[] = [
  { key: 'today', label: 'Bugün' },
  { key: 'upcoming', label: 'Yaklaşan' },
  { key: 'past', label: 'Geçmiş' },
  { key: 'all', label: 'Tümü' },
]

const startOfToday = () => {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
}

export default function Panel({ staff }: Props) {
  const toast = useToast()
  const [rows, setRows] = useState<SalonAppointment[]>([])
  const [seg, setSeg] = useState<Segment>('today')
  const [q, setQ] = useState('')
  const [staffId, setStaffId] = useState('all')
  // stable for the session (recomputing per render would break the useMemo below)
  const [today] = useState(startOfToday)
  const tomorrow = useMemo(() => new Date(today.getTime() + 864e5), [today])

  const load = useCallback(async () => {
    const { data } = await supabase
      .from('salon_appointments')
      .select('*, salon_services(*), salon_staff(*)')
      .order('starts_at', { ascending: true })
    setRows((data as SalonAppointment[]) ?? [])
  }, [])

  useEffect(() => {
    load()
    const ch = supabase
      .channel('salon-panel')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'salon_appointments' },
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
    await supabase.from('salon_appointments').update({ status }).eq('id', id)
    toast({
      kind: status === 'cancelled' ? 'info' : 'success',
      title: status === 'cancelled' ? 'Randevu iptal edildi' : 'Randevu tamamlandı',
    })
  }

  const isToday = (iso: string) => {
    const d = new Date(iso)
    return d >= today && d < tomorrow
  }

  const todays = rows.filter((r) => isToday(r.starts_at))
  const revenue = todays
    .filter((r) => r.status !== 'cancelled')
    .reduce((s, r) => s + (r.salon_services?.price ?? 0), 0)

  // apply segment + filters
  const filtered = useMemo(() => {
    return rows.filter((r) => {
      const d = new Date(r.starts_at)
      const segOk =
        seg === 'all'
          ? true
          : seg === 'today'
            ? d >= today && d < tomorrow
            : seg === 'upcoming'
              ? d >= tomorrow
              : d < today
      if (!segOk) return false
      if (staffId !== 'all' && r.staff_id !== staffId) return false
      if (q) {
        const hay = `${r.customer_name} ${r.customer_phone}`.toLowerCase()
        if (!hay.includes(q.toLowerCase())) return false
      }
      return true
    })
  }, [rows, seg, staffId, q, today, tomorrow])

  const groups = filtered.reduce<Record<string, SalonAppointment[]>>(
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
          icon={<CalendarDays className="text-violet-600" />}
          label="Bugünkü randevu"
          value={String(todays.length)}
        />
        <Stat
          icon={<Wallet className="text-emerald-600" />}
          label="Bugünkü ciro"
          value={money(revenue)}
        />
        <Stat
          icon={<Users className="text-orange-600" />}
          label="Toplam kayıt"
          value={String(rows.length)}
        />
      </div>

      {/* controls */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex gap-1 rounded-xl bg-slate-100 p-1">
          {SEGMENTS.map((s) => (
            <button
              key={s.key}
              onClick={() => setSeg(s.key)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                seg === s.key
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
        <div className="relative flex-1">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Müşteri ara..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-violet-500"
          />
        </div>
        <select
          value={staffId}
          onChange={(e) => setStaffId(e.target.value)}
          aria-label="Uzman filtresi"
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-violet-500"
        >
          <option value="all">Tüm uzmanlar</option>
          {staff.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center text-sm text-slate-400">
          Bu filtrede randevu yok. "Randevu Al" sekmesinden oluşturun — burada
          canlı görünür.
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
                  <div className="w-14 text-center">
                    <div className="text-base font-bold text-slate-900">
                      {timeLabel(a.starts_at)}
                    </div>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-lg">
                    {a.salon_staff?.emoji ?? '💇'}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-semibold text-slate-900">
                      {a.customer_name}
                    </div>
                    <div className="truncate text-xs text-slate-400">
                      {a.salon_services?.name} · {a.salon_staff?.name}
                      {a.customer_phone ? ` · ${a.customer_phone}` : ''}
                    </div>
                  </div>
                  <span className="hidden text-sm font-semibold text-slate-700 sm:block">
                    {money(a.salon_services?.price ?? 0)}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[a.status]}`}
                  >
                    {statusLabel[a.status]}
                  </span>
                  {a.status === 'confirmed' && (
                    <div className="flex gap-1">
                      <button
                        aria-label="Tamamlandı olarak işaretle"
                        title="Tamamlandı"
                        onClick={() => setStatus(a.id, 'done')}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-emerald-50 hover:text-emerald-600"
                      >
                        <CheckCircle2 size={18} />
                      </button>
                      <button
                        aria-label="Randevuyu iptal et"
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
