/* Kayıtlı tema tercihini sayfa çizilmeden önce uygular.
   <head> içinde defer olmadan yüklenir ki ekran bir an yanlış renkte görünmesin.
   Varsayılan görünüm akşam (koyu yeşil); "gunduz" kaydı varsa gündüz modu açılır. */
(function kayitliTemayiUygula() {
  try {
    if (localStorage.getItem("plak-tema") === "gunduz") {
      document.documentElement.classList.add("gunduz");
    }
  } catch (hata) {
    // localStorage kullanılamıyorsa varsayılan tema kalır.
  }
})();
