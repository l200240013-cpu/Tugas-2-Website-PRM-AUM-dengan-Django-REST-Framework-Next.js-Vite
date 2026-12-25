// Penyimpanan token login.
//
// Token disimpan di sessionStorage: hilang saat tab/jendela ditutup, tetapi
// bertahan saat halaman di-refresh. Risikonya: skrip yang berhasil disisipkan
// (XSS) bisa membacanya. Mitigasi: React meng-escape semua teks, tidak ada
// dangerouslySetInnerHTML, dan access token berumur pendek (1 jam).
const ACCESS = "prm.access";
const REFRESH = "prm.refresh";

function baca(kunci) {
  try {
    return window.sessionStorage.getItem(kunci);
  } catch {
    return null;
  }
}

function tulis(kunci, nilai) {
  try {
    if (nilai) window.sessionStorage.setItem(kunci, nilai);
    else window.sessionStorage.removeItem(kunci);
  } catch {
    /* penyimpanan tidak tersedia: sesi hanya hidup selama halaman terbuka */
  }
}

export const getAccessToken = () => baca(ACCESS);
export const getRefreshToken = () => baca(REFRESH);

export function simpanToken({ access, refresh }) {
  if (access) tulis(ACCESS, access);
  if (refresh) tulis(REFRESH, refresh);
}

export function hapusToken() {
  tulis(ACCESS, null);
  tulis(REFRESH, null);
}

export const adaSesi = () => Boolean(getAccessToken() || getRefreshToken());
