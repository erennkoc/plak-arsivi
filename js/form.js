/* =========================================================
   Albüm öner formu: JavaScript ile doğrulama (preventDefault),
   alan yanında hata mesajları, localStorage taslak kaydı ve
   başarılı gönderimde geri bildirim.
   ========================================================= */

const TASLAK_ANAHTARI = "plak-oneri-taslak";
const ONERI_ANAHTARI = "plak-oneriler";

const oneriFormu = document.getElementById("oneri-formu");
const basariKutusu = document.getElementById("basari");
const basariMetni = document.getElementById("basari-metin");
const yeniOneriDugmesi = document.getElementById("yeni-oneri");
const taslakDurumu = document.getElementById("taslak-durum");
const mesajSayaci = document.getElementById("mesaj-sayac");
const oncekiOneriler = document.getElementById("onceki-oneriler");

const alanlar = {
  ad: document.getElementById("ad"),
  eposta: document.getElementById("eposta"),
  sanatci: document.getElementById("sanatci"),
  album: document.getElementById("album"),
  yil: document.getElementById("yil"),
  kondisyon: document.getElementById("kondisyon-sec"),
  mesaj: document.getElementById("mesaj"),
  onay: document.getElementById("onay"),
};

const EPOSTA_DESENI = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/* ---------- Doğrulama kuralları ---------- */

/** Alanı denetler; sorun varsa Türkçe hata mesajını, yoksa boş metni döndürür. */
function alaniDenetle(alan) {
  const deger = alan.type === "checkbox" ? alan.checked : alan.value.trim();

  switch (alan.id) {
    case "ad":
      if (!deger) return "Adınızı yazın.";
      if (deger.length < alan.minLength) return `Ad en az ${alan.minLength} karakter olmalı.`;
      return "";

    case "eposta":
      if (!deger) return "E-posta adresinizi yazın.";
      if (!EPOSTA_DESENI.test(deger)) return "Bu bir e-posta adresine benzemiyor. Örnek: ad@ornek.com";
      return "";

    case "sanatci":
      if (!deger) return "Sanatçının ya da grubun adını yazın.";
      if (deger.length < alan.minLength) return `Sanatçı adı en az ${alan.minLength} karakter olmalı.`;
      return "";

    case "album":
      return deger ? "" : "Albümün adını yazın. Bilmiyorsanız \"bilmiyorum\" yazabilirsiniz.";

    case "yil": {
      if (alan.validity.badInput) return "Yılı yalnızca rakamla yazın.";
      if (!deger) return ""; // isteğe bağlı alan
      const yil = Number(deger);
      if (!Number.isInteger(yil) || yil < Number(alan.min) || yil > Number(alan.max)) {
        return `Yıl ${alan.min} ile ${alan.max} arasında olmalı.`;
      }
      return "";
    }

    case "kondisyon-sec":
      return deger ? "" : "Kabul edeceğiniz en düşük kondisyonu seçin.";

    case "mesaj":
      if (!deger) return "Aradığınız baskıyı ya da plağı birkaç cümleyle anlatın.";
      if (deger.length < alan.minLength) {
        return `En az ${alan.minLength} karakter yazın, şu an ${deger.length} karakter var.`;
      }
      return "";

    case "onay":
      return deger ? "" : "Göndermeden önce bu kutuyu işaretleyin.";

    default:
      return "";
  }
}

/** Hata mesajını ilgili alanın hemen altındaki <p>'ye textContent ile yazar. */
function hatayiGoster(alan, mesaj) {
  const hataKutusu = document.getElementById(`${alan.id}-hata`);
  hataKutusu.textContent = mesaj;
  alan.closest(".alan").classList.toggle("hatali", Boolean(mesaj));
  alan.setAttribute("aria-invalid", String(Boolean(mesaj)));
}

function alaniDogrula(alan) {
  const mesaj = alaniDenetle(alan);
  hatayiGoster(alan, mesaj);
  return mesaj === "";
}

function tumFormuDogrula() {
  let ilkHataliAlan = null;
  Object.values(alanlar).forEach((alan) => {
    const gecerli = alaniDogrula(alan);
    if (!gecerli && !ilkHataliAlan) {
      ilkHataliAlan = alan;
    }
  });
  return ilkHataliAlan;
}

/* ---------- Taslak (localStorage) ---------- */

function taslagiKaydet() {
  const taslak = {};
  Object.entries(alanlar).forEach(([ad, alan]) => {
    if (alan.type !== "checkbox") {
      taslak[ad] = alan.value;
    }
  });
  localStorage.setItem(TASLAK_ANAHTARI, JSON.stringify(taslak));
  const saat = new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
  taslakDurumu.textContent = `Taslak kaydedildi (${saat}).`;
}

function taslagiYukle() {
  let taslak = null;
  try {
    taslak = JSON.parse(localStorage.getItem(TASLAK_ANAHTARI));
  } catch (hata) {
    taslak = null;
  }
  if (!taslak) {
    return;
  }
  let doluAlanVar = false;
  Object.entries(taslak).forEach(([ad, deger]) => {
    if (alanlar[ad] && typeof deger === "string") {
      alanlar[ad].value = deger;
      doluAlanVar = doluAlanVar || deger !== "";
    }
  });
  if (doluAlanVar) {
    taslakDurumu.textContent = "Yarım kalan taslağınız geri yüklendi.";
  }
}

function sayaciGuncelle() {
  const uzunluk = alanlar.mesaj.value.trim().length;
  mesajSayaci.textContent = uzunluk < alanlar.mesaj.minLength
    ? `En az ${alanlar.mesaj.minLength} karakter. Şu an ${uzunluk}.`
    : `${uzunluk} / ${alanlar.mesaj.maxLength} karakter.`;
}

/* ---------- Gönderilen öneriler ---------- */

function onerileriOku() {
  try {
    const kayit = JSON.parse(localStorage.getItem(ONERI_ANAHTARI) || "[]");
    return Array.isArray(kayit) ? kayit : [];
  } catch (hata) {
    return [];
  }
}

function oncekiOnerileriGoster() {
  const oneriler = onerileriOku();
  oncekiOneriler.replaceChildren();
  if (oneriler.length === 0) {
    const bos = document.createElement("li");
    bos.className = "soluk";
    bos.textContent = "Bu tarayıcıdan henüz öneri gönderilmedi.";
    oncekiOneriler.append(bos);
    return;
  }
  oneriler.slice(-5).reverse().forEach((oneri) => {
    const satir = document.createElement("li");
    const ad = document.createElement("strong");
    ad.textContent = `${oneri.sanatci}, ${oneri.album}`;
    const ayrinti = document.createElement("span");
    ayrinti.className = "soluk";
    const tarih = new Date(oneri.tarih).toLocaleDateString("tr-TR");
    ayrinti.textContent = ` (${oneri.kondisyon} ve üstü, ${tarih})`;
    satir.append(ad, ayrinti);
    oncekiOneriler.append(satir);
  });
}

/* ---------- Olaylar ---------- */

oneriFormu.addEventListener("submit", (olay) => {
  olay.preventDefault();

  const ilkHataliAlan = tumFormuDogrula();
  if (ilkHataliAlan) {
    ilkHataliAlan.focus();
    return;
  }

  const oneri = {
    ad: alanlar.ad.value.trim(),
    eposta: alanlar.eposta.value.trim(),
    sanatci: alanlar.sanatci.value.trim(),
    album: alanlar.album.value.trim(),
    yil: alanlar.yil.value ? Number(alanlar.yil.value) : null,
    kondisyon: alanlar.kondisyon.value,
    mesaj: alanlar.mesaj.value.trim(),
    tarih: new Date().toISOString(),
  };
  const oneriler = onerileriOku();
  oneriler.push(oneri);
  localStorage.setItem(ONERI_ANAHTARI, JSON.stringify(oneriler));
  localStorage.removeItem(TASLAK_ANAHTARI);

  // Kullanıcının yazdıkları ekrana yalnızca textContent ile yazılır.
  basariMetni.textContent = `Teşekkürler ${oneri.ad}. ${oneri.sanatci}, ${oneri.album} plağını ${oneri.kondisyon} ve üstü kondisyonda arayacağız. Bulduğumuzda ${oneri.eposta} adresine yazacağız.`;

  oneriFormu.reset();
  taslakDurumu.textContent = "";
  sayaciGuncelle();
  oneriFormu.hidden = true;
  basariKutusu.hidden = false;
  basariKutusu.focus();
  oncekiOnerileriGoster();
});

// Yazarken: taslağı kaydet, sayacı güncelle; hatalı işaretlenmiş alanı anında yeniden denetle.
oneriFormu.addEventListener("input", (olay) => {
  const alan = olay.target;
  if (alan.closest(".alan") && alan.closest(".alan").classList.contains("hatali")) {
    alaniDogrula(alan);
  }
  if (alan === alanlar.mesaj) {
    sayaciGuncelle();
  }
  taslagiKaydet();
});

// Alandan çıkınca (blur) o alanı denetle. focusout kabarcıklanır, tek dinleyici yeter.
oneriFormu.addEventListener("focusout", (olay) => {
  const alan = olay.target;
  if (Object.values(alanlar).includes(alan) && alan.type !== "checkbox" && alan.value !== "") {
    alaniDogrula(alan);
  }
});

alanlar.onay.addEventListener("change", () => alaniDogrula(alanlar.onay));

yeniOneriDugmesi.addEventListener("click", () => {
  basariKutusu.hidden = true;
  oneriFormu.hidden = false;
  alanlar.ad.focus();
});

/* ---------- Başlangıç ---------- */
taslagiYukle();
sayaciGuncelle();
oncekiOnerileriGoster();
