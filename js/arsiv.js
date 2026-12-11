/* =========================================================
   Arşiv sayfası: data.json'dan kartları createElement ile kurar;
   arama, tür ve on yıl süzgeçleri, sıralama ve favoriler.
   ========================================================= */

const izgara = document.getElementById("plak-izgara");
const arsivDurum = document.getElementById("arsiv-durum");
const sonucSayisi = document.getElementById("sonuc-sayisi");
const suzgecFormu = document.getElementById("suzgec-formu");
const aramaKutusu = document.getElementById("arama");
const turSecimi = document.getElementById("tur-sec");
const siralamaSecimi = document.getElementById("siralama");
const onyilDugmeleri = document.getElementById("onyil-dugmeleri");

let tumAlbumler = [];
let seciliOnyil = "";
const favoriler = favorileriOku();

/** Türkçe karakterlere uygun, büyük/küçük harf duyarsız arama metni. */
function aramaMetni(metin) {
  return metin.toLocaleLowerCase("tr-TR").trim();
}

/* ---------- Süzgeç seçeneklerini veriden üretme ---------- */

function turSecenekleriniDoldur(albumler) {
  const turler = [...new Set(albumler.map((a) => a.tur))].sort((a, b) => a.localeCompare(b, "tr"));
  turler.forEach((tur) => {
    const secenek = document.createElement("option");
    secenek.value = tur;
    secenek.textContent = tur;
    turSecimi.append(secenek);
  });
}

function onyilDugmeleriniDoldur(albumler) {
  const onyillar = [...new Set(albumler.map((a) => Math.floor(a.yil / 10) * 10))].sort((a, b) => a - b);
  onyillar.forEach((onyil) => {
    const dugme = document.createElement("button");
    dugme.type = "button";
    dugme.className = "onyil-dugmesi";
    dugme.dataset.onyil = String(onyil);
    dugme.setAttribute("aria-pressed", "false");
    dugme.textContent = `${onyil}'ler`;
    onyilDugmeleri.append(dugme);
  });
}

function onyilSec(onyil) {
  seciliOnyil = onyil;
  onyilDugmeleri.querySelectorAll(".onyil-dugmesi").forEach((dugme) => {
    dugme.setAttribute("aria-pressed", String(dugme.dataset.onyil === onyil));
  });
}

/* ---------- Kartlar ---------- */

function favoriDugmesiniGuncelle(dugme, favoriMi) {
  dugme.setAttribute("aria-pressed", String(favoriMi));
  dugme.textContent = favoriMi ? "Favorilerde" : "Favorilere ekle";
}

function plakKartiOlustur(album) {
  const satir = document.createElement("li");

  const kart = document.createElement("article");
  kart.className = "plak-kart";
  kart.id = album.id;
  kart.dataset.id = album.id;

  const kapak = document.createElement("figure");
  kapak.className = "kart-kapak";
  const gorsel = document.createElement("img");
  gorsel.src = kapakYolu(album);
  gorsel.alt = kapakAltMetni(album);
  gorsel.width = 300;
  gorsel.height = 300;
  gorsel.loading = "lazy";
  kapak.append(gorsel);

  const baslik = document.createElement("h3");
  baslik.textContent = album.album;

  const sanatci = document.createElement("p");
  sanatci.className = "kart-sanatci";
  sanatci.textContent = album.sanatci;

  const bilgi = document.createElement("p");
  bilgi.className = "kart-bilgi";
  bilgi.textContent = `${album.yil}, ${album.tur}. Raf ${album.raf}.`;

  const not = document.createElement("p");
  not.className = "kart-bilgi";
  not.textContent = album.not;

  const alt = document.createElement("div");
  alt.className = "kart-alt";
  const fiyat = document.createElement("span");
  fiyat.className = "kart-fiyat";
  fiyat.textContent = fiyatBicimle(album.fiyat);
  const rozet = document.createElement("span");
  rozet.className = "rozet";
  rozet.title = "Plağın kondisyon notu";
  rozet.textContent = album.kondisyon;
  const favoriDugmesi = document.createElement("button");
  favoriDugmesi.type = "button";
  favoriDugmesi.className = "kucuk-dugme favori-dugmesi";
  favoriDugmesiniGuncelle(favoriDugmesi, favoriler.has(album.id));
  alt.append(fiyat, rozet, favoriDugmesi);

  kart.append(kapak, baslik, sanatci, bilgi, not, alt);
  satir.append(kart);
  return satir;
}

function bosSonucOgesi() {
  const satir = document.createElement("li");
  satir.className = "bos-sonuc";
  const metin = document.createElement("p");
  metin.textContent = "Bu süzgeçlere uyan plak yok. Aramayı kısaltın ya da başka bir on yıl seçin.";
  const temizle = document.createElement("button");
  temizle.type = "button";
  temizle.className = "dugme dugme-ikincil";
  temizle.textContent = "Süzgeçleri temizle";
  temizle.addEventListener("click", suzgecleriTemizle);
  satir.append(metin, temizle);
  return satir;
}

/* ---------- Süzme, sıralama, gösterme ---------- */

function suzVeSirala() {
  const aranan = aramaMetni(aramaKutusu.value);
  const tur = turSecimi.value;

  const sonuc = tumAlbumler.filter((album) => {
    const metin = aramaMetni(`${album.album} ${album.sanatci}`);
    const onyil = String(Math.floor(album.yil / 10) * 10);
    return metin.includes(aranan) && (tur === "" || album.tur === tur) && (seciliOnyil === "" || onyil === seciliOnyil);
  });

  const siralayicilar = {
    "yil-artan": (a, b) => a.yil - b.yil,
    "yil-azalan": (a, b) => b.yil - a.yil,
    "fiyat-artan": (a, b) => a.fiyat - b.fiyat,
    sanatci: (a, b) => a.sanatci.localeCompare(b.sanatci, "tr") || a.yil - b.yil,
  };
  return sonuc.sort(siralayicilar[siralamaSecimi.value]);
}

function arsiviGoster() {
  const gosterilecek = suzVeSirala();
  izgara.replaceChildren();
  if (gosterilecek.length === 0) {
    izgara.append(bosSonucOgesi());
  } else {
    gosterilecek.forEach((album) => izgara.append(plakKartiOlustur(album)));
  }
  sonucSayisi.textContent = `${tumAlbumler.length} plaktan ${gosterilecek.length} tanesi gösteriliyor.`;
}

function suzgecleriTemizle() {
  suzgecFormu.reset();
  onyilSec("");
  arsiviGoster();
}

/* ---------- Olaylar ---------- */

aramaKutusu.addEventListener("input", arsiviGoster);
turSecimi.addEventListener("change", arsiviGoster);
siralamaSecimi.addEventListener("change", arsiviGoster);

// Arama kutusunda Enter'a basılınca sayfa yenilenmesin.
suzgecFormu.addEventListener("submit", (olay) => olay.preventDefault());

onyilDugmeleri.addEventListener("click", (olay) => {
  const dugme = olay.target.closest(".onyil-dugmesi");
  if (!dugme) {
    return;
  }
  onyilSec(dugme.dataset.onyil);
  arsiviGoster();
});

// Kartlardaki favori düğmeleri için tek dinleyici (olay delegasyonu).
izgara.addEventListener("click", (olay) => {
  const dugme = olay.target.closest(".favori-dugmesi");
  if (!dugme) {
    return;
  }
  const kimlik = dugme.closest(".plak-kart").dataset.id;
  if (favoriler.has(kimlik)) {
    favoriler.delete(kimlik);
  } else {
    favoriler.add(kimlik);
  }
  favorileriKaydet(favoriler);
  favoriDugmesiniGuncelle(dugme, favoriler.has(kimlik));
});

/* ---------- Başlangıç ---------- */

/** Ana sayfadan gelen ?onyil=1970 parametresini ve #albüm bağlantısını uygular. */
function adrestekiSecimiUygula() {
  const onyil = new URLSearchParams(window.location.search).get("onyil");
  if (onyil && onyilDugmeleri.querySelector(`[data-onyil="${CSS.escape(onyil)}"]`)) {
    onyilSec(onyil);
  }
}

function adrestekiAlbumeGit() {
  const hedef = window.location.hash ? document.getElementById(window.location.hash.slice(1)) : null;
  if (hedef && hedef.classList.contains("plak-kart")) {
    hedef.classList.add("vurgulu");
    hedef.scrollIntoView({ block: "center" });
    hedef.querySelector(".favori-dugmesi").focus({ preventScroll: true });
  }
}

async function arsiviBaslat() {
  durumGoster(arsivDurum, "yukleniyor", "Plaklar yükleniyor…");
  try {
    const veri = await arsiviGetir();
    tumAlbumler = veri.albumler;
    durumGoster(arsivDurum, null);
    if (turSecimi.options.length === 1) {
      turSecenekleriniDoldur(tumAlbumler);
      onyilDugmeleriniDoldur(tumAlbumler);
    }
    adrestekiSecimiUygula();
    arsiviGoster();
    adrestekiAlbumeGit();
  } catch (hata) {
    durumGoster(arsivDurum, "hata", `Plaklar yüklenemedi: ${hata.message}.`, arsiviBaslat);
  }
}

arsiviBaslat();
