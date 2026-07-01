import { useCallback, useEffect, useState } from 'react'
import {
  Clock,
  ArrowRight,
  Check,
  Utensils,
  BellRing,
  ReceiptText,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { money } from '../../lib/format'
import type { MenuOrder, MenuServiceRequest } from '../../lib/types'

const COLUMNS: {
  key: MenuOrder['status']
  title: string
  next: MenuOrder['status']
  action: string
  tint: string
  head: string
}[] = [
  {
    key: 'new',
    title: 'Yeni',
    next: 'preparing',
    action: 'Hazırlamaya başla',
    tint: 'bg-slate-50',
    head: 'text-slate-600',
  },
  {
    key: 'preparing',
    title: 'Hazırlanıyor',
    next: 'ready',
    action: 'Hazır',
    tint: 'bg-orange-50',
    head: 'text-orange-600',
  },
  {
    key: 'ready',
    title: 'Hazır',
    next: 'served',
    action: 'Servis edildi',
    tint: 'bg-emerald-50',
    head: 'text-emerald-600',
  },
]

const orderTotal = (o: MenuOrder) =>
  (o.menu_order_items ?? []).reduce((s, it) => s + it.price * it.qty, 0)

export default function Kitchen() {
  const [orders, setOrders] = useState<MenuOrder[]>([])
  const [requests, setRequests] = useState<MenuServiceRequest[]>([])
  const [servedToday, setServedToday] = useState(0)
  const [now, setNow] = useState(Date.now())

  // ticking clock for live "elapsed" labels + urgency
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 10000)
    return () => clearInterval(t)
  }, [])

  const load = useCallback(async () => {
    const { data } = await supabase
      .from('menu_orders')
      .select('*, menu_tables(*), menu_order_items(*)')
      .neq('status', 'served')
      .order('created_at', { ascending: true })
    setOrders((data as MenuOrder[]) ?? [])

    const since = new Date()
    since.setHours(0, 0, 0, 0)
    const { count } = await supabase
      .from('menu_orders')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'served')
      .gte('created_at', since.toISOString())
    setServedToday(count ?? 0)
  }, [])

  const loadRequests = useCallback(async () => {
    const { data } = await supabase
      .from('menu_service_requests')
      .select('*, menu_tables(*)')
      .eq('status', 'open')
      .order('created_at', { ascending: true })
    setRequests((data as MenuServiceRequest[]) ?? [])
  }, [])

  useEffect(() => {
    load()
    loadRequests()
    const ch = supabase
      .channel('kitchen')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'menu_orders' },
        () => load()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'menu_order_items' },
        () => load()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'menu_service_requests' },
        () => loadRequests()
      )
      .subscribe()
    return () => {
      supabase.removeChannel(ch)
    }
  }, [load, loadRequests])

  const advance = async (o: MenuOrder, next: MenuOrder['status']) => {
    setOrders((prev) =>
      next === 'served'
        ? prev.filter((x) => x.id !== o.id)
        : prev.map((x) => (x.id === o.id ? { ...x, status: next } : x))
    )
    await supabase.from('menu_orders').update({ status: next }).eq('id', o.id)
  }

  const resolveRequest = async (id: string) => {
    setRequests((r) => r.filter((x) => x.id !== id))
    await supabase
      .from('menu_service_requests')
      .update({ status: 'done' })
      .eq('id', id)
  }

  const mins = (iso: string) => Math.floor((now - new Date(iso).getTime()) / 60000)
  const elapsed = (iso: string) => {
    const m = mins(iso)
    return m < 1 ? 'az önce' : `${m} dk`
  }

  return (
    <div>
      {/* service request alerts */}
      {requests.length > 0 && (
        <div className="mb-4 space-y-2">
          {requests.map((r) => (
            <div
              key={r.id}
              className="animate-pop flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5"
            >
              {r.type === 'waiter' ? (
                <BellRing size={18} className="shrink-0 text-amber-600" />
              ) : (
                <ReceiptText size={18} className="shrink-0 text-emerald-600" />
              )}
              <span className="flex-1 text-sm font-semibold text-slate-800">
                {r.menu_tables?.label ?? 'Masa'} ·{' '}
                {r.type === 'waiter' ? 'Garson çağırıyor' : 'Hesap istiyor'}
                <span className="ml-1 font-normal text-slate-500">
                  ({elapsed(r.created_at)})
                </span>
              </span>
              <button
                onClick={() => resolveRequest(r.id)}
                className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-700"
              >
                İlgilenildi
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <span className="relative flex h-2.5 w-2.5 items-center justify-center">
            <span className="absolute h-2.5 w-2.5 animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
          </span>
          Canlı · gelen siparişler otomatik düşer
        </div>
        <div className="flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-700">
          <Utensils size={14} /> Bugün servis: {servedToday}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {COLUMNS.map((col) => {
          const list = orders.filter((o) => o.status === col.key)
          return (
            <div
              key={col.key}
              className={`rounded-2xl border border-slate-200 ${col.tint} p-3`}
            >
              <div className="mb-3 flex items-center justify-between px-1">
                <h3 className={`text-sm font-bold ${col.head}`}>{col.title}</h3>
                <span className="rounded-full bg-white px-2 py-0.5 text-xs font-bold text-slate-500 shadow-sm">
                  {list.length}
                </span>
              </div>
              <div className="space-y-3">
                {list.length === 0 && (
                  <p className="py-6 text-center text-xs text-slate-400">
                    Sipariş yok
                  </p>
                )}
                {list.map((o) => {
                  const age = mins(o.created_at)
                  // urgency only matters while food is still being made
                  const urgent = col.key !== 'ready' && age >= 10
                  const warn = col.key !== 'ready' && age >= 5 && age < 10
                  const fresh = age < 1
                  return (
                    <div
                      key={o.id}
                      className={`animate-pop rounded-xl border bg-white p-3 shadow-sm transition ${
                        urgent
                          ? 'border-rose-300 ring-1 ring-rose-200'
                          : warn
                            ? 'border-amber-300'
                            : 'border-slate-200'
                      }`}
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <span className="flex items-center gap-1.5 font-bold text-slate-900">
                          {o.menu_tables?.label ?? 'Masa'}
                          {fresh && (
                            <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                              YENİ
                            </span>
                          )}
                        </span>
                        <span
                          className={`flex items-center gap-1 text-[11px] font-medium ${
                            urgent
                              ? 'text-rose-600'
                              : warn
                                ? 'text-amber-600'
                                : 'text-slate-400'
                          }`}
                        >
                          <Clock size={11} /> {elapsed(o.created_at)}
                        </span>
                      </div>
                      <div className="space-y-1">
                        {(o.menu_order_items ?? []).map((it) => (
                          <div
                            key={it.id}
                            className="flex justify-between text-sm text-slate-600"
                          >
                            <span>
                              <span className="font-semibold text-slate-900">
                                {it.qty}×
                              </span>{' '}
                              {it.name}
                            </span>
                            <span className="text-slate-400">
                              {money(it.price * it.qty)}
                            </span>
                          </div>
                        ))}
                      </div>
                      {o.note && (
                        <div className="mt-2 rounded-lg bg-amber-50 px-2 py-1 text-xs text-amber-700">
                          📝 {o.note}
                        </div>
                      )}
                      <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-2 text-xs">
                        <span className="text-slate-400">
                          #{o.order_no} ·{' '}
                          {(o.menu_order_items ?? []).reduce(
                            (s, it) => s + it.qty,
                            0
                          )}{' '}
                          ürün
                        </span>
                        <span className="font-bold text-slate-700">
                          {money(orderTotal(o))}
                        </span>
                      </div>
                      <button
                        onClick={() => advance(o, col.next)}
                        className={`mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-semibold text-white transition active:scale-[0.98] ${
                          col.key === 'ready'
                            ? 'bg-emerald-600 hover:bg-emerald-700'
                            : 'bg-slate-900 hover:bg-slate-700'
                        }`}
                      >
                        {col.key === 'ready' ? (
                          <Check size={15} />
                        ) : (
                          <ArrowRight size={15} />
                        )}
                        {col.action}
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
