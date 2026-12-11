# Plak Arşivi

**Canlı site:** _Vercel adresi yayına alınınca buraya eklenecek_
**GitHub deposu:** https://github.com/erennkoc/plak-arsivi

**Öğrenci:** Eren Koç, 231401015
**Ders:** CEN303 Web Mobil Programlama, final projesi (bireysel)

---

## Sitenin amacı

Plak Arşivi, ikinci el plak satan küçük bir dükkânın çevrim içi kataloğudur. Raflardaki Türkçe rock, Anadolu rock ve pop plakları kondisyon notu, fiyatı ve raf numarasıyla listelenir. Ziyaretçi arşivde arama ve süzme yapabilir, beğendiği plakları favorilere ayırabilir ve rafta olmayan bir albümü form ile önerebilir.

Site yalnızca HTML, CSS ve JavaScript ile yazıldı. Hiçbir çerçeve ya da kütüphane (Bootstrap, Tailwind, jQuery vb.) kullanılmadı. Yalnızca Google Fonts'tan iki yazı tipi alındı (Alfa Slab One ve Work Sans).

## Sayfalar

| Sayfa | Dosya | Açıklama |
| --- | --- | --- |
| Ana sayfa | `index.html` | Dönen plak (durdurulup çevrilebilir), `data.json`'dan gelen haftanın albümü, on yıllara göre plak sayıları ve kondisyon notlarının açıklaması. |
| Arşiv | `arsiv.html` | Tüm plaklar kart olarak listelenir. Albüm ya da sanatçı adıyla arama, tür ve on yıl süzgeci, sıralama, favorilere ekleme. |
| Favoriler | `favoriler.html` | localStorage'da saklanan favori plakların listesi, toplam fiyatı, tek tek ya da topluca kaldırma. |
| Albüm öner | `iletisim.html` | Doğrulamalı öneri formu. Taslak otomatik kaydedilir, gönderilen öneriler yan tarafta listelenir. |

## Klasör yapısı

```
plak-arsivi/
├── index.html, arsiv.html, favoriler.html, iletisim.html
├── data.json              albüm verisi (19 plak)
├── css/style.css          tek harici stil dosyası
├── js/
│   ├── tema.js            kayıtlı temayı sayfa çizilmeden uygular
│   ├── main.js            ortak kod: menü, gece modu, veri okuma, favoriler
│   ├── anasayfa.js        ana sayfa
│   ├── arsiv.js           arşiv sayfası
│   ├── favoriler.js       favoriler sayfası
│   └── form.js            albüm öner formu
└── img/
    ├── logo.svg, favicon.svg
    ├── kapaklar/          albümler için temsili SVG kapaklar
    └── ekran/             README ekran görüntüleri
```

## Gereksinimlerin karşılandığı yerler

### HTML

| Gereksinim | Nerede |
| --- | --- |
| En az 3 ayrı sayfa | `index.html`, `arsiv.html`, `favoriler.html`, `iletisim.html` (4 sayfa) |
| Tüm sayfalarda ortak gezinme menüsü | Her sayfada `<nav class="ana-menu">`, ör. `index.html`, 25. satır |
| Anlamsal etiketler | `index.html`: `header` 19, `nav` 25, `main` 36, `section` 37, `article` 60, `footer` 87. satır. Arşiv kartları `<article>` olarak oluşturulur: `js/arsiv.js`, 66. satır |
| Meta viewport | Her sayfada, ör. `index.html`, 5. satır |
| Doğrulama nitelikli form | `iletisim.html`, 45. satır: `required` (48), `type="email"` (53), `minlength` (48 ve 88), `min`/`max` (yıl alanı) |
| Görsellerde anlamlı alt metin | Logo: `index.html`, 21. satır. Kapaklar alt metni albüm adı ve sanatçıyla üretilir: `js/main.js`, 22. satır (`kapakAltMetni`), kullanım `js/arsiv.js`, 75. satır |

### CSS

| Gereksinim | Nerede |
| --- | --- |
| Tek harici stil dosyası | `css/style.css` |
| Flexbox | Üst menü `.site-ust`: `css/style.css`, 233. satır (ayrıca form alanları, kart alt satırı) |
| CSS Grid | Arşiv ızgarası `.plak-izgara`: 649. satır. Ana sayfa vitrini `.vitrin`: 332. satır |
| En az iki kırılma noktalı medya sorgusu | Telefon varsayılan; tablet `@media (min-width: 640px)` 936. satır; masaüstü `@media (min-width: 1024px)` 1010. satır |
| Mobilde açılıp kapanan menü | `.ana-menu` ve `.ana-menu.acik`: 283. satır. JS: `js/main.js`, 84. satır |
| CSS değişkenleri (`:root`) | `:root`: 8. satır. Gece modu değişkenleri `:root.gece`: 35. satır |
| Geçiş ve animasyon | Menü geçişi (`transition`) 280. satır. Plağın dönme animasyonu `@keyframes don` 226. satır, `.plak.donuyor` 392. satır. Kartlarda plağın kılıftan çıkması `.kart-kapak::before` 671. satır |
| `:hover` ve `:focus` durumları | `a:hover` 101. satır, `:focus-visible` 106. satır, `input:focus` 592. satır |

### JavaScript: DOM ve olaylar

| Gereksinim | Nerede |
| --- | --- |
| Harici .js dosyası, satır içi olay yok | Tüm kod `js/` klasöründe; HTML'de `onclick` vb. hiçbir satır içi olay yok |
| En az 3 farklı olay (`addEventListener`) | `click` (`js/arsiv.js`, 177 ve 187), `input` (`js/arsiv.js`, 170), `change` (`js/arsiv.js`, 171), `submit` (`js/form.js`, 188), `keydown` (`js/main.js`, 94), `focusout` (`js/form.js`, 237), `storage` (`js/favoriler.js`, 93) |
| JSON verisinden `createElement` ile dinamik öğe | Arşiv kartları `plakKartiOlustur`: `js/arsiv.js`, 63. satır. On yıl ayıraçları `js/anasayfa.js`, 65. satır. Favori satırları `js/favoriler.js` |
| Arama veya filtreleme | `suzVeSirala`: `js/arsiv.js`, 132. satır (metin araması, tür, on yıl, sıralama) |
| `classList` ile görünüm değiştirme | Gece modu `js/main.js`, 123. satır; mobil menü `js/main.js`, 84. satır; plağı çevir/durdur `js/anasayfa.js`, 16. satır |

### JavaScript: veri

| Gereksinim | Nerede |
| --- | --- |
| `fetch` ve `async/await` ile veri | `arsiviGetir`: `js/main.js`, 27-28. satır, `data.json` dosyasını okur |
| Yükleniyor ve hata durumları ekranda | `durumGoster`: `js/main.js`, 57. satır. Kullanım: `js/arsiv.js`, 222 (yükleniyor) ve 235 (hata ve "Tekrar dene" düğmesi) |
| localStorage | Favoriler `js/main.js`, 49. satır; tema tercihi `js/main.js`, 124 ve `js/tema.js`, 6. satır; form taslağı `js/form.js`, 111. satır |

### JavaScript: form

| Gereksinim | Nerede |
| --- | --- |
| Gönderimde JS ile doğrulama (`preventDefault`) | `js/form.js`, 188-189. satır |
| Hata mesajı ilgili alanın yanında | `hatayiGoster`: `js/form.js`, 85. satır; her alanın altında `<p class="alan-hata">` (`iletisim.html`) |
| Başarılı gönderimde geri bildirim | `js/form.js`, 213. satır: form gizlenir, "Öneriniz alındı" kutusu gösterilir |

### Güvenli kodlama

- Kullanıcı girdisi ekrana yalnızca `textContent` ile yazılır (ör. `js/form.js`, 87 ve 213. satır). Projedeki hiçbir JS dosyasında `innerHTML` kullanılmadı.
- API anahtarı gerektiren bir servis kullanılmadı.

### Kod yönetimi

- GitHub deposu: https://github.com/erennkoc/plak-arsivi
- Commit'ler adım adım ve açıklayıcı mesajlarla atıldı (veri, HTML, CSS, her sayfanın JS'i ayrı commit).
- Klasör yapısı `css/`, `js/`, `img/` şeklindedir. Değişken ve fonksiyon adları Türkçe ve açıklayıcıdır (`plakKartiOlustur`, `suzVeSirala`, `favorileriKaydet` gibi).

## Kullanılan veri kaynağı / API

Harici bir API kullanılmadı. Veriler projedeki `data.json` dosyasından `fetch` ve `async/await` ile okunur. Albüm adı, sanatçı ve yıl bilgileri gerçek albümlerdir; kondisyon, fiyat, raf numarası ve açıklama notları dükkân senaryosu için uydurulmuştur.

Not: `fetch` ile yerel `data.json` okumak, dosya doğrudan çift tıklanarak açıldığında tarayıcı güvenliği nedeniyle çalışmayabilir. Yerelde denerken VS Code Live Server eklentisi ya da `python -m http.server` kullanılmalıdır.

## Ekran görüntüleri

### Masaüstü

| Ana sayfa | Arşiv |
| --- | --- |
| ![Ana sayfa, masaüstü](img/ekran/ana-sayfa-masaustu.png) | ![Arşiv, masaüstü](img/ekran/arsiv-masaustu.png) |
| **Favoriler** | **Albüm öner** |
| ![Favoriler, masaüstü](img/ekran/favoriler-masaustu.png) | ![Albüm öner formu, masaüstü](img/ekran/album-oner-masaustu.png) |

Gece modu:

![Arşiv sayfası gece modunda](img/ekran/arsiv-gece-modu.png)

### Telefon

| Ana sayfa | Arşiv | Favoriler | Albüm öner |
| --- | --- | --- | --- |
| ![Ana sayfa, telefon](img/ekran/ana-sayfa-telefon.png) | ![Arşiv, telefon](img/ekran/arsiv-telefon.png) | ![Favoriler, telefon](img/ekran/favoriler-telefon.png) | ![Albüm öner, telefon](img/ekran/album-oner-telefon.png) |

## Yapay zekâ kullanım beyanı

Bu projede yapay zekâ aracı olarak **Claude (Anthropic)** kullanıldı. Ödev metnindeki gereksinimler Claude'a verildi; Claude sayfaların HTML yapısını, `css/style.css` dosyasını, `js/` klasöründeki tüm JavaScript dosyalarını, `data.json` verisini, `img/kapaklar/` içindeki temsili SVG kapakları ve bu README'yi hazırladı. Ekran görüntüleri de Claude tarafından tarayıcıda otomatik alındı. Konu seçimi (plak dükkânı arşivi), yayın platformu ve teslim kararları bana aittir. Kodun tamamını okudum ve her bölümün ne yaptığını açıklayabilirim.

Hazır şablon ya da başka bir projeden kod kopyalanmadı.

Kapak görselleri gerçek albüm kapakları değildir; telif haklarına saygı için her albüme özel soyut desenler çizildi.
