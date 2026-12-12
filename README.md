# Plak Arşivi

**Canlı site:** _Vercel adresi yayına alınınca buraya eklenecek_
**GitHub deposu:** https://github.com/erennkoc/plak-arsivi

**Öğrenci:** Eren Koç, 231401015
**Ders:** CEN303 Web Mobil Programlama, final projesi (bireysel)

---

## Sitenin amacı

Plak Arşivi, ikinci el plak satan küçük bir dükkânın çevrim içi kataloğudur. Kasadaki Türkçe rock, Anadolu rock ve pop plakları dört üzerinden durum puanı (●●●○), fiyatı ve raf numarasıyla listelenir. Ziyaretçi arşivde plak kasasını karıştırır gibi kılıfların üzerinden geçer; seçtiği plak "pikaba konur" ve bilgileri görünür. Beğendiği plakları favorilere ayırabilir, kasada olmayan bir albümü form ile önerebilir.

Site yalnızca HTML, CSS ve JavaScript ile yazıldı. Hiçbir çerçeve ya da kütüphane (Bootstrap, Tailwind, jQuery vb.) kullanılmadı. Yalnızca Google Fonts'tan iki yazı tipi alındı (Shrikhand ve Archivo).

## Sayfalar

| Sayfa | Dosya | Açıklama |
| --- | --- | --- |
| Ana sayfa | `index.html` | Üstte fiyatlarıyla kayan bir "kasada" şeridi, yanında kılıfından çıkan bir plak fotoğrafı. Dükkândan bir fotoğraf, haftanın albümü bandı, plak fotoğrafı üzerinde renkli etiketler biçiminde tür bağlantıları (arşivi o türle açar), fotoğraflı "Kasadaki sanatçılar" kartları, on yıllara göre plak sayıları (her kartta o yılların kapakları) ve durum puanının açıklaması. |
| Arşiv | `arsiv.html` | Masaüstünde kılıflar plak kasasındaki gibi eğik dizilir, üzerine gelince öne çıkar. Tıklanan plak üstteki pikap paneline konur ve döner. Albüm ya da sanatçı araması, tür ve on yıl süzgeci, sıralama, favorilere ekleme. Adres çubuğundaki `?tur=` ve `?onyil=` değerleriyle süzülmüş açılabilir. Seçilen plağın 30 saniyelik önizlemesi `ses/<albüm-id>.mp3` dosyasından çalınabilir; çalarken plak döner, dosya yoksa ekranda bilgi verilir. Telefonda ve tablette kasa ızgara olarak görünür. |
| Favoriler | `favoriler.html` | localStorage'da saklanan favori plaklar, bir plağın arka kapağı gibi A ve B yüzlerine dizilir (A1, A2, B1...). Toplam fiyat, tek tek ya da topluca çıkarma. |
| Albüm öner | `iletisim.html` | Kâğıt bir "arama fişi" görünümünde doğrulamalı form. Taslak otomatik kaydedilir, gönderilen öneriler yan tarafta listelenir. |

İki görünüm vardır: varsayılan **akşam modu** (siyaha yakın koyu renkler) ve **gündüz modu** (pembe). Seçim localStorage'da saklanır.

## Klasör yapısı

```
plak-arsivi/
├── index.html, arsiv.html, favoriler.html, iletisim.html
├── data.json              albüm verisi (19 plak)
├── css/style.css          tek harici stil dosyası
├── js/
│   ├── tema.js            kayıtlı temayı sayfa çizilmeden uygular
│   ├── main.js            ortak kod: menü, tema, veri okuma, favoriler
│   ├── anasayfa.js        ana sayfa
│   ├── arsiv.js           arşiv sayfası (kasa ve pikap)
│   ├── favoriler.js       favoriler sayfası
│   └── form.js            albüm öner formu
└── img/
    ├── logo-plak.webp     menüdeki dönen plak logosu (internetten alınan plak fotoğrafı)
    ├── logo.svg, favicon.svg
    ├── kapaklar/          albümler için temsili kapaklar (WebP)
    ├── fotograflar/       sayfalardaki dükkân fotoğrafları (yapay zekâ ile üretildi)
    ├── sanatcilar/        sanatçı fotoğrafları
    └── ekran/             README ekran görüntüleri
```

## Gereksinimlerin karşılandığı yerler

### HTML

| Gereksinim | Nerede |
| --- | --- |
| En az 3 ayrı sayfa | `index.html`, `arsiv.html`, `favoriler.html`, `iletisim.html` (4 sayfa) |
| Tüm sayfalarda ortak gezinme menüsü | Her sayfada `<nav class="ana-menu">`, ör. `index.html`, 25. satır |
| Anlamsal etiketler | `index.html`: `header` 19, `nav` 25, `main` 41, `section` 42, `article` 72, `footer` 115. satır. Arşivde `section` ve `article` (pikap paneli), favorilerde her yüz bir `section` |
| Meta viewport | Her sayfada, ör. `index.html`, 5. satır |
| Doğrulama nitelikli form | `iletisim.html`, 45. satır: `required` ve `minlength` (48), `type="email"` (53), `min`/`max` (yıl alanı, 71), `minlength="20"` (88) |
| Görsellerde anlamlı alt metin | Logo: `index.html`, 21. satır. Fotoğraflar: `index.html`, 53 ve 60. satır ve `arsiv.html`, 41. satır (diğer sayfalarda da aynı biçimde). Kapakların alt metni albüm ve sanatçı adıyla üretilir: `js/main.js`, 41. satır (`kapakAltMetni`), kullanım `js/arsiv.js`, 79 ve 130. satır |

### CSS

| Gereksinim | Nerede |
| --- | --- |
| Tek harici stil dosyası | `css/style.css` |
| Flexbox | Üst menü `.site-ust`: `css/style.css`, 267. satır. Masaüstünde plak kasası da flex ile dizilir (1543. satırdaki medya sorgusu içinde) |
| CSS Grid | Plak kasası (telefon/tablet) `.kasa`: 1101. satır. Pikap paneli `.pikap-panel`: 912. satır. Haftanın albümü `.haftanin-album`: 496. satır. Tür etiketleri `.etiket-listesi`: 730. satır |
| En az iki kırılma noktalı medya sorgusu | Telefon varsayılan; tablet `@media (min-width: 640px)` 1452. satır; masaüstü `@media (min-width: 1024px)` 1543. satır |
| Mobilde açılıp kapanan menü | `.ana-menu` 308 ve `.ana-menu.acik` 327. satır. JS: `js/main.js`, 98-103. satır |
| CSS değişkenleri (`:root`) | `:root`: 8. satır. Gündüz modu değişkenleri `:root.gunduz`: 38. satır |
| Geçiş ve animasyon | Menü geçişi (`transition`) 324. satır. Plağın dönme animasyonu `@keyframes don` 244. satır, `.plak.donuyor` 262. satır. Kasadaki kılıfların 3B eğimi (`rotateY`) 1636. satır. Ana sayfadaki kayan şerit `@keyframes serit-kay` 460. satır |
| `:hover` ve `:focus` durumları | `a:hover` 113. satır, `:focus-visible` 118. satır, `input:focus` 1044. satır |

### JavaScript: DOM ve olaylar

| Gereksinim | Nerede |
| --- | --- |
| Harici .js dosyası, satır içi olay yok | Tüm kod `js/` klasöründe; HTML'de `onclick` vb. hiçbir satır içi olay yok |
| En az 3 farklı olay (`addEventListener`) | `click` (`js/arsiv.js`, 218 ve 228), `input` (`js/arsiv.js`, 211), `change` (`js/arsiv.js`, 212), `submit` (`js/form.js`, 188), `keydown` (`js/main.js`, 113), `focusout` (`js/form.js`, 237), `storage` (`js/favoriler.js`, 119) |
| JSON verisinden `createElement` ile dinamik öğe | Kasadaki kılıflar `kilifOlustur`: `js/arsiv.js`, 118. satır. Ana sayfadaki şerit, tür etiketleri, on yıl kartları (kapak küçük resimleriyle) ve sanatçı kartları `js/anasayfa.js`, 17, 74, 100 ve 147. satır. Favori satırları `js/favoriler.js`, 15. satır |
| Arama veya filtreleme | `suzVeSirala`: `js/arsiv.js`, 170. satır (metin araması, tür, on yıl, sıralama) |
| `classList` ile görünüm değiştirme | Gündüz/akşam modu `js/main.js`, 142. satır; mobil menü `js/main.js`, 103. satır; pikaba konan plağın kayma efekti `js/arsiv.js`, 105. satır |

### JavaScript: veri

| Gereksinim | Nerede |
| --- | --- |
| `fetch` ve `async/await` ile veri | `arsiviGetir`: `js/main.js`, 46-51. satır, `data.json` dosyasını okur |
| Yükleniyor ve hata durumları ekranda | `durumGoster`: `js/main.js`, 76. satır. Kullanım: `js/arsiv.js`, 271 (yükleniyor) ve 294 (hata ve "Tekrar dene" düğmesi) |
| localStorage | Favoriler `js/main.js`, 59-69. satır; tema tercihi `js/main.js`, 143 ve `js/tema.js`, 6. satır; form taslağı `js/form.js`, 111. satır |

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
- Commit'ler adım adım ve açıklayıcı mesajlarla atıldı.
- Klasör yapısı `css/`, `js/`, `img/` şeklindedir. Değişken ve fonksiyon adları Türkçe ve açıklayıcıdır (`kilifOlustur`, `pikabaKoy`, `suzVeSirala`, `favorileriKaydet` gibi).

## Kullanılan veri kaynağı / API

Harici bir API kullanılmadı. Veriler projedeki `data.json` dosyasından `fetch` ve `async/await` ile okunur. Albüm adı, sanatçı ve yıl bilgileri gerçek albümlerdir; durum puanı, fiyat, raf numarası ve açıklama notları dükkân senaryosu için uydurulmuştur.

Not: `fetch` ile yerel `data.json` okumak, dosya doğrudan çift tıklanarak açıldığında tarayıcı güvenliği nedeniyle çalışmayabilir. Yerelde denerken VS Code Live Server eklentisi ya da `python -m http.server` kullanılmalıdır.

## Ekran görüntüleri

### Masaüstü (akşam modu)

| Ana sayfa | Arşiv |
| --- | --- |
| ![Ana sayfa, masaüstü](img/ekran/ana-sayfa-masaustu.png) | ![Arşiv, masaüstü](img/ekran/arsiv-masaustu.png) |
| **Favoriler** | **Albüm öner** |
| ![Favoriler, masaüstü](img/ekran/favoriler-masaustu.png) | ![Albüm öner formu, masaüstü](img/ekran/album-oner-masaustu.png) |

### Gündüz modu

| Ana sayfa | Arşiv |
| --- | --- |
| ![Ana sayfa gündüz modunda](img/ekran/ana-sayfa-gunduz-modu.png) | ![Arşiv gündüz modunda](img/ekran/arsiv-gunduz-modu.png) |

### Telefon

| Ana sayfa | Arşiv | Favoriler | Albüm öner |
| --- | --- | --- | --- |
| ![Ana sayfa, telefon](img/ekran/ana-sayfa-telefon.png) | ![Arşiv, telefon](img/ekran/arsiv-telefon.png) | ![Favoriler, telefon](img/ekran/favoriler-telefon.png) | ![Albüm öner, telefon](img/ekran/album-oner-telefon.png) |

## Yapay zekâ kullanım beyanı

Bu projede yapay zekâ aracı olarak **Claude (Anthropic)** kullanıldı. Ödev metnindeki gereksinimler Claude'a verildi. Claude; sayfaların HTML yapısını, `css/style.css` dosyasını, `js/` klasöründeki tüm JavaScript dosyalarını, `data.json` verisini, `img/kapaklar/` içindeki temsili SVG kapakları ve bu README'yi hazırladı. Tasarım aşamasında Claude'a `frontend-design` ve `ui-ux-pro-max` adlı tasarım yönergeleri yüklendi. Ana sayfa tasarımından önce Claude'a gerçek plak dükkânlarının siteleri (Rough Trade, Vinyl Me Please, Honest Jon's, Banquet Records) inceletildi; kayan şerit, kılıftan taşan plaklar ve etiket biçimli tür bağlantıları bu incelemeden ilham alınarak yeniden çizildi, bu sitelerden kod ya da görsel alınmadı. Ekran görüntüleri de Claude tarafından tarayıcıda otomatik alındı.

`img/fotograflar/` klasöründeki fotoğraflar (kılıftan çıkan plak, üstten plak, plak kasası, pikap, dükkân içi, dinleme köşesi) gerçek fotoğraf değildir; Claude'un yazdığı açıklamalarla **Higgsfield** üzerinden yapay zekâ ile üretildi ve WebP biçimine sıkıştırıldı. Konu seçimi (plak dükkânı arşivi), tasarımın yeniden yapılması isteği, yayın platformu ve teslim kararları bana aittir. Kodun tamamını okudum ve her bölümün ne yaptığını açıklayabilirim.

Hazır şablon ya da başka bir projeden kod kopyalanmadı.

`img/sanatcilar/` klasöründeki sanatçı fotoğraflarını internetten ben (Eren Koç) seçip indirdim; Claude yalnızca kırpıp boyutlandırdı. Bu fotoğrafların telif hakları sahiplerine aittir ve yalnızca bu ders projesinde eğitim amacıyla kullanılmıştır. Menüdeki logo (`img/logo-plak.webp`) da internetten alınan bir plak fotoğrafından kesildi. Arşivde pikaptaki plağın etiketine de çalan sanatçının fotoğrafı basılır. Mor ve Ötesi için fotoğraf eklenmedi, onun yerine albüm kapağı gösterilir.

Kapak görselleri gerçek albüm kapakları değildir; telif haklarına saygı için her albüme özel soyut desenler çizildi. Bu desenler, Higgsfield ile üretilen eskimiş bir plak kılıfı dokusuyla birleştirildi; ortasına sanatçının siyah beyaz fotoğrafı, altına albüm adını taşıyan bir etiket eklendi (Mor ve Ötesi'nde yalnızca desen var).
