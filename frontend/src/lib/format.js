const ZONA = "Asia/Jakarta";

export function formatTanggal(iso, { jam = false } = {}) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const opsi = { day: "numeric", month: "long", year: "numeric", timeZone: ZONA };
  if (jam) Object.assign(opsi, { hour: "2-digit", minute: "2-digit" });
  const teks = new Intl.DateTimeFormat("id-ID", opsi).format(d);
  return jam ? `${teks} WIB` : teks;
}

export function bagianTanggal(iso) {
  const d = new Date(iso);
  const f = (o) => new Intl.DateTimeFormat("id-ID", { ...o, timeZone: ZONA }).format(d);
  return { hari: f({ day: "2-digit" }), bulan: f({ month: "short" }), tahun: f({ year: "numeric" }) };
}

// Nilai <input type="datetime-local"> (waktu setempat) dari ISO.
export function keInputLokal(iso) {
  const d = iso ? new Date(iso) : new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

export const dariInputLokal = (nilai) => new Date(nilai).toISOString();

export const paragraf = (teks) =>
  String(teks || "").split(/\n+/).map((s) => s.trim()).filter(Boolean);

export function potong(teks, maks = 180) {
  const t = String(teks || "").replace(/\s+/g, " ").trim();
  if (t.length <= maks) return t;
  return `${t.slice(0, maks).replace(/\s+\S*$/, "")}…`;
}

export const inisial = (nama) =>
  String(nama || "?").replace(/[.,]/g, " ").split(/\s+/).filter(Boolean).slice(0, 2)
    .map((k) => k[0].toUpperCase()).join("");

export const KATEGORI_LAYANAN = {
  unggulan: "Program Unggulan",
  ekstrakurikuler: "Ekstrakurikuler",
  pendidikan: "Program Pendidikan",
  kegiatan: "Kegiatan Sekolah",
};
export const labelKategori = (k) => KATEGORI_LAYANAN[k] || k;
