# SaaS Demolar

İşletmelere satış sunumunda gösterilmek üzere hazırlanmış, **canlı ve etkileşimli** SaaS demolarının toplandığı vitrin. Tamamen çalışır durumda — gerçek bir backend (Supabase) üzerinde veri oluşturur, ama üretim verisi tutmaz (demo amaçlı).

Her demo, tek başına bir **gerçek işletme web sitesi** gibi tasarlanmıştır: kendi navbar'ı, hero'su, tanıtım bölümleri ve footer'ı vardır. İşletmenin arka ofisi (salon paneli, mutfak ekranı, danışman kutusu vb.) footer'daki diskret **"İşletme Girişi"** bağlantısından açılır. Sol alttaki yüzen **"Tüm Demolar"** butonu vitrine döndürür.

## Demolar

| Demo | Yol | İçerik |
|------|-----|--------|
| 💈 **Salon Randevu** | `/salon` | Hizmet → uzman → tarih/saat ile randevu; salon paneli (bugün/yaklaşan/geçmiş, arama, personel filtresi) **canlı** takip eder. |
| 🏥 **Klinik Randevu** | `/klinik` | Bölüm → hekim akışı, şikayet notu; klinik panelinde hasta takibi ve durum yönetimi. |
| 🛍️ **E-Ticaret** | `/shop` | Vitrin, favoriler, sepet, hızlı bakış, sıralama, **kupon** (`DEMO10`, `KARGO`) + ücretsiz kargo barajı. |
| 🏘️ **Emlak & Araç Portalı** | `/emlak` | Satılık/kiralık ilan vitrini, gelişmiş filtreler, favoriler, ilan detayı + danışmana talep formu. |
| 🍽️ **QR Menü & Masa Sipariş** | `/menu` | QR ile sipariş; **mutfak ekranı** (Yeni → Hazırlanıyor → Hazır, süre/aciliyet), garson çağır & hesap iste. |
| 📊 **İşletme Yönetim Paneli** | `/panel` | Tüm kanallardan **gerçek zamanlı** ciro/sipariş/randevu KPI'ları, grafikler ve anlık hareket akışı. |

Canlılık **Supabase Realtime** ile sağlanır — iki sekmeyi (ör. müşteri menüsü + mutfak ekranı, veya herhangi bir demo + yönetim paneli) yan yana açıp deneyin. Sepet/favori/masa durumu **localStorage** ile sekme değişiminde ve yenilemede korunur.

## Teknolojiler

- **Vite + React 19 + TypeScript**
- **Tailwind CSS v4**
- **Supabase** (Postgres + Realtime, publishable/anon key ile)
- **React Router**

## Geliştirme

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # üretim derlemesi (dist/)
npm run preview  # derlemeyi yerelde önizle
```

## Ortam Değişkenleri

`.env` (opsiyonel — değerler `src/lib/supabase.ts` içinde fallback olarak da gömülü, o yüzden env olmadan da çalışır):

```
VITE_SUPABASE_URL=https://wdxfkhuuiqianutbwimt.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_...
```

Anon/publishable key istemciye gitmek için tasarlanmıştır, gizli değildir. Katalog tabloları (ürünler, menü, hizmetler) RLS ile **salt-okunurdur**; ziyaretçiler yalnızca sipariş/randevu ekleyebilir, seed veriyi silemez/değiştiremez.

## Vercel'e Deploy

1. Repoyu GitHub'a push edin.
2. Vercel'de **New Project → import** edin. Framework otomatik "Vite" algılanır.
   - Build command: `npm run build`
   - Output directory: `dist`
3. (Opsiyonel) Environment Variables kısmına `VITE_SUPABASE_URL` ve `VITE_SUPABASE_ANON_KEY` ekleyin.
4. Deploy. `vercel.json` içindeki rewrite, SPA yönlendirmelerini (`/salon`, `/shop`, `/menu` yenilendiğinde) çözer.

## Supabase Şeması

Tablolar `saas-demos` projesinde:
`salon_services`, `salon_staff`, `salon_appointments`,
`shop_products`, `shop_orders`,
`menu_categories`, `menu_items`, `menu_tables`, `menu_orders`, `menu_order_items`, `menu_service_requests`,
`estate_listings`, `estate_leads`,
`clinic_departments`, `clinic_doctors`, `clinic_appointments`.

Yönetim paneli (`/panel`) demoların ortak tablolarından canlı veri toplar; portföy dolu görünsün diye son ~14 güne yayılmış örnek geçmiş veri seed edilmiştir.
