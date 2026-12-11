/* =========================================================
   Ana sayfa: dönen plak, haftanın albümü ve on yıllara göre raflar.
   ========================================================= */

const plak = document.getElementById("plak");
const etiketMetni = document.getElementById("etiket-metni");
const plakDugmesi = document.getElementById("plak-dugmesi");
const haftaninKapak = document.getElementById("haftanin-kapak");
const haftaninDurum = document.getElementById("haftanin-durum");
const haftaninAlbum = document.getElementById("haftanin-album");
const onyilListesi = document.getElementById("onyil-listesi");

/* ---------- Plağı çal / durdur ---------- */

function plakDurumunuAyarla(donuyor) {
  plak.classList.toggle("donuyor", donuyor);
  plakDugmesi.setAttribute("aria-pressed", String(donuyor));
  plakDugmesi.textContent = donuyor ? "Plağı durdur" : "Plağı çevir";
}

plakDugmesi.addEventListener("click", () => {
  plakDurumunuAyarla(!plak.classList.contains("donuyor"));
});

// Hareket azaltma tercihi olan kullanıcıda plak durgun başlar.
if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  plakDurumunuAyarla(false);
}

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
    ["Kondisyon", album.kondisyon],
    ["Fiyat", fiyatBicimle(album.fiyat)],
    ["Raf", album.raf],
  ];
  satirlar.forEach(([etiket, deger]) => {
    const kutu = document.createElement("div");
    const dt = document.createElement("dt");
    dt.textContent = etiket;
    const dd = document.createElement("dd");
    dd.textContent = deger;
    kutu.append(dt, dd);
    kunye.append(kutu);
  });

  haftaninKapak.src = kapakYolu(album);
  haftaninKapak.alt = kapakAltMetni(album);
  // Plağın etiketindeki dairesel yazı (SVG textPath) haftanın albümünü gösterir.
  etiketMetni.textContent = `${album.album} · ${album.sanatci} · ${album.yil} · Plak Arşivi · `;
  haftaninAlbum.hidden = false;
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
    haftaninAlbumunuGoster(secilen);
    onyillariGoster(veri.albumler);
  } catch (hata) {
    durumGoster(haftaninDurum, "hata", `Arşiv yüklenemedi: ${hata.message}.`, anaSayfayiYukle);
  }
}

anaSayfayiYukle();
