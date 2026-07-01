import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Wallet,
  ShoppingBag,
  CalendarCheck,
  TrendingUp,
  Activity,
  Trophy,
  LayoutDashboard,
  Store,
  Scissors,
  UtensilsCrossed,
  Building2,
  Settings,
  Bell,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { money, agoLabel } from '../../lib/format'
import BackToDemos from '../../site/BackToDemos'

const NAV = [
  { icon: <LayoutDashboard size={18} />, label: 'Genel Bakış', active: true },
  { icon: <Store size={18} />, label: 'E-Ticaret' },
  { icon: <UtensilsCrossed size={18} />, label: 'Restoran' },
  { icon: <Scissors size={18} />, label: 'Salon & Klinik' },
  { icon: <Building2 size={18} />, label: 'Emlak' },
  { icon: <Settings size={18} />, label: 'Ayarlar' },
]
const todayLabel = new Date().toLocaleDateString('tr-TR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})

type ShopRow = { total: number; status: string; items: { name: string; qty: number }[]; created_at: string; order_no: number }
type MenuRow = {
  created_at: string
  menu_tables: { label: string } | null
  menu_order_items: { name: string; price: number; qty: number }[]
}
type SalonRow = {
  starts_at: string
  created_at: string
  status: string
  customer_name: string
  salon_services: { price: number } | null
}
type ClinicRow = { starts_at: string; created_at: string; patient_name: string }
type LeadRow = { created_at: string; name: string; estate_listings: { title: string } | null }

const dayKey = (d: Date) => d.toISOString().slice(0, 10)
const startOfDay = (d: Date) => {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  return x
}

export default function DashboardDemo() {
  const [shop, setShop] = useState<ShopRow[]>([])
  const [menu, setMenu] = useState<MenuRow[]>([])
  const [salon, setSalon] = useState<SalonRow[]>([])
  const [clinic, setClinic] = useState<ClinicRow[]>([])
  const [leads, setLeads] = useState<LeadRow[]>([])

  const load = useCallback(async () => {
    const since = new Date(Date.now() - 14 * 864e5).toISOString()
    const [s, m, sa, cl, le] = await Promise.all([
      supabase
        .from('shop_orders')
        .select('total,status,items,created_at,order_no')
        .gte('created_at', since),
      supabase
        .from('menu_orders')
        .select('created_at, menu_tables(label), menu_order_items(name,price,qty)')
        .gte('created_at', since),
      supabase
        .from('salon_appointments')
        .select('starts_at,created_at,status,customer_name, salon_services(price)'),
      supabase
        .from('clinic_appointments')
        .select('starts_at,created_at,patient_name'),
      supabase
        .from('estate_leads')
        .select('created_at,name, estate_listings(title)')
        .gte('created_at', since),
    ])
    setShop((s.data as ShopRow[]) ?? [])
    setMenu((m.data as unknown as MenuRow[]) ?? [])
    setSalon((sa.data as unknown as SalonRow[]) ?? [])
    setClinic((cl.data as ClinicRow[]) ?? [])
    setLeads((le.data as unknown as LeadRow[]) ?? [])
  }, [])

  useEffect(() => {
    load()
    const ch = supabase
      .channel('dashboard')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'shop_orders' }, () => load())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'menu_orders' }, () => load())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'salon_appointments' }, () => load())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'clinic_appointments' }, () => load())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'estate_leads' }, () => load())
      .subscribe()
    return () => {
      supabase.removeChannel(ch)
    }
  }, [load])

  const menuTotal = (r: MenuRow) =>
    (r.menu_order_items ?? []).reduce((s, i) => s + i.price * i.qty, 0)

  const stats = useMemo(() => {
    const today = startOfDay(new Date())
    const todayKey = dayKey(today)

    const salonRev = (r: SalonRow) =>
      r.status === 'cancelled' ? 0 : r.salon_services?.price ?? 0

    // revenue by channel (14d window loaded, we show 7d)
    const shopRev = shop.reduce((s, r) => s + r.total, 0)
    const menuRev = menu.reduce((s, r) => s + menuTotal(r), 0)
    const salonRev14 = salon.reduce((s, r) => s + salonRev(r), 0)

    // today
    const revToday =
      shop.filter((r) => r.created_at.slice(0, 10) === todayKey).reduce((s, r) => s + r.total, 0) +
      menu.filter((r) => r.created_at.slice(0, 10) === todayKey).reduce((s, r) => s + menuTotal(r), 0) +
      salon.filter((r) => r.starts_at.slice(0, 10) === todayKey).reduce((s, r) => s + salonRev(r), 0)

    const ordersToday =
      shop.filter((r) => r.created_at.slice(0, 10) === todayKey).length +
      menu.filter((r) => r.created_at.slice(0, 10) === todayKey).length
    const apptToday =
      salon.filter((r) => r.starts_at.slice(0, 10) === todayKey).length +
      clinic.filter((r) => r.starts_at.slice(0, 10) === todayKey).length

    // 7-day series
    const days: { label: string; key: string; value: number }[] = []
    for (let i = 6; i >= 0; i--) {
      const d = startOfDay(new Date(Date.now() - i * 864e5))
      days.push({
        label: d.toLocaleDateString('tr-TR', { weekday: 'short' }),
        key: dayKey(d),
        value: 0,
      })
    }
    const bump = (iso: string, amt: number) => {
      const k = iso.slice(0, 10)
      const day = days.find((x) => x.key === k)
      if (day) day.value += amt
    }
    shop.forEach((r) => bump(r.created_at, r.total))
    menu.forEach((r) => bump(r.created_at, menuTotal(r)))
    salon.forEach((r) => bump(r.starts_at, salonRev(r)))
    const rev7 = days.reduce((s, d) => s + d.value, 0)

    // top products
    const prod = new Map<string, number>()
    shop.forEach((r) =>
      (r.items ?? []).forEach((it) =>
        prod.set(it.name, (prod.get(it.name) ?? 0) + it.qty)
      )
    )
    const top = [...prod.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)

    const channels = [
      { name: 'E-Ticaret', value: shopRev, color: 'bg-emerald-500', emoji: '🛍️' },
      { name: 'Restoran', value: menuRev, color: 'bg-orange-500', emoji: '🍽️' },
      { name: 'Salon', value: salonRev14, color: 'bg-violet-500', emoji: '💈' },
    ]

    return { revToday, rev7, ordersToday, apptToday, days, top, channels }
  }, [shop, menu, salon, clinic])

  // activity feed
  const feed = useMemo(() => {
    type Ev = { ts: string; emoji: string; text: string; tag: string }
    const evs: Ev[] = []
    shop.forEach((r) =>
      evs.push({
        ts: r.created_at,
        emoji: '🛍️',
        text: `Sipariş #${r.order_no} · ${money(r.total)}`,
        tag: 'E-Ticaret',
      })
    )
    menu.forEach((r) =>
      evs.push({
        ts: r.created_at,
        emoji: '🍽️',
        text: `${r.menu_tables?.label ?? 'Masa'} · ${money(
          (r.menu_order_items ?? []).reduce((s, i) => s + i.price * i.qty, 0)
        )}`,
        tag: 'Restoran',
      })
    )
    salon.forEach((r) =>
      evs.push({
        ts: r.created_at,
        emoji: '💈',
        text: `Randevu · ${r.customer_name}`,
        tag: 'Salon',
      })
    )
    clinic.forEach((r) =>
      evs.push({
        ts: r.created_at,
        emoji: '🏥',
        text: `Randevu · ${r.patient_name}`,
        tag: 'Klinik',
      })
    )
    leads.forEach((r) =>
      evs.push({
        ts: r.created_at,
        emoji: '🏘️',
        text: `İlan talebi · ${r.estate_listings?.title ?? r.name}`,
        tag: 'Emlak',
      })
    )
    return evs.sort((a, b) => (a.ts < b.ts ? 1 : -1)).slice(0, 9)
  }, [shop, menu, salon, clinic, leads])

  const maxDay = Math.max(1, ...stats.days.map((d) => d.value))
  const channelTotal = Math.max(1, stats.channels.reduce((s, c) => s + c.value, 0))
  const maxTop = Math.max(1, ...stats.top.map(([, q]) => q))

  return (
    <div className="min-h-screen bg-slate-100">
      <BackToDemos />
      <div className="flex">
        {/* SIDEBAR */}
        <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-slate-200 bg-slate-950 p-4 text-slate-300 lg:flex">
          <div className="mb-8 flex items-center gap-2 px-2 pt-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-slate-600 to-slate-800 text-white">
              📊
            </span>
            <span className="text-lg font-bold text-white">Panel</span>
          </div>
          <nav className="flex flex-1 flex-col gap-1">
            {NAV.map((n) => (
              <button
                key={n.label}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  n.active
                    ? 'bg-white/10 text-white'
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                {n.icon}
                {n.label}
              </button>
            ))}
          </nav>
          <div className="mt-4 flex items-center gap-3 rounded-xl bg-white/5 px-3 py-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-xs font-bold text-white">
              MK
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold text-white">Yönetici</div>
              <div className="truncate text-[11px] text-slate-400">admin@isletme.com</div>
            </div>
          </div>
        </aside>

        {/* MAIN */}
        <div className="min-w-0 flex-1">
          {/* topbar */}
          <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
            <div>
              <h1 className="text-lg font-bold text-slate-900">Genel Bakış</h1>
              <p className="text-xs capitalize text-slate-400">{todayLabel}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="hidden items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 sm:flex">
                <span className="relative flex h-2 w-2 items-center justify-center">
                  <span className="absolute h-2 w-2 animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                </span>
                Canlı
              </span>
              <button aria-label="Bildirimler" className="relative flex h-9 w-9 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100">
                <Bell size={18} />
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500" />
              </button>
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-xs font-bold text-white lg:hidden">
                MK
              </div>
            </div>
          </header>

          <div className="p-6">
      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi icon={<Wallet />} tint="text-emerald-600" label="Bugünkü ciro" value={money(stats.revToday)} />
        <Kpi icon={<TrendingUp />} tint="text-sky-600" label="Son 7 gün ciro" value={money(stats.rev7)} />
        <Kpi icon={<ShoppingBag />} tint="text-orange-600" label="Bugünkü sipariş" value={String(stats.ordersToday)} />
        <Kpi icon={<CalendarCheck />} tint="text-violet-600" label="Bugünkü randevu" value={String(stats.apptToday)} />
      </div>

      {/* charts row */}
      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        {/* 7-day revenue */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">
              Son 7 gün ciro
            </h3>
            <span className="text-xs text-slate-400">
              Toplam {money(stats.rev7)}
            </span>
          </div>
          <div className="flex h-48 items-end gap-2">
            {stats.days.map((d) => (
              <div key={d.key} className="flex flex-1 flex-col items-center gap-2">
                <div className="flex w-full flex-1 items-end">
                  <div
                    className="w-full rounded-t-lg bg-gradient-to-t from-slate-800 to-slate-500 transition-all"
                    style={{ height: `${(d.value / maxDay) * 100}%` }}
                    title={money(d.value)}
                  />
                </div>
                <span className="text-[11px] font-medium capitalize text-slate-400">
                  {d.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* channel breakdown */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-4 text-sm font-semibold text-slate-900">
            Kanal bazlı ciro
          </h3>
          <div className="space-y-4">
            {stats.channels.map((c) => (
              <div key={c.name}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="text-slate-600">
                    {c.emoji} {c.name}
                  </span>
                  <span className="font-semibold text-slate-900">
                    {money(c.value)}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${c.color}`}
                    style={{ width: `${(c.value / channelTotal) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* bottom row */}
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        {/* top products */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Trophy size={16} className="text-amber-500" /> En çok satan ürünler
          </h3>
          {stats.top.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-400">Veri yok</p>
          ) : (
            <div className="space-y-3">
              {stats.top.map(([name, qty], i) => (
                <div key={name} className="flex items-center gap-3">
                  <span className="w-5 text-sm font-bold text-slate-300">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex justify-between text-sm">
                      <span className="truncate text-slate-700">{name}</span>
                      <span className="font-semibold text-slate-900">
                        {qty} adet
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-emerald-500"
                        style={{ width: `${(qty / maxTop) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* activity feed */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Activity size={16} className="text-sky-500" /> Son hareketler
          </h3>
          <div className="space-y-2">
            {feed.map((e, i) => (
              <div
                key={i}
                className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2"
              >
                <span className="text-lg">{e.emoji}</span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium text-slate-800">
                    {e.text}
                  </div>
                  <div className="text-[11px] text-slate-400">{e.tag}</div>
                </div>
                <span className="whitespace-nowrap text-[11px] text-slate-400">
                  {agoLabel(e.ts)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function Kpi({
  icon,
  tint,
  label,
  value,
}: {
  icon: React.ReactNode
  tint: string
  label: string
  value: string
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 ${tint}`}>
        {icon}
      </div>
      <div className="text-2xl font-bold text-slate-900">{value}</div>
      <div className="text-sm text-slate-400">{label}</div>
    </div>
  )
}
