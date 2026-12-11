/* =========================================================
   Ana sayfa: "yeni gelenler" şeridi, yelpaze gibi açılan kılıflar,
   haftanın albümü, tür etiketleri ve on yıllara göre raflar.
   Hepsi data.json'dan createElement ile oluşturulur.
   ========================================================= */

const serit = document.getElementById("serit");
const yelpaze = document.getElementById("yelpaze");
const plakDugmesi = document.getElementById("plak-dugmesi");
const haftaninKapak = document.getElementById("haftanin-kapak");
const haftaninDurum = document.getElementById("haftanin-durum");
const haftaninAlbum = document.getElementById("haftanin-album");
const etiketListesi = document.getElementById("etiket-listesi");
const onyilListesi = document.getElementById("onyil-listesi");

const hareketAzaltilmis = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let plakDonuyor = !hareketAzaltilmis;

/* ---------- Kasaya yeni girenler şeridi ---------- */

function seridiDoldur(albumler) {
  // En yeni raf girişleri gibi görünsün diye listeyi ters sırada kullanıyoruz.
  const parcalar = [...albumler].reverse().slice(0, 8);
  const satirOlustur = (gizli) => {
    const satir = document.createElement("p");
    satir.className = "serit-satir";
    if (gizli) {
      satir.setAttribute("aria-hidden", "true");
    }
    parcalar.forEach((album) => {
      const parca = document.createElement("span");
      parca.className = "serit-parca";
      const ad = document.createElement("strong");
      ad.textContent = album.album;
      parca.append(ad, document.createTextNode(` ${album.sanatci}, ${fiyatBicimle(album.fiyat)}`));
      satir.append(parca);
    });
    return satir;
  };
  // Kesintisiz kayması için aynı satır iki kez eklenir; ikincisi ekran okuyuculardan gizlenir.
  serit.replaceChildren(satirOlustur(false), satirOlustur(true));
}

/* ---------- Yelpaze: üç kılıf, öndekinin plağı dönüyor ---------- */

function yelpazeyiDoldur(albumler, onAlbum) {
  const digerleri = albumler.filter((a) => a.id !== onAlbum.id);
  const secilenler = [digerleri[3], digerleri[10], onAlbum].filter(Boolean);

  yelpaze.replaceChildren();
  secilenler.forEach((album, sira) => {
    const kart = document.createElement("a");
    kart.className = `yelpaze-kilif yelpaze-${sira + 1}`;
    kart.href = `arsiv.html#${album.id}`;

    const plak = document.createElement("span");
    plak.className = "plak yelpaze-plak";
    plak.setAttribute("aria-hidden", "true");
    const merkez = document.createElement("span");
    merkez.className = "plak-merkez";
    plak.append(merkez);

    const kapak = document.createElement("img");
    kapak.src = kapakYolu(album);
    kapak.alt = kapakAltMetni(album);
    kapak.width = 300;
    kapak.height = 300;

    const yazi = document.createElement("span");
    yazi.className = "yelpaze-yazi";
    yazi.textContent = `${album.album}, ${album.sanatci}`;

    kart.append(plak, kapak, yazi);
    yelpaze.append(kart);
  });
  plakDurumunuAyarla(plakDonuyor);
}

/* ---------- Plağı çevir / durdur (classList) ---------- */

function plakDurumunuAyarla(donuyor) {
  plakDonuyor = donuyor;
  const onPlak = yelpaze.querySelector(".yelpaze-3 .plak");
  if (onPlak) {
    onPlak.classList.toggle("donuyor", donuyor);
  }
  plakDugmesi.setAttribute("aria-pressed", String(donuyor));
  plakDugmesi.textContent = donuyor ? "Plağı durdur" : "Plağı çevir";
}

plakDugmesi.addEventListener("click", () => {
  plakDurumunuAyarla(!plakDonuyor);
});

/* ---------- Haftanın albümü ---------- */

function haftaninAlbumunuGoster(album) {
  document.getElementById("haftanin-ad").textContent = album.album;
  document.getElementById("haftanin-sanatci").textContent = album.sanatci;
  document.getElementById("haftanin-not").textContent = album.not;
  document.getElementById("haftanin-baglanti").href = `arsiv.html#${album.id}`;

  const kunye = document.getElementById("haftanin-kunye");
  kunye.replaceChildren();
  const satirlar = [
    ["Yıl", album.yil],
    ["Tür", album.tur],
    ["Durum", durumOgesi(album.durum)],
    ["Fiyat", fiyatBicimle(album.fiyat)],
    ["Raf", album.raf],
  ];
  satirlar.forEach(([etiket, deger]) => {
    const kutu = document.createElement("div");
    const dt = document.createElement("dt");
    dt.textContent = etiket;
    const dd = document.createElement("dd");
    dd.append(deger);
    kutu.append(dt, dd);
    kunye.append(kutu);
  });

  haftaninKapak.src = kapakYolu(album);
  haftaninKapak.alt = kapakAltMetni(album);
  haftaninAlbum.hidden = false;
}

/* ---------- Tür etiketleri: her tür bir 45'lik plak etiketi ---------- */

function turleriGoster(albumler) {
  const sayac = new Map();
  albumler.forEach((album) => sayac.set(album.tur, (sayac.get(album.tur) || 0) + 1));

  etiketListesi.replaceChildren();
  [...sayac.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "tr"))
    .forEach(([tur, adet]) => {
      const satir = document.createElement("li");
      const baglanti = document.createElement("a");
      baglanti.className = "etiket-plak";
      baglanti.href = `arsiv.html?tur=${encodeURIComponent(tur)}`;
      const ad = document.createElement("span");
      ad.className = "etiket-ad";
      ad.textContent = tur;
      const sayi = document.createElement("span");
      sayi.className = "etiket-sayi";
      sayi.textContent = `${adet} plak`;
      baglanti.append(ad, sayi);
      satir.append(baglanti);
      etiketListesi.append(satir);
    });
}

/* ---------- On yıllara göre raf ayıraçları ---------- */

function onyillariGoster(albumler) {
  const sayac = new Map();
  albumler.forEach((album) => {
    const onyil = Math.floor(album.yil / 10) * 10;
    sayac.set(onyil, (sayac.get(onyil) || 0) + 1);
  });

  onyilListesi.replaceChildren();
  [...sayac.entries()]
    .sort((a, b) => a[0] - b[0])
    .forEach(([onyil, adet]) => {
      const satir = document.createElement("li");
      const baglanti = document.createElement("a");
      baglanti.className = "ayirac";
      baglanti.href = `arsiv.html?onyil=${onyil}`;
      baglanti.dataset.sekme = `${onyil}'ler`;
      baglanti.setAttribute("aria-label", `${onyil}'lerden ${adet} plak, arşivde göster`);
      const sayi = document.createElement("span");
      sayi.className = "ayirac-sayi";
      sayi.textContent = adet;
      const metin = document.createElement("span");
      metin.textContent = "plak kasada";
      baglanti.append(sayi, metin);
      satir.append(baglanti);
      onyilListesi.append(satir);
    });
}

/* ---------- Başlangıç ---------- */

async function anaSayfayiYukle() {
  haftaninAlbum.hidden = true;
  durumGoster(haftaninDurum, "yukleniyor", "Arşiv yükleniyor…");
  try {
    const veri = await arsiviGetir();
    durumGoster(haftaninDurum, null);
    const secilen = veri.albumler.find((a) => a.id === veri.haftaninAlbumu) || veri.albumler[0];
    seridiDoldur(veri.albumler);
    yelpazeyiDoldur(veri.albumler, secilen);
    haftaninAlbumunuGoster(secilen);
    turleriGoster(veri.albumler);
    onyillariGoster(veri.albumler);
  } catch (hata) {
    durumGoster(haftaninDurum, "hata", `Arşiv yüklenemedi: ${hata.message}.`, anaSayfayiYukle);
  }
}

anaSayfayiYukle();
