import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Search,
  Heart,
  MapPin,
  Maximize,
  BedDouble,
  Building2,
  Star,
  X,
  Loader2,
  Send,
  ArrowUpDown,
  ArrowLeft,
  Home,
  Phone,
  Handshake,
  KeyRound,
  Inbox,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { money, agoLabel } from '../../lib/format'
import { usePersistedState } from '../../lib/usePersistedState'
import { useToast } from '../../components/Toast'
import BackToDemos from '../../site/BackToDemos'
import type { EstateListing } from '../../lib/types'

const BRAND = 'Anahtar Emlak'

type Sort = 'new' | 'price-asc' | 'price-desc'
type Lead = {
  id: string
  name: string
  phone: string
  message: string
  created_at: string
  estate_listings: { title: string } | null
}

const CATS: { key: string; label: string }[] = [
  { key: 'all', label: 'Tümü' },
  { key: 'apartment', label: 'Daire' },
  { key: 'house', label: 'Ev / Villa' },
  { key: 'office', label: 'Ofis' },
  { key: 'commercial', label: 'Dükkan' },
  { key: 'land', label: 'Arsa' },
  { key: 'car', label: 'Araç' },
]
const catLabel = (k: string) => CATS.find((c) => c.key === k)?.label ?? k

export default function EstateDemo() {
  const [listings, setListings] = useState<EstateListing[]>([])
  const [favs, setFavs] = usePersistedState<string[]>('estate.favs', [])
  const [type, setType] = useState<'all' | 'sale' | 'rent'>('all')
  const [cat, setCat] = useState('all')
  const [city, setCity] = useState('all')
  const [q, setQ] = useState('')
  const [sort, setSort] = useState<Sort>('new')
  const [onlyFavs, setOnlyFavs] = useState(false)
  const [detail, setDetail] = useState<EstateListing | null>(null)
  const [view, setView] = useState<'site' | 'leads'>('site')

  useEffect(() => {
    supabase
      .from('estate_listings')
      .select('*')
      .order('featured', { ascending: false })
      .order('created_at', { ascending: false })
      .then(({ data }) => setListings(data ?? []))
  }, [])

  const cities = useMemo(
    () => ['all', ...Array.from(new Set(listings.map((l) => l.city)))],
    [listings]
  )

  const shown = useMemo(() => {
    let list = listings.filter(
      (l) =>
        (type === 'all' || l.listing_type === type) &&
        (cat === 'all' || l.category === cat) &&
        (city === 'all' || l.city === city) &&
        (!onlyFavs || favs.includes(l.id)) &&
        `${l.title} ${l.city} ${l.district}`
          .toLowerCase()
          .includes(q.toLowerCase())
    )
    list = [...list].sort((a, b) => {
      if (sort === 'price-asc') return a.price - b.price
      if (sort === 'price-desc') return b.price - a.price
      return 0 // 'new' already ordered from query
    })
    return list
  }, [listings, type, cat, city, onlyFavs, favs, q, sort])

  const toggleFav = (id: string) =>
    setFavs((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]))

  const featured = listings.filter((l) => l.featured).slice(0, 3)

  if (view === 'leads') {
    return <LeadsPanel onBack={() => setView('site')} />
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <BackToDemos />

      {/* NAVBAR */}
      <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/95 backdrop-blur">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
          <a href="#top" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-600 to-indigo-600 text-white">
              <KeyRound size={18} />
            </span>
            <span className="text-lg font-bold tracking-tight text-slate-900">{BRAND}</span>
          </a>
          <div className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
            <a href="#ilanlar" className="hover:text-slate-900">İlanlar</a>
            <a href="#hizmetler" className="hover:text-slate-900">Hizmetler</a>
            <a href="#iletisim" className="hover:text-slate-900">İletişim</a>
          </div>
          <a href="tel:02121234567" className="flex items-center gap-2 rounded-full bg-sky-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-700">
            <Phone size={15} /> <span className="hidden sm:inline">0212 123 45 67</span>
          </a>
        </nav>
      </header>

      {/* HERO with search */}
      <section id="top" className="relative overflow-hidden bg-slate-950 text-white">
        <div className="pointer-events-none absolute inset-0 opacity-40" style={{ background: 'radial-gradient(60% 70% at 75% 15%, rgba(56,189,248,0.45), transparent), radial-gradient(50% 50% at 15% 90%, rgba(99,102,241,0.4), transparent)' }} />
        <div className="relative mx-auto max-w-6xl px-4 py-20 text-center md:py-28">
          <h1 className="mx-auto max-w-3xl font-serif text-4xl font-bold leading-tight sm:text-6xl">
            Hayalinizdeki mülkü <span className="text-sky-400">birlikte</span> bulalım
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-slate-300">
            Satılık ve kiralık binlerce ilan. Güvenilir danışmanlık, şeffaf süreç.
          </p>

          {/* search card */}
          <div className="mx-auto mt-8 max-w-2xl rounded-2xl bg-white p-2 shadow-2xl">
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="flex gap-1 rounded-xl bg-slate-100 p-1">
                {[
                  { k: 'all', l: 'Tümü' },
                  { k: 'sale', l: 'Satılık' },
                  { k: 'rent', l: 'Kiralık' },
                ].map((t) => (
                  <button
                    key={t.k}
                    onClick={() => setType(t.k as typeof type)}
                    className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                      type === t.k ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
                    }`}
                  >
                    {t.l}
                  </button>
                ))}
              </div>
              <div className="relative flex-1">
                <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="İl, ilçe veya anahtar kelime..."
                  className="w-full rounded-xl border-0 bg-slate-50 py-3 pl-10 pr-3 text-sm text-slate-900 outline-none focus:bg-white focus:ring-2 focus:ring-sky-500"
                />
              </div>
              <a href="#ilanlar" className="flex items-center justify-center rounded-xl bg-sky-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-sky-700">
                Ara
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED */}
      {featured.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-14">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <div className="text-sm font-bold uppercase tracking-wide text-sky-600">Öne Çıkanlar</div>
              <h2 className="mt-1 font-serif text-2xl font-bold text-slate-900 sm:text-3xl">Vitrindeki ilanlar</h2>
            </div>
            <a href="#ilanlar" className="text-sm font-semibold text-sky-600 hover:underline">Tümünü gör →</a>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {featured.map((l) => (
              <button key={l.id} onClick={() => setDetail(l)} className="group overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-sm transition hover:shadow-lg">
                <div className="flex aspect-[16/10] items-center justify-center bg-gradient-to-br from-sky-100 to-indigo-200 text-7xl">{l.emoji}</div>
                <div className="p-4">
                  <div className="flex items-center gap-1 text-xs text-slate-400"><MapPin size={12} /> {l.district}, {l.city}</div>
                  <div className="mt-1 font-bold text-slate-900">{l.title}</div>
                  <div className="mt-2 text-lg font-bold text-sky-600">{money(l.price)}{l.listing_type === 'rent' && <span className="text-sm font-normal text-slate-400"> /ay</span>}</div>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      <main id="ilanlar" className="mx-auto max-w-6xl scroll-mt-16 px-4 py-6">
        <h2 className="mb-4 font-serif text-2xl font-bold text-slate-900">Tüm İlanlar</h2>
      {/* type segment */}
      <div className="mb-4 flex gap-1 rounded-xl bg-slate-100 p-1">
        {[
          { k: 'all', l: 'Tümü' },
          { k: 'sale', l: 'Satılık' },
          { k: 'rent', l: 'Kiralık' },
        ].map((t) => (
          <button
            key={t.k}
            onClick={() => setType(t.k as typeof type)}
            className={`flex-1 rounded-lg py-2 text-sm font-semibold transition ${
              type === t.k
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            {t.l}
          </button>
        ))}
      </div>

      {/* toolbar */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="İlan, il veya ilçe ara..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-sky-500"
          />
        </div>
        <select
          value={city}
          onChange={(e) => setCity(e.target.value)}
          aria-label="Şehir"
          className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-sky-500"
        >
          {cities.map((c) => (
            <option key={c} value={c}>
              {c === 'all' ? 'Tüm şehirler' : c}
            </option>
          ))}
        </select>
        <div className="relative">
          <ArrowUpDown
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            aria-label="Sıralama"
            className="appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-8 text-sm outline-none focus:border-sky-500"
          >
            <option value="new">En yeni</option>
            <option value="price-asc">Fiyat: Artan</option>
            <option value="price-desc">Fiyat: Azalan</option>
          </select>
        </div>
        <button
          onClick={() => setOnlyFavs((v) => !v)}
          aria-label="Favoriler"
          className={`flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
            onlyFavs
              ? 'bg-rose-50 text-rose-600 ring-1 ring-rose-200'
              : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:ring-slate-300'
          }`}
        >
          <Heart size={16} fill={onlyFavs ? 'currentColor' : 'none'} />
          {favs.length > 0 && favs.length}
        </button>
      </div>

      {/* category chips */}
      <div className="mb-5 flex gap-2 overflow-x-auto thin-scroll pb-1">
        {CATS.map((c) => (
          <button
            key={c.key}
            onClick={() => setCat(c.key)}
            className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition ${
              cat === c.key
                ? 'bg-sky-600 text-white'
                : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:ring-slate-300'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="mb-3 text-sm text-slate-400">{shown.length} ilan</div>

      {/* grid */}
      {shown.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center text-sm text-slate-400">
          Bu filtrede ilan bulunamadı.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((l) => (
            <div
              key={l.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
            >
              <button
                onClick={() => setDetail(l)}
                className="relative flex aspect-[4/3] items-center justify-center bg-gradient-to-br from-sky-50 to-indigo-100 text-7xl"
              >
                {l.emoji}
                <span
                  className={`absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white ${
                    l.listing_type === 'sale' ? 'bg-indigo-600' : 'bg-emerald-600'
                  }`}
                >
                  {l.listing_type === 'sale' ? 'Satılık' : 'Kiralık'}
                </span>
                {l.featured && (
                  <span className="absolute right-12 top-3 flex items-center gap-1 rounded-full bg-amber-400 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                    <Star size={10} fill="currentColor" /> Öne çıkan
                  </span>
                )}
                <span
                  onClick={(e) => {
                    e.stopPropagation()
                    toggleFav(l.id)
                  }}
                  className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-400 shadow-sm transition hover:text-rose-500"
                >
                  <Heart
                    size={16}
                    className={favs.includes(l.id) ? 'text-rose-500' : ''}
                    fill={favs.includes(l.id) ? 'currentColor' : 'none'}
                  />
                </span>
              </button>
              <div className="flex flex-1 flex-col p-4">
                <h3 className="font-bold leading-tight text-slate-900">
                  {l.title}
                </h3>
                <div className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                  <MapPin size={12} /> {l.district}, {l.city}
                </div>
                <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-500">
                  {l.rooms && (
                    <span className="flex items-center gap-1">
                      <BedDouble size={13} /> {l.rooms}
                    </span>
                  )}
                  {l.area_m2 > 0 && (
                    <span className="flex items-center gap-1">
                      <Maximize size={13} /> {l.area_m2} m²
                    </span>
                  )}
                  {l.floor && l.floor !== '-' && (
                    <span className="flex items-center gap-1">
                      <Building2 size={13} /> {l.floor}
                    </span>
                  )}
                </div>
                <div className="mt-4 flex items-end justify-between border-t border-slate-100 pt-3">
                  <span className="text-lg font-bold text-sky-600">
                    {money(l.price)}
                    {l.listing_type === 'rent' && (
                      <span className="text-sm font-normal text-slate-400">
                        {' '}
                        /ay
                      </span>
                    )}
                  </span>
                  <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">
                    {catLabel(l.category)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {detail && (
        <Detail
          listing={detail}
          fav={favs.includes(detail.id)}
          onFav={() => toggleFav(detail.id)}
          onClose={() => setDetail(null)}
        />
      )}
      </main>

      {/* HİZMETLER */}
      <section id="hizmetler" className="bg-white py-16">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mx-auto max-w-2xl text-center">
            <div className="text-sm font-bold uppercase tracking-wide text-sky-600">Neden Biz</div>
            <h2 className="mt-2 font-serif text-3xl font-bold text-slate-900">Uçtan uca gayrimenkul çözümü</h2>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              { icon: <Home className="text-sky-600" />, t: 'Geniş Portföy', d: 'Satılık ve kiralık binlerce güncel ilan tek çatı altında.' },
              { icon: <Handshake className="text-sky-600" />, t: 'Güvenilir Danışmanlık', d: 'Alım-satım ve kiralama sürecinde uzman desteği.' },
              { icon: <KeyRound className="text-sky-600" />, t: 'Şeffaf Süreç', d: 'Ekspertiz, tapu ve sözleşme işlemlerinde yanınızdayız.' },
            ].map((f) => (
              <div key={f.t} className="rounded-2xl border border-slate-200 p-6 shadow-sm">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sky-50">{f.icon}</div>
                <h3 className="mt-4 font-bold text-slate-900">{f.t}</h3>
                <p className="mt-1 text-sm text-slate-500">{f.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer id="iletisim" className="bg-slate-950 text-slate-300">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-10 sm:flex-row">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-600 to-indigo-600 text-white"><KeyRound size={18} /></span>
            <span className="text-lg font-bold text-white">{BRAND}</span>
          </div>
          <p className="text-sm text-slate-400">Bağdat Cad. No:200, Kadıköy / İstanbul · 0212 123 45 67</p>
          <button onClick={() => setView('leads')} className="text-sm font-medium text-slate-400 underline-offset-4 transition hover:text-white hover:underline">
            Danışman Girişi →
          </button>
        </div>
      </footer>
    </div>
  )
}

/* ---------------- Danışman Paneli: gelen talepler ---------------- */
function LeadsPanel({ onBack }: { onBack: () => void }) {
  const [leads, setLeads] = useState<Lead[]>([])

  const load = useCallback(async () => {
    const { data } = await supabase
      .from('estate_leads')
      .select('id,name,phone,message,created_at, estate_listings(title)')
      .order('created_at', { ascending: false })
    setLeads((data as unknown as Lead[]) ?? [])
  }, [])

  useEffect(() => {
    load()
    const ch = supabase
      .channel('estate-leads')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'estate_leads' }, () => load())
      .subscribe()
    return () => {
      supabase.removeChannel(ch)
    }
  }, [load])

  return (
    <div className="min-h-screen bg-slate-50">
      <BackToDemos />
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center gap-3 px-4 py-3">
          <button onClick={onBack} className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-900">
            <ArrowLeft size={16} /> Siteye dön
          </button>
          <div className="h-5 w-px bg-slate-200" />
          <KeyRound size={18} className="text-sky-600" />
          <h1 className="text-[15px] font-semibold text-slate-900">{BRAND} · Danışman Paneli</h1>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-4 py-6">
        <div className="mb-4 flex items-center gap-2 rounded-xl bg-sky-50 px-4 py-2.5 text-sm text-sky-700">
          <Inbox size={16} /> Gelen talepler canlı düşer · toplam {leads.length}
        </div>
        {leads.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center text-sm text-slate-400">
            Henüz talep yok. Bir ilan detayından "Mesaj gönder" ile talep oluşturun.
          </div>
        ) : (
          <div className="space-y-3">
            {leads.map((l) => (
              <div key={l.id} className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sky-100 text-sm font-bold text-sky-700">
                  {l.name.slice(0, 1).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2">
                    <span className="font-semibold text-slate-900">{l.name}</span>
                    {l.phone && <span className="text-xs text-slate-400">{l.phone}</span>}
                    <span className="text-xs text-slate-300">· {agoLabel(l.created_at)}</span>
                  </div>
                  <div className="mt-0.5 text-xs font-medium text-sky-600">
                    {l.estate_listings?.title ?? 'İlan'}
                  </div>
                  <p className="mt-1 text-sm text-slate-600">{l.message}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

function Detail({
  listing,
  fav,
  onFav,
  onClose,
}: {
  listing: EstateListing
  fav: boolean
  onFav: () => void
  onClose: () => void
}) {
  const toast = useToast()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState(
    `${listing.title} ilanı hakkında bilgi almak istiyorum.`
  )
  const [saving, setSaving] = useState(false)
  const [sent, setSent] = useState(false)

  const send = async () => {
    if (name.trim().length < 2) return
    setSaving(true)
    await supabase.from('estate_leads').insert({
      listing_id: listing.id,
      name: name.trim(),
      phone: phone.trim(),
      message: message.trim(),
    })
    setSaving(false)
    setSent(true)
    toast({
      kind: 'success',
      title: 'Talebiniz iletildi',
      desc: 'Emlak danışmanı en kısa sürede dönecek.',
    })
  }

  const specs: [string, string][] = [
    ['İlan tipi', listing.listing_type === 'sale' ? 'Satılık' : 'Kiralık'],
    ['Kategori', catLabel(listing.category)],
    ['Konum', `${listing.district}, ${listing.city}`],
    ...(listing.rooms ? ([['Oda', listing.rooms]] as [string, string][]) : []),
    ...(listing.area_m2 > 0
      ? ([['Alan', `${listing.area_m2} m²`]] as [string, string][])
      : []),
    ...(listing.floor && listing.floor !== '-'
      ? ([['Kat', listing.floor]] as [string, string][])
      : []),
    ...(listing.age != null
      ? ([['Yaş', `${listing.age}`]] as [string, string][])
      : []),
  ]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/40" onClick={onClose} />
      <div className="relative flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="relative flex h-44 shrink-0 items-center justify-center bg-gradient-to-br from-sky-100 to-indigo-200 text-8xl">
          {listing.emoji}
          <button
            onClick={onClose}
            aria-label="Kapat"
            className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-500 shadow hover:bg-white"
          >
            <X size={18} />
          </button>
          <button
            onClick={onFav}
            aria-label="Favori"
            className="absolute right-[3.25rem] top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-400 shadow hover:text-rose-500"
          >
            <Heart size={16} fill={fav ? 'currentColor' : 'none'} className={fav ? 'text-rose-500' : ''} />
          </button>
        </div>

        <div className="thin-scroll overflow-y-auto p-5">
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900">{listing.title}</h2>
            <span className="whitespace-nowrap text-lg font-bold text-sky-600">
              {money(listing.price)}
              {listing.listing_type === 'rent' && (
                <span className="text-sm font-normal text-slate-400"> /ay</span>
              )}
            </span>
          </div>
          <div className="mt-1 flex items-center gap-1 text-sm text-slate-400">
            <MapPin size={14} /> {listing.district}, {listing.city}
          </div>

          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            {listing.description}
          </p>

          <div className="mt-4 grid grid-cols-2 gap-2">
            {specs.map(([k, v]) => (
              <div key={k} className="rounded-xl bg-slate-50 px-3 py-2">
                <div className="text-[11px] text-slate-400">{k}</div>
                <div className="text-sm font-semibold text-slate-800">{v}</div>
              </div>
            ))}
          </div>

          {/* contact form */}
          <div className="mt-5 rounded-xl border border-slate-200 p-4">
            {sent ? (
              <div className="py-4 text-center">
                <div className="text-sm font-semibold text-emerald-600">
                  ✓ Talebiniz danışmana iletildi
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Bu bir demodur — gerçek veri saklanmaz.
                </p>
              </div>
            ) : (
              <>
                <h3 className="mb-3 text-sm font-semibold text-slate-900">
                  Danışmana ulaşın
                </h3>
                <div className="space-y-2">
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Adınız"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-sky-500"
                  />
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Telefon"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-sky-500"
                  />
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={2}
                    placeholder="Mesajınız"
                    aria-label="Mesajınız"
                    className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-sky-500"
                  />
                  <button
                    disabled={saving || name.trim().length < 2}
                    onClick={send}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-600 py-2.5 text-sm font-semibold text-white transition enabled:hover:bg-sky-700 disabled:opacity-40"
                  >
                    {saving ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Send size={15} />
                    )}
                    Mesaj gönder
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
