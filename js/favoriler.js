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

/** Arka kapaktaki bir satır: sıra (A1, B2...), kapak, ad, fiyat ve "Çıkar" düğmesi. */
function favoriSatiriOlustur(album, sira) {
  const satir = document.createElement("li");
  satir.className = "favori-satir";
  satir.dataset.id = album.id;

  const siraNo = document.createElement("span");
  siraNo.className = "favori-sira";
  siraNo.textContent = sira;

  const gorsel = document.createElement("img");
  gorsel.src = kapakYolu(album);
  gorsel.alt = kapakAltMetni(album);
  gorsel.width = 56;
  gorsel.height = 56;

  const bilgi = document.createElement("div");
  const baslik = document.createElement("h4");
  baslik.textContent = `${album.album}, ${album.sanatci}`;
  const ayrinti = document.createElement("p");
  ayrinti.textContent = `${album.yil}. Raf ${album.raf}. `;
  ayrinti.append(durumOgesi(album.durum));
  bilgi.append(baslik, ayrinti);

  const eylem = document.createElement("div");
  eylem.className = "favori-eylem";
  const fiyat = document.createElement("span");
  fiyat.className = "favori-fiyat";
  fiyat.textContent = fiyatBicimle(album.fiyat);
  const kaldir = document.createElement("button");
  kaldir.type = "button";
  kaldir.className = "kucuk-dugme kaldir-dugmesi";
  kaldir.textContent = "Çıkar";
  kaldir.setAttribute("aria-label", `${album.album} albümünü favorilerden çıkar`);
  eylem.append(fiyat, kaldir);

  satir.append(siraNo, gorsel, bilgi, eylem);
  return satir;
}

/** Bir yüz (A ya da B): başlık + sıralı liste. */
function yuzOlustur(harf, albumler) {
  const yuz = document.createElement("section");
  yuz.className = "yuz";
  const baslik = document.createElement("h3");
  baslik.textContent = `${harf} yüzü`;
  const liste = document.createElement("ol");
  albumler.forEach((album, i) => liste.append(favoriSatiriOlustur(album, `${harf}${i + 1}`)));
  yuz.append(baslik, liste);
  return yuz;
}

function bosListeOgesi() {
  const kutu = document.createElement("div");
  kutu.className = "bos-favori";
  const metin = document.createElement("p");
  metin.textContent = "Arka kapak şimdilik boş. Arşivde bir plağı pikaba koyup \"Favorilere ekle\" düğmesine basın.";
  const baglanti = document.createElement("a");
  baglanti.className = "dugme";
  baglanti.href = "arsiv.html";
  baglanti.textContent = "Arşive git";
  kutu.append(metin, baglanti);
  return kutu;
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

  // Plaklar iki yüze bölünür: ilk yarısı A, kalanı B yüzü.
  const yarisi = Math.ceil(secilenler.length / 2);
  favoriListesi.append(yuzOlustur("A", secilenler.slice(0, yarisi)));
  if (secilenler.length > 1) {
    favoriListesi.append(yuzOlustur("B", secilenler.slice(yarisi)));
  }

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
