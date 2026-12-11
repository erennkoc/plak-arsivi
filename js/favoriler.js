/* =========================================================
   Favoriler sayfası: localStorage'daki kimlikleri data.json ile
   eşleştirip listeler; tek tek ya da topluca kaldırma.
   ========================================================= */

const favoriListesi = document.getElementById("favori-listesi");
const favoriDurum = document.getElementById("favori-durum");
const favoriOzet = document.getElementById("favori-ozet");
const favoriToplam = document.getElementById("favori-toplam");
const temizleDugmesi = document.getElementById("favorileri-temizle");

let arsivAlbumleri = [];

function favoriSatiriOlustur(album) {
  const satir = document.createElement("li");
  satir.className = "favori-satir";
  satir.dataset.id = album.id;

  const gorsel = document.createElement("img");
  gorsel.src = kapakYolu(album);
  gorsel.alt = kapakAltMetni(album);
  gorsel.width = 88;
  gorsel.height = 88;

  const baslik = document.createElement("h3");
  baslik.textContent = `${album.album}, ${album.sanatci}`;

  const bilgi = document.createElement("p");
  bilgi.textContent = `${album.yil}. Kondisyon ${album.kondisyon}. Raf ${album.raf}.`;

  const eylem = document.createElement("div");
  eylem.className = "favori-eylem";
  const fiyat = document.createElement("span");
  fiyat.className = "kart-fiyat";
  fiyat.textContent = fiyatBicimle(album.fiyat);
  const kaldir = document.createElement("button");
  kaldir.type = "button";
  kaldir.className = "kucuk-dugme kaldir-dugmesi";
  kaldir.textContent = "Kaldır";
  kaldir.setAttribute("aria-label", `${album.album} albümünü favorilerden kaldır`);
  eylem.append(fiyat, kaldir);

  satir.append(gorsel, baslik, bilgi, eylem);
  return satir;
}

function bosListeOgesi() {
  const satir = document.createElement("li");
  const metin = document.createElement("p");
  metin.textContent = "Henüz favori plağınız yok. Arşivde beğendiğiniz plağın altındaki \"Favorilere ekle\" düğmesine basın.";
  const baglanti = document.createElement("a");
  baglanti.className = "dugme";
  baglanti.href = "arsiv.html";
  baglanti.textContent = "Arşive git";
  satir.append(metin, baglanti);
  return satir;
}

function favorileriGoster() {
  const favoriler = favorileriOku();
  const secilenler = arsivAlbumleri.filter((album) => favoriler.has(album.id));

  favoriListesi.replaceChildren();
  if (secilenler.length === 0) {
    favoriListesi.append(bosListeOgesi());
    favoriOzet.hidden = true;
    return;
  }

  secilenler.forEach((album) => favoriListesi.append(favoriSatiriOlustur(album)));
  const toplam = secilenler.reduce((tutar, album) => tutar + album.fiyat, 0);
  favoriToplam.textContent = `${secilenler.length} plak, toplam ${fiyatBicimle(toplam)}`;
  favoriOzet.hidden = false;
}

favoriListesi.addEventListener("click", (olay) => {
  const dugme = olay.target.closest(".kaldir-dugmesi");
  if (!dugme) {
    return;
  }
  const favoriler = favorileriOku();
  favoriler.delete(dugme.closest(".favori-satir").dataset.id);
  favorileriKaydet(favoriler);
  favorileriGoster();
});

temizleDugmesi.addEventListener("click", () => {
  favorileriKaydet(new Set());
  favorileriGoster();
});

// Başka bir sekmede favoriler değişirse bu sayfa da güncellensin.
window.addEventListener("storage", (olay) => {
  if (olay.key === FAVORI_ANAHTARI) {
    favorileriGoster();
  }
});

async function favorileriBaslat() {
  durumGoster(favoriDurum, "yukleniyor", "Favorileriniz yükleniyor…");
  try {
    const veri = await arsiviGetir();
    arsivAlbumleri = veri.albumler;
    durumGoster(favoriDurum, null);
    favorileriGoster();
  } catch (hata) {
    durumGoster(favoriDurum, "hata", `Arşiv yüklenemedi: ${hata.message}.`, favorileriBaslat);
  }
}

favorileriBaslat();
