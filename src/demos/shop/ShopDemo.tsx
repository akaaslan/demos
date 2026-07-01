import { useEffect, useMemo, useState } from 'react'
import {
  ShoppingCart,
  Star,
  Plus,
  Minus,
  Trash2,
  X,
  Loader2,
  PackageCheck,
  Search,
  Heart,
  Truck,
  Tag,
  ArrowUpDown,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { money } from '../../lib/format'
import { usePersistedState } from '../../lib/usePersistedState'
import { useToast } from '../../components/Toast'
import BackToDemos from '../../site/BackToDemos'
import type { ShopProduct } from '../../lib/types'

const BRAND = 'ModaShop'

type Line = { product: ShopProduct; qty: number }
type Sort = 'popular' | 'price-asc' | 'price-desc' | 'rating'

const FREE_SHIP_OVER = 2000
const SHIP_FEE = 49
const COUPONS: Record<string, { off: number; freeShip?: boolean; label: string }> = {
  DEMO10: { off: 0.1, label: '%10 indirim' },
  KARGO: { off: 0, freeShip: true, label: 'Ücretsiz kargo' },
}

const SORTS: { key: Sort; label: string }[] = [
  { key: 'popular', label: 'Öne çıkanlar' },
  { key: 'price-asc', label: 'Fiyat: Artan' },
  { key: 'price-desc', label: 'Fiyat: Azalan' },
  { key: 'rating', label: 'Puan' },
]

export default function ShopDemo() {
  const toast = useToast()
  const [products, setProducts] = useState<ShopProduct[]>([])
  const [cart, setCart] = usePersistedState<Line[]>('shop.cart', [])
  const [favs, setFavs] = usePersistedState<string[]>('shop.favs', [])
  const [cat, setCat] = useState('Tümü')
  const [q, setQ] = useState('')
  const [sort, setSort] = useState<Sort>('popular')
  const [onlyFavs, setOnlyFavs] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [checkout, setCheckout] = useState(false)
  const [quick, setQuick] = useState<ShopProduct | null>(null)

  useEffect(() => {
    supabase
      .from('shop_products')
      .select('*')
      .order('name')
      .then(({ data }) => setProducts(data ?? []))
  }, [])

  const cats = useMemo(
    () => ['Tümü', ...Array.from(new Set(products.map((p) => p.category)))],
    [products]
  )

  const shown = useMemo(() => {
    let list = products.filter(
      (p) =>
        (cat === 'Tümü' || p.category === cat) &&
        (!onlyFavs || favs.includes(p.id)) &&
        p.name.toLowerCase().includes(q.toLowerCase())
    )
    list = [...list].sort((a, b) => {
      if (sort === 'price-asc') return a.price - b.price
      if (sort === 'price-desc') return b.price - a.price
      return b.rating - a.rating // popular & rating both by rating
    })
    return list
  }, [products, cat, onlyFavs, favs, q, sort])

  const add = (product: ShopProduct, qty = 1) => {
    setCart((c) => {
      const found = c.find((l) => l.product.id === product.id)
      if (found)
        return c.map((l) =>
          l.product.id === product.id ? { ...l, qty: l.qty + qty } : l
        )
      return [...c, { product, qty }]
    })
    toast({ kind: 'success', title: 'Sepete eklendi', desc: product.name })
  }

  const setQty = (id: string, qty: number) =>
    setCart((c) =>
      qty <= 0
        ? c.filter((l) => l.product.id !== id)
        : c.map((l) => (l.product.id === id ? { ...l, qty } : l))
    )

  const toggleFav = (id: string) =>
    setFavs((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]))

  const count = cart.reduce((s, l) => s + l.qty, 0)

  return (
    <div className="min-h-screen bg-slate-50">
      <BackToDemos />

      {/* NAVBAR */}
      <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
          <a href="#top" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-lg">
              🛍️
            </span>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              {BRAND}
            </span>
          </a>
          <div className="relative hidden flex-1 sm:block">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Ürün, marka veya kategori ara..."
              className="w-full rounded-full border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-emerald-500 focus:bg-white"
            />
          </div>
          <button
            onClick={() => setOnlyFavs((v) => !v)}
            aria-label="Favoriler"
            className={`relative flex h-10 w-10 items-center justify-center rounded-full transition ${
              onlyFavs ? 'bg-rose-50 text-rose-600' : 'text-slate-500 hover:bg-slate-100'
            }`}
          >
            <Heart size={19} fill={onlyFavs ? 'currentColor' : 'none'} />
            {favs.length > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                {favs.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setCartOpen(true)}
            aria-label="Sepet"
            className="relative flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700"
          >
            <ShoppingCart size={17} />
            <span className="hidden sm:inline">Sepet</span>
            {count > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-500 px-1 text-xs font-bold text-white">
                {count}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* HERO */}
      <section id="top" className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-6 px-4 py-12 md:grid-cols-2 md:py-16">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
              🎉 Sezon sonu indirimleri başladı
            </div>
            <h1 className="font-serif text-3xl font-bold leading-tight sm:text-5xl">
              Tarzını yansıtan <br />ürünler burada
            </h1>
            <p className="mt-4 max-w-md text-emerald-50">
              Elektronikten aksesuara binlerce ürün, hızlı kargo ve güvenli ödeme
              ile kapında. {money(FREE_SHIP_OVER)} üzeri kargo bedava.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href="#urunler"
                className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-emerald-700 shadow-lg transition hover:bg-emerald-50"
              >
                Alışverişe Başla
              </a>
              <span className="rounded-full border border-white/30 px-4 py-2 text-sm">
                Kupon: <span className="font-mono font-bold">DEMO10</span>
              </span>
            </div>
          </div>
          <div className="hidden justify-center gap-3 md:flex">
            {['🎧', '⌚', '👟'].map((e, i) => (
              <div
                key={e}
                className={`flex h-32 w-28 items-center justify-center rounded-3xl bg-white/10 text-6xl ring-1 ring-white/20 ${i === 1 ? 'mt-8' : ''}`}
              >
                {e}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TRUST BADGES */}
      <div className="border-b border-slate-100 bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 px-4 py-5 text-sm md:grid-cols-4">
          {[
            { icon: <Truck size={18} className="text-emerald-600" />, t: 'Ücretsiz Kargo', d: `${money(FREE_SHIP_OVER)} üzeri` },
            { icon: <PackageCheck size={18} className="text-emerald-600" />, t: 'Kapıda Ödeme', d: 'Güvenli teslimat' },
            { icon: <ArrowUpDown size={18} className="text-emerald-600" />, t: 'Kolay İade', d: '14 gün içinde' },
            { icon: <Star size={18} className="text-emerald-600" />, t: '4.8 Puan', d: '10.000+ yorum' },
          ].map((b) => (
            <div key={b.t} className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">{b.icon}</div>
              <div>
                <div className="font-semibold text-slate-900">{b.t}</div>
                <div className="text-xs text-slate-400">{b.d}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <main id="urunler" className="mx-auto max-w-6xl scroll-mt-16 px-4 py-8">
        {/* toolbar: mobile search + sort */}
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-serif text-2xl font-bold text-slate-900">Tüm Ürünler</h2>
          <div className="relative">
            <ArrowUpDown
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              aria-label="Sıralama"
              className="appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-8 text-sm outline-none focus:border-emerald-500"
            >
              {SORTS.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* categories */}
      <div className="mb-5 flex gap-2 overflow-x-auto thin-scroll pb-1">
        {cats.map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition ${
              cat === c
                ? 'bg-emerald-600 text-white'
                : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:ring-slate-300'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* grid */}
      {shown.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center text-sm text-slate-400">
          Sonuç bulunamadı.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {shown.map((p) => (
            <div
              key={p.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
            >
              <button
                onClick={() => setQuick(p)}
                aria-label={`${p.name} detayları`}
                className="relative flex aspect-square items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 text-6xl"
              >
                {p.image}
                {p.badge && (
                  <span className="absolute left-2 top-2 rounded-full bg-emerald-500 px-2 py-0.5 text-[11px] font-bold text-white">
                    {p.badge}
                  </span>
                )}
                <span
                  onClick={(e) => {
                    e.stopPropagation()
                    toggleFav(p.id)
                  }}
                  className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-400 shadow-sm transition hover:text-rose-500"
                >
                  <Heart
                    size={16}
                    className={favs.includes(p.id) ? 'text-rose-500' : ''}
                    fill={favs.includes(p.id) ? 'currentColor' : 'none'}
                  />
                </span>
              </button>
              <div className="flex flex-1 flex-col p-3">
                <div className="mb-1 flex items-center gap-1 text-xs text-amber-500">
                  <Star size={12} fill="currentColor" />
                  <span className="font-semibold">{p.rating}</span>
                  <span className="text-slate-300">·</span>
                  <span className="text-slate-400">{p.category}</span>
                </div>
                <h3 className="text-sm font-semibold leading-tight text-slate-900">
                  {p.name}
                </h3>
                {p.stock <= 20 && (
                  <span className="mt-1 w-fit rounded bg-rose-50 px-1.5 py-0.5 text-[11px] font-medium text-rose-600">
                    Son {p.stock} ürün
                  </span>
                )}
                <div className="mt-3 flex items-end justify-between">
                  <div>
                    <div className="font-bold text-slate-900">
                      {money(p.price)}
                    </div>
                    {p.old_price && (
                      <div className="text-xs text-slate-400 line-through">
                        {money(p.old_price)}
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => add(p)}
                    aria-label="Sepete ekle"
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white transition hover:bg-emerald-700 active:scale-95"
                  >
                    <Plus size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* quick view */}
      {quick && (
        <Modal onClose={() => setQuick(null)}>
          <QuickView
            product={quick}
            fav={favs.includes(quick.id)}
            onFav={() => toggleFav(quick.id)}
            onAdd={(qty) => {
              add(quick, qty)
              setQuick(null)
            }}
          />
        </Modal>
      )}

      {/* cart drawer */}
      {cartOpen && (
        <Drawer onClose={() => setCartOpen(false)} title="Sepetim">
          {cart.length === 0 ? (
            <p className="py-16 text-center text-sm text-slate-400">
              Sepetiniz boş.
            </p>
          ) : (
            <>
              <div className="flex-1 space-y-3 overflow-y-auto thin-scroll">
                {cart.map((l) => (
                  <div
                    key={l.product.id}
                    className="flex items-center gap-3 rounded-xl border border-slate-100 p-2"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-slate-50 text-2xl">
                      {l.product.image}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold text-slate-900">
                        {l.product.name}
                      </div>
                      <div className="text-xs text-slate-400">
                        {money(l.product.price)}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <QtyBtn onClick={() => setQty(l.product.id, l.qty - 1)}>
                        <Minus size={14} />
                      </QtyBtn>
                      <span className="w-5 text-center text-sm font-semibold">
                        {l.qty}
                      </span>
                      <QtyBtn onClick={() => setQty(l.product.id, l.qty + 1)}>
                        <Plus size={14} />
                      </QtyBtn>
                    </div>
                    <button
                      onClick={() => setQty(l.product.id, 0)}
                      className="text-slate-300 transition hover:text-rose-500"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
              <button
                onClick={() => {
                  setCartOpen(false)
                  setCheckout(true)
                }}
                className="mt-4 w-full rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
              >
                Sepeti onayla · {cart.length} ürün
              </button>
            </>
          )}
        </Drawer>
      )}

      {checkout && (
        <Checkout
          cart={cart}
          onClose={() => setCheckout(false)}
          onDone={() => {
            setCart([])
            setCheckout(false)
          }}
        />
      )}
      </main>

      {/* FOOTER */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-lg">🛍️</span>
              <span className="text-lg font-bold text-slate-900">{BRAND}</span>
            </div>
            <p className="mt-3 text-sm text-slate-400">
              Kaliteli ürünler, uygun fiyatlar ve hızlı teslimat. Türkiye'nin
              dört bir yanına gönderim.
            </p>
          </div>
          {[
            { h: 'Alışveriş', items: ['Elektronik', 'Aksesuar', 'Giyim', 'Ev & Yaşam'] },
            { h: 'Yardım', items: ['Kargo Takip', 'İade & Değişim', 'Sıkça Sorulanlar', 'İletişim'] },
            { h: 'Kurumsal', items: ['Hakkımızda', 'Gizlilik', 'Kullanım Şartları', 'Kariyer'] },
          ].map((col) => (
            <div key={col.h}>
              <h4 className="text-sm font-bold text-slate-900">{col.h}</h4>
              <ul className="mt-3 space-y-2 text-sm text-slate-500">
                {col.items.map((it) => (
                  <li key={it} className="cursor-pointer transition hover:text-emerald-600">{it}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-slate-100 py-5 text-center text-sm text-slate-400">
          © {new Date().getFullYear()} {BRAND} · Tüm hakları saklıdır
        </div>
      </footer>
    </div>
  )
}

/* ---------- helpers ---------- */

function QtyBtn({
  children,
  onClick,
}: {
  children: React.ReactNode
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      aria-label="Adet"
      className="flex h-6 w-6 items-center justify-center rounded-md bg-slate-100 text-slate-600 transition hover:bg-slate-200"
    >
      {children}
    </button>
  )
}

function Modal({
  children,
  onClose,
}: {
  children: React.ReactNode
  onClose: () => void
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/40" onClick={onClose} />
      <div className="relative w-full max-w-md animate-pop rounded-2xl bg-white p-6 shadow-2xl">
        <button
          onClick={onClose}
          aria-label="Kapat"
          className="absolute right-3 top-3 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
        >
          <X size={20} />
        </button>
        {children}
      </div>
    </div>
  )
}

function QuickView({
  product,
  fav,
  onFav,
  onAdd,
}: {
  product: ShopProduct
  fav: boolean
  onFav: () => void
  onAdd: (qty: number) => void
}) {
  const [qty, setQty] = useState(1)
  return (
    <div>
      <div className="flex aspect-video items-center justify-center rounded-xl bg-gradient-to-br from-slate-50 to-slate-100 text-7xl">
        {product.image}
      </div>
      <div className="mt-4 flex items-start justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">{product.name}</h2>
          <div className="mt-1 flex items-center gap-1 text-xs text-amber-500">
            <Star size={13} fill="currentColor" />
            <span className="font-semibold">{product.rating}</span>
            <span className="text-slate-300">·</span>
            <span className="text-slate-400">{product.category}</span>
          </div>
        </div>
        <button
          onClick={onFav}
          aria-label="Favorilere ekle"
          className={`flex h-9 w-9 items-center justify-center rounded-full ring-1 transition ${
            fav
              ? 'text-rose-500 ring-rose-200'
              : 'text-slate-400 ring-slate-200 hover:text-rose-500'
          }`}
        >
          <Heart size={18} fill={fav ? 'currentColor' : 'none'} />
        </button>
      </div>
      <p className="mt-2 text-sm text-slate-500">{product.description}</p>
      <div className="mt-3 flex items-end gap-2">
        <span className="text-2xl font-bold text-slate-900">
          {money(product.price)}
        </span>
        {product.old_price && (
          <span className="pb-1 text-sm text-slate-400 line-through">
            {money(product.old_price)}
          </span>
        )}
      </div>
      <div className="mt-5 flex items-center gap-3">
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-2 py-1.5">
          <QtyBtn onClick={() => setQty((q) => Math.max(1, q - 1))}>
            <Minus size={14} />
          </QtyBtn>
          <span className="w-6 text-center font-semibold">{qty}</span>
          <QtyBtn onClick={() => setQty((q) => q + 1)}>
            <Plus size={14} />
          </QtyBtn>
        </div>
        <button
          onClick={() => onAdd(qty)}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
        >
          <ShoppingCart size={16} /> Sepete ekle
        </button>
      </div>
    </div>
  )
}

function Drawer({
  title,
  children,
  onClose,
}: {
  title: string
  children: React.ReactNode
  onClose: () => void
}) {
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-slate-900/40" onClick={onClose} />
      <div className="relative flex w-full max-w-md animate-pop flex-col bg-white p-5 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">{title}</h2>
          <button
            onClick={onClose}
            aria-label="Kapat"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

function Checkout({
  cart,
  onClose,
  onDone,
}: {
  cart: Line[]
  onClose: () => void
  onDone: () => void
}) {
  const toast = useToast()
  const [name, setName] = useState('')
  const [address, setAddress] = useState('')
  const [coupon, setCoupon] = useState('')
  const [applied, setApplied] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [orderNo, setOrderNo] = useState<number | null>(null)

  const subtotal = cart.reduce((s, l) => s + l.qty * l.product.price, 0)
  const c = applied ? COUPONS[applied] : null
  const discount = c ? Math.round(subtotal * c.off) : 0
  const freeShip = subtotal - discount >= FREE_SHIP_OVER || c?.freeShip
  const shipping = cart.length === 0 || freeShip ? 0 : SHIP_FEE
  const total = subtotal - discount + shipping

  const applyCoupon = () => {
    const code = coupon.trim().toUpperCase()
    if (COUPONS[code]) {
      setApplied(code)
      toast({ kind: 'success', title: 'Kupon uygulandı', desc: COUPONS[code].label })
    } else {
      toast({ kind: 'error', title: 'Geçersiz kupon', desc: code })
    }
  }

  const submit = async () => {
    setSaving(true)
    const { data } = await supabase
      .from('shop_orders')
      .insert({
        customer_name: name.trim() || 'Demo Müşteri',
        address: address.trim(),
        total,
        items: cart.map((l) => ({
          name: l.product.name,
          qty: l.qty,
          price: l.product.price,
        })),
      })
      .select('order_no')
      .single()
    setSaving(false)
    setOrderNo(data?.order_no ?? 0)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/40" onClick={onClose} />
      <div className="relative w-full max-w-md animate-pop rounded-2xl bg-white p-6 shadow-2xl">
        {orderNo === null ? (
          <>
            <h2 className="text-lg font-bold text-slate-900">
              Teslimat bilgileri
            </h2>
            <div className="mt-4 space-y-3">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ad Soyad"
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Teslimat adresi"
                rows={2}
                className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    value={coupon}
                    onChange={(e) => setCoupon(e.target.value)}
                    placeholder="Kupon kodu (DEMO10)"
                    className="w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-sm uppercase outline-none focus:border-emerald-500"
                  />
                </div>
                <button
                  onClick={applyCoupon}
                  className="rounded-lg bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-slate-700"
                >
                  Uygula
                </button>
              </div>
            </div>

            <div className="mt-4 space-y-1.5 rounded-xl bg-slate-50 p-4 text-sm">
              <Row k="Ara toplam" v={money(subtotal)} />
              {discount > 0 && (
                <Row k={`İndirim (${applied})`} v={`-${money(discount)}`} green />
              )}
              <Row
                k="Kargo"
                v={shipping === 0 ? 'Ücretsiz' : money(shipping)}
                green={shipping === 0}
              />
              <div className="my-1 border-t border-slate-200" />
              <Row k="Toplam" v={money(total)} bold />
            </div>

            <button
              disabled={saving}
              onClick={submit}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
            >
              {saving && <Loader2 size={16} className="animate-spin" />}
              Siparişi onayla · {money(total)}
            </button>
          </>
        ) : (
          <div className="animate-pop text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
              <PackageCheck className="text-emerald-600" size={30} />
            </div>
            <h2 className="text-xl font-bold text-slate-900">
              Siparişiniz alındı!
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Sipariş No: <span className="font-bold">#{orderNo}</span>
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Tutar: {money(total)} · kapıda ödeme
            </p>
            <button
              onClick={onDone}
              className="mt-5 w-full rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              Alışverişe devam et
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

function Row({
  k,
  v,
  bold,
  green,
}: {
  k: string
  v: string
  bold?: boolean
  green?: boolean
}) {
  return (
    <div className="flex justify-between">
      <span className="text-slate-500">{k}</span>
      <span
        className={`${bold ? 'text-base font-bold text-slate-900' : green ? 'font-medium text-emerald-600' : 'font-medium text-slate-700'}`}
      >
        {v}
      </span>
    </div>
  )
}
