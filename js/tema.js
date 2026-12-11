/* Kayıtlı tema tercihini sayfa çizilmeden önce uygular.
   <head> içinde defer olmadan yüklenir ki ekran bir an yanlış renkte görünmesin. */
(function kayitliTemayiUygula() {
  let tercih = null;
  try {
    tercih = localStorage.getItem("plak-tema");
  } catch (hata) {
    // localStorage kullanılamıyorsa sistem tercihine bakılır.
  }
  const sistemKaranlik = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  if (tercih === "gece" || (tercih === null && sistemKaranlik)) {
    document.documentElement.classList.add("gece");
  }
})();
