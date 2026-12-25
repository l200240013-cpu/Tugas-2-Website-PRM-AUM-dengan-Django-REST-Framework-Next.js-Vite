// @vitest-environment node
// Tes integrasi unggah gambar + refresh token (butuh API berjalan; lihat integration.test.jsx).
import { beforeAll, describe, expect, it } from "vitest";

const jalan = Boolean(process.env.INTEGRATION_API);
const penyimpanan = new Map();
const GIF = Uint8Array.from([
  0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 1, 0, 1, 0, 0x80, 0, 0, 0, 0, 0, 0xff, 0xff, 0xff, 0x21, 0xf9, 4, 1, 0, 0, 0, 0,
  0x2c, 0, 0, 0, 0, 1, 0, 1, 0, 0, 2, 2, 0x44, 1, 0, 0x3b,
]);
let kejadian = [];

describe.skipIf(!jalan)("unggah gambar & refresh token", () => {
  let api;
  beforeAll(async () => {
    globalThis.window = {
      sessionStorage: {
        getItem: (k) => (penyimpanan.has(k) ? penyimpanan.get(k) : null),
        setItem: (k, v) => penyimpanan.set(k, v),
        removeItem: (k) => penyimpanan.delete(k),
      },
      dispatchEvent: (e) => kejadian.push(e.type),
    };
    api = await import("../lib/api.js");
  });

  it("login, unggah gambar sampul, URL absolut dapat dibuka, ubah, hapus", async () => {
    await api.masuk("staf", "rahasia123");
    const fd = new FormData();
    fd.append("judul", "Berita Bergambar");
    fd.append("ringkasan", "Ringkas");
    fd.append("isi", "Isi.");
    fd.append("status", "terbit");
    fd.append("tanggal_terbit", new Date(Date.now() - 60000).toISOString());
    fd.append("gambar_sampul", new Blob([GIF], { type: "image/gif" }), "sampul.gif");
    const dibuat = await api.kelolaBerita.buat(fd);
    expect(dibuat.gambar_sampul).toMatch(/^http:\/\/127\.0\.0\.1:8000\/media\/berita\//);

    const publik = await api.getBeritaDetail(dibuat.slug);
    expect(publik.gambar_sampul).toBe(dibuat.gambar_sampul);
    const img = await fetch(publik.gambar_sampul);
    expect(img.status).toBe(200);
    expect(img.headers.get("content-type")).toMatch(/image/);

    const ubah = new FormData();
    ubah.append("status", "draf");
    const diubah = await api.kelolaBerita.ubah(dibuat.id, ubah); // PATCH tanpa gambar baru
    expect(diubah.status).toBe("draf");
    expect(diubah.gambar_sampul).toBe(dibuat.gambar_sampul); // gambar lama dipertahankan
    await expect(api.getBeritaDetail(dibuat.slug)).rejects.toMatchObject({ status: 404 }); // kini draf

    await api.kelolaBerita.hapus(dibuat.id);
    const sisa = await api.kelolaBerita.daftar();
    expect(sisa.find((b) => b.id === dibuat.id)).toBeUndefined();
  });

  it("access token rusak: otomatis di-refresh lalu permintaan diulang", async () => {
    penyimpanan.set("prm.access", "token.rusak.sekali");
    const daftar = await api.kelolaBerita.daftar();
    expect(Array.isArray(daftar)).toBe(true);
    expect(penyimpanan.get("prm.access")).not.toBe("token.rusak.sekali");
  });

  it("access dan refresh rusak: sesi diakhiri + event auth:expired", async () => {
    kejadian = [];
    penyimpanan.set("prm.access", "rusak");
    penyimpanan.set("prm.refresh", "rusak");
    await expect(api.kelolaBerita.daftar()).rejects.toMatchObject({ status: 401 });
    expect(kejadian).toContain("auth:expired");
    expect(penyimpanan.get("prm.access")).toBeUndefined();
  });

  it("server tidak terjangkau -> ApiError status 0 dengan pesan jelas", async () => {
    const asli = globalThis.fetch;
    globalThis.fetch = () => Promise.reject(new TypeError("fetch failed"));
    try {
      await expect(api.getProfil()).rejects.toMatchObject({ status: 0, message: expect.stringMatching(/tidak dapat terhubung/i) });
    } finally {
      globalThis.fetch = asli;
    }
  });
});
