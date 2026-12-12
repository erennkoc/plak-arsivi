/* =========================================================
   Arşiv sayfası: data.json'daki plakları "kasa" olarak createElement
   ile dizer. Seçilen plak pikap paneline konur. Arama, tür ve on yıl
   süzgeçleri, sıralama ve favoriler (localStorage).
   ========================================================= */

const kasa = document.getElementById("plak-izgara");
const arsivDurum = document.getElementById("arsiv-durum");
const sonucSayisi = document.getElementById("sonuc-sayisi");
const suzgecFormu = document.getElementById("suzgec-formu");
const aramaKutusu = document.getElementById("arama");
const turSecimi = document.getElementById("tur-sec");
const siralamaSecimi = document.getElementById("siralama");
const onyilDugmeleri = document.getElementById("onyil-dugmeleri");

const pikapPanel = document.getElementById("pikap-panel");
const pikapGorsel = pikapPanel.querySelector(".pikap-gorsel");
const seciliKapak = document.getElementById("secili-kapak");
const seciliFavori = document.getElementById("secili-favori");
const calDugmesi = document.getElementById("cal-dugmesi");
const calarDurum = document.getElementById("calar-durum");
const onizleme = document.getElementById("onizleme");
const seciliPlak = document.getElementById("secili-plak");
const ONIZLEME_SURESI = 30; // saniye

let tumAlbumler = [];
let seciliOnyil = "";
let seciliAlbumId = null;
const favoriler = favorileriOku();

/** Türkçe karakterlere uygun, büyük/küçük harf duyarsız arama metni. */
function aramaMetni(metin) {
  return metin.toLocaleLowerCase("tr-TR").trim();
}

function onyilBul(yil) {
  return Math.floor(yil / 10) * 10;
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
  const onyillar = [...new Set(albumler.map((a) => onyilBul(a.yil)))].sort((a, b) => a - b);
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

/* ---------- Pikap paneli ---------- */

function favoriDugmesiniGuncelle(favoriMi) {
  seciliFavori.setAttribute("aria-pressed", String(favoriMi));
  seciliFavori.textContent = favoriMi ? "Favorilerde" : "Favorilere ekle";
}

/** Seçilen plağı pikaba koyar: kapak, dönen plak ve künye güncellenir. */
/* ---------- Şarkı önizlemesi (ses/<albüm-id>.mp3) ---------- */

function calariDurdur(mesaj = "") {
  onizleme.pause();
  seciliPlak.classList.remove("donuyor");
  calDugmesi.setAttribute("aria-pressed", "false");
  calDugmesi.textContent = "▶ Önizlemeyi çal";
  calarDurum.textContent = mesaj;
}

async function calariBaslat() {
  try {
    await onizleme.play();
    seciliPlak.classList.add("donuyor");
    calDugmesi.setAttribute("aria-pressed", "true");
    calDugmesi.textContent = "❚❚ Durdur";
    const album = tumAlbumler.find((a) => a.id === seciliAlbumId);
    calarDurum.textContent = album && album.parca ? `Çalıyor: ${album.parca}` : "Çalıyor";
  } catch (hata) {
    calariDurdur("Bu plak için önizleme henüz eklenmedi.");
  }
}

calDugmesi.addEventListener("click", () => {
  if (onizleme.paused) {
    calariBaslat();
  } else {
    calariDurdur();
  }
});

// Önizleme en fazla 30 saniye çalar, bitince plak durur.
onizleme.addEventListener("timeupdate", () => {
  if (onizleme.currentTime >= ONIZLEME_SURESI) {
    calariDurdur("Önizleme bitti.");
    onizleme.currentTime = 0;
  }
});
onizleme.addEventListener("ended", () => calariDurdur("Önizleme bitti."));
onizleme.addEventListener("error", () => {
  if (calDugmesi.getAttribute("aria-pressed") === "true" || onizleme.getAttribute("src")) {
    calariDurdur(onizleme.error ? "Bu plak için önizleme henüz eklenmedi." : "");
  }
});

function pikabaKoy(album) {
  seciliAlbumId = album.id;
  calariDurdur();
  onizleme.src = `ses/${album.id}.mp3`;

  seciliKapak.src = kapakYolu(album);
  seciliKapak.alt = kapakAltMetni(album);
  document.getElementById("secili-ad").textContent = album.album;
  document.getElementById("secili-sanatci").textContent = album.sanatci;
  // Sanatçı fotoğrafı yoksa yerine albüm kapağı küçük olarak gösterilir.
  const sanatciFoto = document.getElementById("secili-sanatci-foto");
  sanatciFoto.src = album.sanatciFoto || kapakYolu(album);
  sanatciFoto.alt = album.sanatciFoto ? `${album.sanatci} fotoğrafı` : "";
  document.getElementById("secili-not").textContent = album.not;

  // Pikapta dönen plağın etiketine sanatçının fotoğrafı basılır.
  const etiket = document.getElementById("secili-etiket");
  etiket.style.backgroundImage = album.sanatciFoto ? `url("${album.sanatciFoto}")` : "";
  etiket.classList.toggle("foto-etiket", Boolean(album.sanatciFoto));

  const kunye = document.getElementById("secili-kunye");
  kunye.replaceChildren();
  [
    ["Yıl", album.yil],
    ["Tür", album.tur],
    ["Durum", durumOgesi(album.durum)],
    ["Fiyat", fiyatBicimle(album.fiyat)],
    ["Raf", album.raf],
  ].forEach(([etiket, deger]) => {
    const kutu = document.createElement("div");
    const dt = document.createElement("dt");
    dt.textContent = etiket;
    const dd = document.createElement("dd");
    dd.append(deger);
    kutu.append(dt, dd);
    kunye.append(kutu);
  });

  favoriDugmesiniGuncelle(favoriler.has(album.id));

  // Plak kılıfın arkasına girer, sonra dışarı kayar (classList ile).
  pikapGorsel.classList.add("yeni");
  requestAnimationFrame(() => {
    requestAnimationFrame(() => pikapGorsel.classList.remove("yeni"));
  });

  kasa.querySelectorAll(".kilif").forEach((kilif) => {
    kilif.setAttribute("aria-pressed", String(kilif.dataset.id === album.id));
  });
  pikapPanel.hidden = false;
}

/* ---------- Kasadaki kılıflar ---------- */

function kilifOlustur(album) {
  const satir = document.createElement("li");

  const kilif = document.createElement("button");
  kilif.type = "button";
  kilif.className = "kilif";
  kilif.dataset.id = album.id;
  kilif.setAttribute("aria-pressed", String(album.id === seciliAlbumId));
  kilif.setAttribute("aria-label", `${album.album}, ${album.sanatci}, ${album.yil}. Pikaba koy`);

  const gorsel = document.createElement("img");
  gorsel.src = kapakYolu(album);
  gorsel.alt = kapakAltMetni(album);
  gorsel.width = 300;
  gorsel.height = 300;
  gorsel.loading = "lazy";

  const ad = document.createElement("span");
  ad.className = "kilif-ad";
  ad.textContent = album.album;
  if (favoriler.has(album.id)) {
    const isaret = document.createElement("span");
    isaret.className = "kilif-favori";
    isaret.title = "Favorilerde";
    ad.append(isaret);
  }

  const sanatci = document.createElement("span");
  sanatci.className = "kilif-sanatci";
  sanatci.textContent = `${album.sanatci}, ${album.yil}`;

  kilif.append(gorsel, ad, sanatci);
  satir.append(kilif);
  return satir;
}

function bosSonucOgesi() {
  const satir = document.createElement("li");
  satir.className = "bos-sonuc";
  const metin = document.createElement("p");
  metin.textContent = "Bu süzgeçlere uyan plak yok. Aramayı kısaltın ya da başka bir on yıl seçin.";
  const temizle = document.createElement("button");
  temizle.type = "button";
  temizle.className = "dugme dugme-cizgi";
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
    return (
      metin.includes(aranan) &&
      (tur === "" || album.tur === tur) &&
      (seciliOnyil === "" || String(onyilBul(album.yil)) === seciliOnyil)
    );
  });

  const siralayicilar = {
    "yil-artan": (a, b) => a.yil - b.yil,
    "yil-azalan": (a, b) => b.yil - a.yil,
    "fiyat-artan": (a, b) => a.fiyat - b.fiyat,
    sanatci: (a, b) => a.sanatci.localeCompare(b.sanatci, "tr") || a.yil - b.yil,
  };
  return sonuc.sort(siralayicilar[siralamaSecimi.value]);
}

function kasayiGoster() {
  const gosterilecek = suzVeSirala();
  kasa.replaceChildren();
  if (gosterilecek.length === 0) {
    kasa.append(bosSonucOgesi());
  } else {
    gosterilecek.forEach((album) => kasa.append(kilifOlustur(album)));
  }
  sonucSayisi.textContent = `${tumAlbumler.length} plaktan ${gosterilecek.length} tanesi kasada.`;
}

function suzgecleriTemizle() {
  suzgecFormu.reset();
  onyilSec("");
  kasayiGoster();
}

/* ---------- Olaylar ---------- */

aramaKutusu.addEventListener("input", kasayiGoster);
turSecimi.addEventListener("change", kasayiGoster);
siralamaSecimi.addEventListener("change", kasayiGoster);

// Arama kutusunda Enter'a basılınca sayfa yenilenmesin.
suzgecFormu.addEventListener("submit", (olay) => olay.preventDefault());

onyilDugmeleri.addEventListener("click", (olay) => {
  const dugme = olay.target.closest(".onyil-dugmesi");
  if (!dugme) {
    return;
  }
  onyilSec(dugme.dataset.onyil);
  kasayiGoster();
});

// Kasadaki kılıflar için tek dinleyici (olay delegasyonu): tıklanan plak pikaba konur.
kasa.addEventListener("click", (olay) => {
  const kilif = olay.target.closest(".kilif");
  if (!kilif) {
    return;
  }
  const album = tumAlbumler.find((a) => a.id === kilif.dataset.id);
  pikabaKoy(album);
  history.replaceState(null, "", `#${album.id}`);
  if (window.innerWidth < 1024) {
    pikapPanel.scrollIntoView({ behavior: "smooth", block: "start" });
  }
});

seciliFavori.addEventListener("click", () => {
  if (!seciliAlbumId) {
    return;
  }
  if (favoriler.has(seciliAlbumId)) {
    favoriler.delete(seciliAlbumId);
  } else {
    favoriler.add(seciliAlbumId);
  }
  favorileriKaydet(favoriler);
  favoriDugmesiniGuncelle(favoriler.has(seciliAlbumId));
  kasayiGoster();
});

/* ---------- Başlangıç ---------- */

/** Ana sayfadan gelen ?onyil=1970 ya da ?tur=Rock parametresini uygular. */
function adrestekiSecimiUygula() {
  const parametreler = new URLSearchParams(window.location.search);
  const tur = parametreler.get("tur");
  if (tur && [...turSecimi.options].some((secenek) => secenek.value === tur)) {
    turSecimi.value = tur;
  }
  const onyil = parametreler.get("onyil");
  if (onyil && onyilDugmeleri.querySelector(`[data-onyil="${CSS.escape(onyil)}"]`)) {
    onyilSec(onyil);
  }
}

async function arsiviBaslat() {
  durumGoster(arsivDurum, "yukleniyor", "Plaklar kasaya diziliyor…");
  try {
    const veri = await arsiviGetir();
    tumAlbumler = veri.albumler;
    durumGoster(arsivDurum, null);
    if (turSecimi.options.length === 1) {
      turSecenekleriniDoldur(tumAlbumler);
      onyilDugmeleriniDoldur(tumAlbumler);
    }
    adrestekiSecimiUygula();

    // Adreste #albüm varsa onu, yoksa kasadaki ilk plağı pikaba koy.
    const adrestekiId = window.location.hash.slice(1);
    const ilkGosterilen = suzVeSirala()[0];
    const baslangic = tumAlbumler.find((a) => a.id === adrestekiId) || ilkGosterilen;
    if (baslangic) {
      seciliAlbumId = baslangic.id;
    }
    kasayiGoster();
    if (baslangic) {
      pikabaKoy(baslangic);
    }
  } catch (hata) {
    durumGoster(arsivDurum, "hata", `Plaklar yüklenemedi: ${hata.message}.`, arsiviBaslat);
  }
}

arsiviBaslat();
