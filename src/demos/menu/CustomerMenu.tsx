import { useEffect, useMemo, useState } from 'react'
import {
  Plus,
  Minus,
  Loader2,
  QrCode,
  BellRing,
  ReceiptText,
  RotateCcw,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { money, timeLabel } from '../../lib/format'
import { usePersistedState } from '../../lib/usePersistedState'
import { useToast } from '../../components/Toast'
import type {
  MenuCategory,
  MenuItem,
  MenuTable,
  MenuOrder,
  SessionOrder,
} from '../../lib/types'

type Props = {
  cats: MenuCategory[]
  items: MenuItem[]
  tables: MenuTable[]
}

const STATUS_UI: Record<MenuOrder['status'], { label: string; cls: string }> = {
  new: { label: 'Alındı', cls: 'bg-slate-100 text-slate-600' },
  preparing: { label: 'Hazırlanıyor', cls: 'bg-orange-100 text-orange-700' },
  ready: { label: 'Hazır', cls: 'bg-emerald-100 text-emerald-700' },
  served: { label: 'Servis edildi', cls: 'bg-emerald-50 text-emerald-600' },
}

export default function CustomerMenu({ cats, items, tables }: Props) {
  const toast = useToast()
  const [table, setTable] = usePersistedState<MenuTable | null>(
    'menu.table',
    null
  )
  const [cart, setCart] = usePersistedState<Record<string, number>>(
    'menu.cart',
    {}
  )
  const [orders, setOrders] = usePersistedState<SessionOrder[]>(
    'menu.orders',
    []
  )
  const [note, setNote] = useState('')
  const [activeCat, setActiveCat] = useState<string | null>(null)
  const [placing, setPlacing] = useState(false)
  const [calling, setCalling] = useState(false)

  const byCat = useMemo(() => {
    const m = new Map<string, MenuItem[]>()
    for (const it of items) {
      if (!m.has(it.category_id)) m.set(it.category_id, [])
      m.get(it.category_id)!.push(it)
    }
    return m
  }, [items])
  const itemMap = useMemo(() => new Map(items.map((i) => [i.id, i])), [items])

  const lines = Object.entries(cart).filter(([, q]) => q > 0)
  const cartTotal = lines.reduce(
    (s, [id, q]) => s + q * (itemMap.get(id)?.price ?? 0),
    0
  )
  const runningTotal = orders.reduce((s, o) => s + o.total, 0)

  // keep session orders' statuses in sync with the kitchen (realtime + refetch)
  useEffect(() => {
    if (!table || orders.length === 0) return
    const ids = orders.map((o) => o.id)
    const sync = () =>
      supabase
        .from('menu_orders')
        .select('id,status')
        .in('id', ids)
        .then(({ data }) => {
          if (!data) return
          const map = new Map(data.map((d) => [d.id, d.status]))
          setOrders((prev) =>
            prev.map((o) =>
              map.has(o.id)
                ? { ...o, status: map.get(o.id) as MenuOrder['status'] }
                : o
            )
          )
        })
    sync()
    const ch = supabase
      .channel(`table-orders-${table.id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'menu_orders',
          filter: `table_id=eq.${table.id}`,
        },
        (payload) => {
          const row = payload.new as MenuOrder
          setOrders((prev) =>
            prev.map((o) =>
              o.id === row.id ? { ...o, status: row.status } : o
            )
          )
        }
      )
      .subscribe()
    return () => {
      supabase.removeChannel(ch)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [table?.id, orders.length])

  const setQty = (id: string, q: number) =>
    setCart((c) => ({ ...c, [id]: Math.max(0, q) }))

  const placeOrder = async () => {
    if (!table || lines.length === 0) return
    setPlacing(true)
    const { data: order } = await supabase
      .from('menu_orders')
      .insert({ table_id: table.id, note: note.trim() })
      .select('id, order_no')
      .single()
    if (order) {
      await supabase.from('menu_order_items').insert(
        lines.map(([id, q]) => {
          const it = itemMap.get(id)!
          return {
            order_id: order.id,
            item_id: id,
            name: it.name,
            price: it.price,
            qty: q,
          }
        })
      )
      const itemCount = lines.reduce((s, [, q]) => s + q, 0)
      setOrders((prev) => [
        {
          id: order.id,
          order_no: order.order_no,
          total: cartTotal,
          item_count: itemCount,
          status: 'new',
          created_at: new Date().toISOString(),
        },
        ...prev,
      ])
      setCart({})
      setNote('')
      toast({
        kind: 'success',
        title: `Sipariş #${order.order_no} mutfağa iletildi`,
        desc: 'Durumu buradan canlı takip edebilirsiniz.',
      })
    }
    setPlacing(false)
  }

  const callService = async (type: 'waiter' | 'bill') => {
    if (!table) return
    setCalling(true)
    await supabase
      .from('menu_service_requests')
      .insert({ table_id: table.id, type })
    setCalling(false)
    toast({
      kind: 'bell',
      title: type === 'waiter' ? 'Garson çağrıldı' : 'Hesap istendi',
      desc: `${table.label} · ekip bilgilendirildi.`,
    })
  }

  const changeTable = () => {
    setTable(null)
    setCart({})
    setOrders([])
    setNote('')
  }

  // ---- QR scan / table pick ----
  if (!table) {
    return (
      <div className="mx-auto max-w-lg">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-rose-500 text-white">
            <QrCode size={26} />
          </div>
          <h2 className="text-lg font-bold text-slate-900">Masanızı seçin</h2>
          <p className="mt-1 text-sm text-slate-500">
            Gerçekte müşteri masadaki QR kodu okutur. Demo için bir masa seçin.
          </p>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {tables.map((t) => (
              <button
                key={t.id}
                onClick={() => setTable(t)}
                className="rounded-xl border border-slate-200 bg-white py-4 text-sm font-semibold text-slate-700 transition hover:border-orange-400 hover:bg-orange-50"
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      {/* ---- MENU ---- */}
      <div>
        <div className="mb-4 flex items-center justify-between rounded-xl bg-orange-50 px-4 py-2.5 text-sm">
          <span className="flex items-center gap-2 font-semibold text-orange-700">
            <QrCode size={16} /> {table.label} · QR okundu
          </span>
          <button
            onClick={changeTable}
            className="flex items-center gap-1 text-xs font-medium text-orange-600 hover:underline"
          >
            <RotateCcw size={12} /> Masa değiştir
          </button>
        </div>

        <div className="sticky top-16 z-10 -mx-4 mb-4 flex gap-2 overflow-x-auto thin-scroll bg-slate-50/80 px-4 py-2 backdrop-blur">
          {cats.map((c) => (
            <a
              key={c.id}
              href={`#cat-${c.id}`}
              onClick={() => setActiveCat(c.id)}
              className={`whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium transition ${
                activeCat === c.id
                  ? 'bg-orange-600 text-white'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200'
              }`}
            >
              {c.emoji} {c.name}
            </a>
          ))}
        </div>

        <div className="space-y-6">
          {cats.map((c) => (
            <div key={c.id} id={`cat-${c.id}`} className="scroll-mt-32">
              <h3 className="mb-2 flex items-center gap-2 text-base font-bold text-slate-900">
                <span>{c.emoji}</span> {c.name}
              </h3>
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                {(byCat.get(c.id) ?? []).map((it, i) => (
                  <div
                    key={it.id}
                    className={`flex items-center gap-3 p-3 ${i > 0 ? 'border-t border-slate-100' : ''}`}
                  >
                    <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-slate-50 text-3xl">
                      {it.image}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-slate-900">
                        {it.name}
                      </div>
                      <div className="truncate text-xs text-slate-400">
                        {it.description}
                      </div>
                      <div className="mt-0.5 text-sm font-bold text-orange-600">
                        {money(it.price)}
                      </div>
                    </div>
                    {cart[it.id] ? (
                      <div className="flex items-center gap-2">
                        <StepBtn onClick={() => setQty(it.id, cart[it.id] - 1)}>
                          <Minus size={16} />
                        </StepBtn>
                        <span className="w-5 text-center font-semibold">
                          {cart[it.id]}
                        </span>
                        <StepBtn onClick={() => setQty(it.id, cart[it.id] + 1)}>
                          <Plus size={16} />
                        </StepBtn>
                      </div>
                    ) : (
                      <button
                        onClick={() => setQty(it.id, 1)}
                        className="flex h-9 items-center gap-1 rounded-xl bg-orange-600 px-3 text-sm font-semibold text-white transition hover:bg-orange-700 active:scale-95"
                      >
                        <Plus size={16} /> Ekle
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ---- SIDEBAR ---- */}
      <aside className="space-y-4 lg:sticky lg:top-20 lg:h-fit">
        {/* cart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-900">Sepet</h3>
          {lines.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-400">
              Menüden ürün ekleyin.
            </p>
          ) : (
            <div className="mt-3 space-y-2">
              {lines.map(([id, q]) => {
                const it = itemMap.get(id)!
                return (
                  <div key={id} className="flex justify-between text-sm">
                    <span className="text-slate-600">
                      {q}× {it.name}
                    </span>
                    <span className="font-medium text-slate-900">
                      {money(q * it.price)}
                    </span>
                  </div>
                )
              })}
              <div className="my-2 border-t border-slate-100" />
              <div className="flex justify-between">
                <span className="text-sm text-slate-500">Ara toplam</span>
                <span className="text-lg font-bold text-slate-900">
                  {money(cartTotal)}
                </span>
              </div>
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Not (ör: az acılı)"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-orange-500"
              />
              <button
                disabled={placing}
                onClick={placeOrder}
                className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 py-3 text-sm font-semibold text-white transition enabled:hover:bg-orange-700 disabled:opacity-40"
              >
                {placing && <Loader2 size={16} className="animate-spin" />}
                Sipariş ver
              </button>
            </div>
          )}
        </div>

        {/* session orders */}
        {orders.length > 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">
                Siparişlerim
              </h3>
              <span className="text-xs text-slate-400">
                {orders.length} adisyon
              </span>
            </div>
            <div className="space-y-2">
              {orders.map((o) => (
                <div
                  key={o.id}
                  className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2"
                >
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      #{o.order_no}
                      <span className="ml-1 font-normal text-slate-400">
                        · {o.item_count} ürün · {timeLabel(o.created_at)}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500">
                      {money(o.total)}
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_UI[o.status].cls}`}
                  >
                    {STATUS_UI[o.status].label}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-3 flex justify-between border-t border-slate-100 pt-3">
              <span className="text-sm font-semibold text-slate-500">
                Masa toplamı
              </span>
              <span className="text-lg font-bold text-slate-900">
                {money(runningTotal)}
              </span>
            </div>
          </div>
        )}

        {/* service actions */}
        <div className="grid grid-cols-2 gap-3">
          <button
            disabled={calling}
            onClick={() => callService('waiter')}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-amber-400 hover:bg-amber-50 disabled:opacity-50"
          >
            <BellRing size={16} className="text-amber-500" /> Garson çağır
          </button>
          <button
            disabled={calling || orders.length === 0}
            onClick={() => callService('bill')}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-emerald-400 hover:bg-emerald-50 disabled:opacity-40"
          >
            <ReceiptText size={16} className="text-emerald-500" /> Hesap iste
          </button>
        </div>
      </aside>
    </div>
  )
}

function StepBtn({
  children,
  onClick,
}: {
  children: React.ReactNode
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600 transition hover:bg-slate-200"
    >
      {children}
    </button>
  )
}
