import { useEffect, useState } from 'react'
import {
  UtensilsCrossed,
  ArrowLeft,
  QrCode,
  ChefHat,
  MapPin,
  Phone,
  Clock,
  Star,
  Leaf,
  Flame,
  Award,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { money } from '../../lib/format'
import BackToDemos from '../../site/BackToDemos'
import type { MenuCategory, MenuItem, MenuTable } from '../../lib/types'
import CustomerMenu from './CustomerMenu'
import Kitchen from './Kitchen'

const BRAND = 'Sofra'
const HOURS = [
  ['Hafta içi', '11:00 – 23:00'],
  ['Hafta sonu', '10:00 – 00:00'],
]

export default function MenuDemo() {
  const [view, setView] = useState<'site' | 'order' | 'kitchen'>('site')
  const [cats, setCats] = useState<MenuCategory[]>([])
  const [items, setItems] = useState<MenuItem[]>([])
  const [tables, setTables] = useState<MenuTable[]>([])

  useEffect(() => {
    supabase.from('menu_categories').select('*').order('sort').then(({ data }) => setCats(data ?? []))
    supabase.from('menu_items').select('*').order('sort').then(({ data }) => setItems(data ?? []))
    supabase.from('menu_tables').select('*').order('sort').then(({ data }) => setTables(data ?? []))
  }, [])

  if (view === 'order') {
    return (
      <div className="min-h-screen bg-slate-50">
        <BackToDemos />
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
            <button onClick={() => setView('site')} className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-900">
              <ArrowLeft size={16} /> Siteye dön
            </button>
            <div className="h-5 w-px bg-slate-200" />
            <span className="flex items-center gap-2 text-[15px] font-semibold text-slate-900">
              <QrCode size={16} className="text-orange-600" /> {BRAND} · Sipariş
            </span>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6">
          <CustomerMenu cats={cats} items={items} tables={tables} />
        </main>
      </div>
    )
  }

  if (view === 'kitchen') {
    return (
      <div className="min-h-screen bg-slate-50">
        <BackToDemos />
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
            <button onClick={() => setView('site')} className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-900">
              <ArrowLeft size={16} /> Siteye dön
            </button>
            <div className="h-5 w-px bg-slate-200" />
            <span className="flex items-center gap-2 text-[15px] font-semibold text-slate-900">
              <ChefHat size={16} className="text-orange-600" /> {BRAND} · Mutfak Ekranı
            </span>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6">
          <Kitchen />
        </main>
      </div>
    )
  }

  const featured = items.slice(0, 3)

  return (
    <div className="min-h-screen bg-[#faf7f2]">
      <BackToDemos />

      {/* NAVBAR */}
      <header className="sticky top-0 z-40 border-b border-orange-100 bg-[#faf7f2]/90 backdrop-blur">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
          <a href="#top" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-rose-500 text-white">
              <UtensilsCrossed size={18} />
            </span>
            <span className="font-serif text-xl font-bold tracking-tight text-slate-900">{BRAND}</span>
          </a>
          <div className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
            <a href="#hakkimizda" className="hover:text-slate-900">Hakkımızda</a>
            <a href="#menu" className="hover:text-slate-900">Menü</a>
            <a href="#iletisim" className="hover:text-slate-900">İletişim</a>
          </div>
          <button onClick={() => setView('order')} className="flex items-center gap-2 rounded-full bg-orange-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-700">
            <QrCode size={15} /> Sipariş Ver
          </button>
        </nav>
      </header>

      {/* HERO */}
      <section id="top" className="relative overflow-hidden bg-slate-950 text-white">
        <div className="pointer-events-none absolute inset-0 opacity-40" style={{ background: 'radial-gradient(60% 70% at 70% 20%, rgba(249,115,22,0.5), transparent), radial-gradient(50% 50% at 15% 90%, rgba(244,63,94,0.4), transparent)' }} />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-20 md:grid-cols-2 md:py-28">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-orange-200">
              <Award size={13} /> Şehrin en sevilen lezzetleri
            </div>
            <h1 className="font-serif text-4xl font-bold leading-[1.1] sm:text-6xl">
              Sofranıza <span className="text-orange-400">lezzet</span> katıyoruz
            </h1>
            <p className="mt-5 max-w-md text-lg text-slate-300">
              Taze malzemeler, usta eller. Masanızdaki QR kodu okutun, garson
              beklemeden sipariş verin — mutfağımız anında hazırlamaya başlasın.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button onClick={() => setView('order')} className="flex items-center gap-2 rounded-full bg-orange-600 px-7 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-orange-700">
                <QrCode size={16} /> QR ile Sipariş Ver
              </button>
              <a href="#menu" className="rounded-full border border-white/20 px-7 py-3 text-sm font-semibold text-white transition hover:bg-white/10">
                Menüyü İncele
              </a>
            </div>
            <div className="mt-8 flex items-center gap-2 text-sm text-slate-400">
              <div className="flex text-amber-400">{Array.from({ length: 5 }).map((_, i) => (<Star key={i} size={15} fill="currentColor" />))}</div>
              4.8/5 · 3.400+ değerlendirme
            </div>
          </div>
          <div className="hidden md:block">
            <div className="mx-auto flex aspect-square max-w-sm items-center justify-center rounded-[2rem] bg-gradient-to-br from-orange-500/20 to-rose-500/10 text-[10rem] ring-1 ring-white/10">🍽️</div>
          </div>
        </div>
      </section>

      {/* HAKKIMIZDA */}
      <section id="hakkimizda" className="mx-auto max-w-6xl px-4 py-16 md:py-24">
        <div className="grid items-center gap-10 md:grid-cols-2">
          <div className="flex justify-center gap-3">
            {['👨‍🍳', '🍲', '🥗'].map((e, i) => (
              <div key={e} className={`flex h-32 w-28 items-center justify-center rounded-3xl bg-white text-6xl shadow-sm ${i === 1 ? 'mt-8' : ''}`}>{e}</div>
            ))}
          </div>
          <div>
            <div className="text-sm font-bold uppercase tracking-wide text-orange-600">Hakkımızda</div>
            <h2 className="mt-2 font-serif text-3xl font-bold text-slate-900 sm:text-4xl">2005'ten beri aynı lezzet</h2>
            <p className="mt-4 text-slate-600">
              Ailemizden gelen tariflerle, her tabağı özenle hazırlıyoruz. Yerel
              üreticilerden temin ettiğimiz taze malzemeler ve deneyimli mutfak
              ekibimizle, her ziyaretinizde aynı kaliteyi sunmayı hedefliyoruz.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {[
                { icon: <Leaf size={15} className="text-emerald-600" />, t: 'Taze & Yerel' },
                { icon: <Flame size={15} className="text-orange-600" />, t: 'Günlük Pişirme' },
                { icon: <Award size={15} className="text-amber-600" />, t: 'Ödüllü Mutfak' },
              ].map((b) => (
                <span key={b.t} className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-sm">
                  {b.icon} {b.t}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ÖNE ÇIKANLAR */}
      {featured.length > 0 && (
        <section className="bg-white py-16">
          <div className="mx-auto max-w-6xl px-4">
            <div className="mx-auto max-w-2xl text-center">
              <div className="text-sm font-bold uppercase tracking-wide text-orange-600">Şefin Önerisi</div>
              <h2 className="mt-2 font-serif text-3xl font-bold text-slate-900">Öne çıkan lezzetler</h2>
            </div>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {featured.map((it) => (
                <div key={it.id} className="overflow-hidden rounded-2xl border border-slate-100 bg-[#faf7f2] shadow-sm">
                  <div className="flex aspect-video items-center justify-center bg-gradient-to-br from-orange-100 to-rose-100 text-7xl">{it.image}</div>
                  <div className="p-5">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-slate-900">{it.name}</h3>
                      <span className="font-bold text-orange-600">{money(it.price)}</span>
                    </div>
                    <p className="mt-1 text-sm text-slate-500">{it.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* MENÜ ÖNİZLEME */}
      <section id="menu" className="mx-auto max-w-4xl px-4 py-16 md:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <div className="text-sm font-bold uppercase tracking-wide text-orange-600">Menümüz</div>
          <h2 className="mt-2 font-serif text-3xl font-bold text-slate-900 sm:text-4xl">Bugün ne yesek?</h2>
          <p className="mt-3 text-slate-500">Sipariş vermek için masanızdaki QR'ı okutun ya da aşağıdaki butonu kullanın.</p>
        </div>
        <div className="mt-10 space-y-10">
          {cats.map((c) => (
            <div key={c.id}>
              <h3 className="mb-4 flex items-center gap-2 font-serif text-2xl font-bold text-slate-900">
                <span>{c.emoji}</span> {c.name}
              </h3>
              <div className="space-y-1">
                {items.filter((i) => i.category_id === c.id).map((it) => (
                  <div key={it.id} className="flex items-baseline gap-3 py-2">
                    <span className="text-xl">{it.image}</span>
                    <span className="font-semibold text-slate-900">{it.name}</span>
                    <span className="mx-2 flex-1 border-b border-dashed border-slate-200" />
                    <span className="font-bold text-slate-700">{money(it.price)}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-12 text-center">
          <button onClick={() => setView('order')} className="inline-flex items-center gap-2 rounded-full bg-orange-600 px-8 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:bg-orange-700">
            <QrCode size={17} /> Sipariş Vermeye Başla
          </button>
        </div>
      </section>

      {/* İLETİŞİM */}
      <section id="iletisim" className="bg-white py-16">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 md:grid-cols-2">
          <div>
            <div className="text-sm font-bold uppercase tracking-wide text-orange-600">İletişim</div>
            <h2 className="mt-2 font-serif text-3xl font-bold text-slate-900">Bizi ziyaret edin</h2>
            <div className="mt-6 space-y-4 text-sm">
              <div className="flex items-center gap-3 text-slate-600">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600"><MapPin size={18} /></span>
                Cumhuriyet Cad. No:78, Beşiktaş / İstanbul
              </div>
              <div className="flex items-center gap-3 text-slate-600">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600"><Phone size={18} /></span>
                0212 345 67 89
              </div>
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-[#faf7f2] p-6">
            <h3 className="flex items-center gap-2 font-bold text-slate-900"><Clock size={18} className="text-orange-600" /> Çalışma Saatleri</h3>
            <div className="mt-4 space-y-2">
              {HOURS.map(([d, h]) => (
                <div key={d} className="flex justify-between border-b border-slate-200 py-2 text-sm last:border-0">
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
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-rose-500 text-white"><UtensilsCrossed size={18} /></span>
            <span className="font-serif text-xl font-bold text-white">{BRAND}</span>
          </div>
          <p className="text-sm text-slate-400">© {new Date().getFullYear()} {BRAND} Restoran · Afiyet olsun</p>
          <button onClick={() => setView('kitchen')} className="text-sm font-medium text-slate-400 underline-offset-4 transition hover:text-white hover:underline">
            Mutfak / İşletme Girişi →
          </button>
        </div>
      </footer>
    </div>
  )
}
