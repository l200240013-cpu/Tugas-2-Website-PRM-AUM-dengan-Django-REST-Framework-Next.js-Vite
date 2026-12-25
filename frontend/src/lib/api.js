import {
  getAccessToken,
  getRefreshToken,
  hapusToken,
  simpanToken,
} from "./session";

// URL API dibaca dari environment variable saat build (lihat .env.example).
const base = () => (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(status, data, pesan) {
    super(pesan);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

function pesanDariData(status, data) {
  if (status === 0) return "Tidak dapat terhubung ke server. Periksa koneksi Anda atau coba lagi nanti.";
  if (data && typeof data.detail === "string") return data.detail;
  if (status === 404) return "Data tidak ditemukan.";
  if (status === 429) return "Terlalu banyak permintaan. Silakan coba lagi beberapa saat lagi.";
  if (status >= 500) return "Server sedang bermasalah. Silakan coba lagi nanti.";
  return `Permintaan gagal (kode ${status}).`;
}

function bangunUrl(path, query) {
  const qs = new URLSearchParams();
  Object.entries(query || {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") qs.set(k, v);
  });
  const s = qs.toString();
  return `${base()}${path}${s ? `?${s}` : ""}`;
}

async function kirim(path, { method = "GET", body, query, token, signal } = {}) {
  if (!base()) {
    throw new ApiError(0, null, "VITE_API_URL belum diatur. Salin .env.example menjadi .env lalu jalankan ulang.");
  }
  const headers = { Accept: "application/json" };
  let payload;
  if (body instanceof FormData) {
    payload = body; // browser mengisi Content-Type + boundary sendiri
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(bangunUrl(path, query), { method, headers, body: payload, signal });
  } catch (err) {
    if (err?.name === "AbortError") throw err;
    throw new ApiError(0, null, pesanDariData(0));
  }

  let data = null;
  if (res.status !== 204) {
    try {
      data = await res.json();
    } catch {
      data = null;
    }
  }
  if (!res.ok) throw new ApiError(res.status, data, pesanDariData(res.status, data));
  return data;
}

// ---- Sesi & refresh token ---------------------------------------------

let sedangRefresh = null;

async function segarkanToken() {
  const refresh = getRefreshToken();
  if (!refresh) throw new ApiError(401, null, "Sesi berakhir.");
  if (!sedangRefresh) {
    sedangRefresh = kirim("/auth/token/refresh/", { method: "POST", body: { refresh } })
      .then((d) => simpanToken({ access: d.access, refresh: d.refresh }))
      .finally(() => {
        sedangRefresh = null;
      });
  }
  return sedangRefresh;
}

function sesiBerakhir() {
  hapusToken();
  window.dispatchEvent(new Event("auth:expired"));
}

// Permintaan terautentikasi: jika access token kedaluwarsa (401), coba
// perbarui sekali dengan refresh token; jika gagal, sesi diakhiri.
async function kirimAuth(path, opsi = {}) {
  try {
    return await kirim(path, { ...opsi, token: getAccessToken() });
  } catch (err) {
    if (!(err instanceof ApiError) || err.status !== 401) throw err;
    try {
      await segarkanToken();
    } catch {
      sesiBerakhir();
      throw err;
    }
    return kirim(path, { ...opsi, token: getAccessToken() });
  }
}

// DRF bisa mengembalikan array biasa atau {count, results}.
export const keDaftar = (d) => (Array.isArray(d) ? d : d?.results ?? []);

// ---- Endpoint publik ----------------------------------------------------

export const getProfil = (signal) => kirim("/profil/", { signal });
export const getPengurus = (signal) => kirim("/pengurus/", { signal }).then(keDaftar);
export const getTenagaPendidik = (signal) => kirim("/tenaga-pendidik/", { signal }).then(keDaftar);
export const getLayanan = (kategori, signal) =>
  kirim("/layanan/", { query: { kategori }, signal }).then(keDaftar);
export const getLayananDetail = (slug, signal) =>
  kirim(`/layanan/${encodeURIComponent(slug)}/`, { signal });
export const getBerita = ({ page, search }, signal) =>
  kirim("/berita/", { query: { page, search }, signal });
export const getBeritaDetail = (slug, signal) =>
  kirim(`/berita/${encodeURIComponent(slug)}/`, { signal });
export const getAgenda = (waktu, signal) =>
  kirim("/agenda/", { query: { waktu }, signal }).then(keDaftar);
export const getTautan = (signal) => kirim("/tautan/", { signal }).then(keDaftar);
export const kirimPesan = (data) => kirim("/pesan/", { method: "POST", body: data });

// ---- Autentikasi & kelola (khusus staf) --------------------------------

export async function masuk(username, password) {
  const d = await kirim("/auth/token/", { method: "POST", body: { username, password } });
  simpanToken(d);
  return d;
}

export const kelolaBerita = {
  daftar: () => kirimAuth("/kelola/berita/").then(keDaftar),
  buat: (formData) => kirimAuth("/kelola/berita/", { method: "POST", body: formData }),
  ubah: (id, formData) => kirimAuth(`/kelola/berita/${id}/`, { method: "PATCH", body: formData }),
  hapus: (id) => kirimAuth(`/kelola/berita/${id}/`, { method: "DELETE" }),
};

export const kelolaPesan = {
  daftar: () => kirimAuth("/kelola/pesan/").then(keDaftar),
  tandaiDibaca: (id) =>
    kirimAuth(`/kelola/pesan/${id}/`, { method: "PATCH", body: { sudah_dibaca: true } }),
};
