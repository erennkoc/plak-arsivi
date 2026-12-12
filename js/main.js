/* =========================================================
   Plak Arşivi — tüm sayfalarda ortak kod
   Mobil menü, gündüz/akşam modu, veri okuma ve favori yardımcıları.
   ========================================================= */

const TEMA_ANAHTARI = "plak-tema";
const FAVORI_ANAHTARI = "plak-favoriler";

/* ---------- Ortak yardımcılar ---------- */

/** 1250 -> "1.250 ₺" */
function fiyatBicimle(tutar) {
  return `${Number(tutar).toLocaleString("tr-TR")} ₺`;
}

/** Albüm kimliğinden kapak görselinin yolunu üretir. */
function kapakYolu(album) {
  return `img/kapaklar/${album.id}.webp`;
}

/** Plak durum puanının (1-4) adları. */
const DURUM_ADLARI = { 4: "Yeni gibi", 3: "Çok iyi", 2: "İyi", 1: "Yıpranmış" };

/** Durum puanını "●●●○ Çok iyi" biçiminde bir öğe olarak döndürür. */
function durumOgesi(puan) {
  const kutu = document.createElement("span");
  kutu.className = "durum-puani";
  kutu.setAttribute("aria-label", `4 üzerinden ${puan}: ${DURUM_ADLARI[puan]}`);
  const noktalar = document.createElement("span");
  noktalar.className = "puan";
  noktalar.setAttribute("aria-hidden", "true");
  noktalar.textContent = "●".repeat(puan) + "○".repeat(4 - puan);
  const ad = document.createElement("span");
  ad.setAttribute("aria-hidden", "true");
  ad.textContent = ` ${DURUM_ADLARI[puan]}`;
  kutu.append(noktalar, ad);
  return kutu;
}

/** Kapak görseli için anlamlı alt metin. */
function kapakAltMetni(album) {
  return album.sanatciFoto
    ? `${album.sanatci}, ${album.album} (${album.yil}): sanatçının siyah beyaz fotoğrafı ve albüm adı etiketiyle temsili kapak`
    : `${album.sanatci}, ${album.album} (${album.yil}): soyut desen ve albüm adı etiketiyle temsili kapak`;
}

/** data.json dosyasını fetch ve async/await ile okur; sorun olursa hata fırlatır. */
async function arsiviGetir() {
  const yanit = await fetch("data.json");
  if (!yanit.ok) {
    throw new Error(`data.json okunamadı (HTTP ${yanit.status})`);
  }
  const veri = await yanit.json();
  if (!Array.isArray(veri.albumler)) {
    throw new Error("data.json beklenen biçimde değil");
  }
  return veri;
}

/** Favori albüm kimliklerini localStorage'dan Set olarak okur. */
function favorileriOku() {
  try {
    const kayit = JSON.parse(localStorage.getItem(FAVORI_ANAHTARI) || "[]");
    return new Set(Array.isArray(kayit) ? kayit : []);
  } catch (hata) {
    return new Set();
  }
}

function favorileriKaydet(favoriKumesi) {
  localStorage.setItem(FAVORI_ANAHTARI, JSON.stringify([...favoriKumesi]));
}

/**
 * Durum kutusuna "yükleniyor" ya da "hata" mesajı yazar (textContent ile).
 * tur null verilirse kutu boşaltılır. Hata durumunda isteğe bağlı "Tekrar dene" düğmesi eklenir.
 */
function durumGoster(kutu, tur, mesaj, tekrarDene) {
  kutu.replaceChildren();
  kutu.classList.remove("durum-yukleniyor", "durum-hata");
  if (!tur) {
    return;
  }
  kutu.classList.add(tur === "hata" ? "durum-hata" : "durum-yukleniyor");
  const metin = document.createElement("span");
  metin.textContent = mesaj;
  kutu.append(metin);
  if (tur === "hata" && typeof tekrarDene === "function") {
    const dugme = document.createElement("button");
    dugme.type = "button";
    dugme.className = "kucuk-dugme";
    dugme.textContent = "Tekrar dene";
    dugme.addEventListener("click", tekrarDene);
    kutu.append(dugme);
  }
}

/* ---------- Mobil menü (classList ile açılır/kapanır) ---------- */

function mobilMenuyuKur() {
  const menuDugmesi = document.querySelector(".menu-dugmesi");
  const menu = document.getElementById("ana-menu");

  function menuyuAyarla(acik) {
    menu.classList.toggle("acik", acik);
    menuDugmesi.setAttribute("aria-expanded", String(acik));
    menuDugmesi.textContent = acik ? "Kapat" : "Menü";
  }

  menuDugmesi.addEventListener("click", () => {
    menuyuAyarla(!menu.classList.contains("acik"));
  });

  // Esc tuşu menüyü kapatır.
  document.addEventListener("keydown", (olay) => {
    if (olay.key === "Escape" && menu.classList.contains("acik")) {
      menuyuAyarla(false);
      menuDugmesi.focus();
    }
  });

  // Menünün dışına tıklanınca kapanır.
  document.addEventListener("click", (olay) => {
    const disarida = !menu.contains(olay.target) && !menuDugmesi.contains(olay.target);
    if (disarida && menu.classList.contains("acik")) {
      menuyuAyarla(false);
    }
  });
}

/* ---------- Gündüz / akşam modu (classList + localStorage) ---------- */

function temaDugmesiniKur() {
  const temaDugmesi = document.querySelector(".tema-dugmesi");
  const kok = document.documentElement;

  function dugmeyiGuncelle() {
    const gunduzMu = kok.classList.contains("gunduz");
    temaDugmesi.textContent = gunduzMu ? "Akşam modu" : "Gündüz modu";
    temaDugmesi.setAttribute("aria-pressed", String(gunduzMu));
  }

  temaDugmesi.addEventListener("click", () => {
    const gunduzMu = kok.classList.toggle("gunduz");
    localStorage.setItem(TEMA_ANAHTARI, gunduzMu ? "gunduz" : "aksam");
    dugmeyiGuncelle();
  });

  dugmeyiGuncelle();
}

mobilMenuyuKur();
temaDugmesiniKur();
