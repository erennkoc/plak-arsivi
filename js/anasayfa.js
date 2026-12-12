/* =========================================================
   Ana sayfa: "yeni gelenler" şeridi,
   haftanın albümü, tür etiketleri ve on yıllara göre raflar.
   Hepsi data.json'dan createElement ile oluşturulur.
   ========================================================= */

const serit = document.getElementById("serit");
const haftaninKapak = document.getElementById("haftanin-kapak");
const haftaninDurum = document.getElementById("haftanin-durum");
const haftaninAlbum = document.getElementById("haftanin-album");
const etiketListesi = document.getElementById("etiket-listesi");
const onyilListesi = document.getElementById("onyil-listesi");
const sanatciListesi = document.getElementById("sanatci-listesi");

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
  // Her on yıl için o yılların plaklarını topla.
  const gruplar = new Map();
  albumler.forEach((album) => {
    const onyil = Math.floor(album.yil / 10) * 10;
    if (!gruplar.has(onyil)) {
      gruplar.set(onyil, []);
    }
    gruplar.get(onyil).push(album);
  });

  onyilListesi.replaceChildren();
  [...gruplar.entries()]
    .sort((a, b) => a[0] - b[0])
    .forEach(([onyil, plaklar]) => {
      const adet = plaklar.length;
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
      // Kartta o yılların en fazla üç kapağı üst üste durur.
      const kapaklar = document.createElement("span");
      kapaklar.className = "ayirac-kapaklar";
      plaklar.slice(0, 3).forEach((album) => {
        const kapak = document.createElement("img");
        kapak.src = kapakYolu(album);
        kapak.alt = "";
        kapak.width = 120;
        kapak.height = 120;
        kapak.loading = "lazy";
        kapaklar.append(kapak);
      });
      baglanti.append(sayi, metin, kapaklar);
      satir.append(baglanti);
      onyilListesi.append(satir);
    });
}

/* ---------- Kasadaki sanatçılar ---------- */

function sanatcilariGoster(albumler) {
  // Her sanatçı bir kez listelenir; plak sayısı ve ilk plağı tutulur.
  const sanatcilar = new Map();
  albumler.forEach((album) => {
    if (!sanatcilar.has(album.sanatci)) {
      sanatcilar.set(album.sanatci, { ilkPlak: album, adet: 0 });
    }
    sanatcilar.get(album.sanatci).adet += 1;
  });

  sanatciListesi.replaceChildren();
  sanatcilar.forEach(({ ilkPlak, adet }, ad) => {
    const satir = document.createElement("li");
    const baglanti = document.createElement("a");
    baglanti.className = "sanatci-kart";
    baglanti.href = `arsiv.html#${ilkPlak.id}`;

    // Fotoğrafı olmayan sanatçıda kutu boş kalmasın diye plak kapağı kullanılır.
    const foto = document.createElement("img");
    foto.src = ilkPlak.sanatciFoto || kapakYolu(ilkPlak);
    foto.alt = ilkPlak.sanatciFoto ? `${ad} fotoğrafı` : kapakAltMetni(ilkPlak);
    foto.width = 240;
    foto.height = 240;
    foto.loading = "lazy";

    const isim = document.createElement("span");
    isim.className = "sanatci-ad";
    isim.textContent = ad;
    const bilgi = document.createElement("span");
    bilgi.className = "sanatci-bilgi";
    bilgi.textContent = `${adet} plak · ${ilkPlak.yil}`;

    baglanti.append(foto, isim, bilgi);
    satir.append(baglanti);
    sanatciListesi.append(satir);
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
    haftaninAlbumunuGoster(secilen);
    turleriGoster(veri.albumler);
    sanatcilariGoster(veri.albumler);
    onyillariGoster(veri.albumler);
  } catch (hata) {
    durumGoster(haftaninDurum, "hata", `Arşiv yüklenemedi: ${hata.message}.`, anaSayfayiYukle);
  }
}

anaSayfayiYukle();
