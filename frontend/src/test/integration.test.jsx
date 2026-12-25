// Tes integrasi: me-render aplikasi terhadap API Django yang SEDANG BERJALAN.
// Dilewati otomatis jika INTEGRATION_API tidak diatur. Jalankan:
//   INTEGRATION_API=1 VITE_API_URL=http://127.0.0.1:8000/api npx vitest run integration
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import App from "../App";
import { AuthProvider, SiteProvider } from "../components/Providers";

const jalan = Boolean(process.env.INTEGRATION_API);

function tampil(rute) {
  return render(
    <MemoryRouter initialEntries={[rute]}>
      <AuthProvider>
        <SiteProvider>
          <App />
        </SiteProvider>
      </AuthProvider>
    </MemoryRouter>,
  );
}
const T = { timeout: 6000 };
window.scrollTo = () => {}; // jsdom belum mengimplementasikan scrollTo

describe.skipIf(!jalan)("integrasi frontend + API", { timeout: 20000 }, () => {
  beforeEach(() => window.sessionStorage.clear());
  afterEach(cleanup);

  it("Beranda: hero, 3 angka, 3 layanan (unggulan dulu), 3 berita, agenda, footer", async () => {
    tampil("/");
    expect(await screen.findByText(/Mendidik Islami/, {}, T)).toBeTruthy();
    expect(screen.getAllByText("2004").length).toBeGreaterThan(0);
    expect(screen.getByText("Ruang Kelas")).toBeTruthy();
    const cards = await screen.findAllByRole("article", {}, T);
    await waitFor(() => expect(document.querySelectorAll("article.card").length).toBe(6), T);
    expect(screen.getByText("Layanan unggulan 0")).toBeTruthy();
    expect(await screen.findByText("Rapat Komite", {}, T)).toBeTruthy();
    expect(cards.length).toBeGreaterThan(0);
    expect(screen.queryByText("Draf Rahasia")).toBeNull();
    expect(await screen.findByText(/PP Muhammadiyah/, {}, T)).toBeTruthy();
    expect(screen.getByText(/bukan website\s+resmi/)).toBeTruthy();
    expect(document.title).toContain("Beranda");
  });

  it("Profil: misi bernomor, pengurus, guru", async () => {
    tampil("/profil");
    expect(await screen.findByText("Misi dua", {}, T)).toBeTruthy();
    expect(document.querySelectorAll("ol.misi li").length).toBe(3);
    expect(await screen.findByText("Ketua Uji", {}, T)).toBeTruthy();
    expect(await screen.findByText("Guru Uji 2", {}, T)).toBeTruthy();
  });

  it("Layanan: filter kategori memanggil API", async () => {
    tampil("/layanan");
    await waitFor(() => expect(document.querySelectorAll("article.card").length).toBe(5), T);
    fireEvent.click(screen.getByRole("tab", { name: "Ekstrakurikuler" }));
    await waitFor(() => expect(document.querySelectorAll("article.card").length).toBe(1), T);
    fireEvent.click(screen.getByRole("tab", { name: "Program Unggulan" }));
    await waitFor(() => expect(document.querySelectorAll("article.card").length).toBe(2), T);
  });

  it("Layanan detail + slug tidak ada = 404", async () => {
    tampil("/layanan/layanan-unggulan-0");
    expect(await screen.findByRole("heading", { name: "Layanan unggulan 0" }, T)).toBeTruthy();
    cleanup();
    tampil("/layanan/tidak-ada");
    expect(await screen.findByText("Halaman tidak ditemukan", {}, T)).toBeTruthy();
  });

  it("Berita: 6 per halaman, halaman 2, pencarian", async () => {
    tampil("/berita");
    await waitFor(() => expect(document.querySelectorAll("article.card").length).toBe(6), T);
    expect(screen.getByText("8 berita.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Berikutnya →" }));
    await waitFor(() => expect(document.querySelectorAll("article.card").length).toBe(2), T);
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "pengajian" } });
    fireEvent.click(screen.getByRole("button", { name: "Cari" }));
    await waitFor(() => expect(document.querySelectorAll("article.card").length).toBe(1), T);
    expect(screen.getByText(/Menampilkan 1 hasil/)).toBeTruthy();
  });

  it("Berita: pencarian tanpa hasil + halaman di luar rentang", async () => {
    tampil("/berita?q=zzzzzz");
    expect(await screen.findByText(/Tidak ada berita yang cocok/, {}, T)).toBeTruthy();
    cleanup();
    tampil("/berita?page=99");
    expect(await screen.findByText(/Halaman ini tidak ada/, {}, T)).toBeTruthy();
  });

  it("Berita detail: terbit tampil; draf dan slug asing = 404; judul halaman", async () => {
    tampil("/berita/berita-uji-0");
    expect(await screen.findByRole("heading", { name: "Berita Uji 0" }, T)).toBeTruthy();
    await waitFor(() => expect(document.title).toContain("Berita Uji 0"));
    expect(await screen.findByText("Berita lainnya", {}, T)).toBeTruthy();
    cleanup();
    tampil("/berita/draf-rahasia");
    expect(await screen.findByText("Halaman tidak ditemukan", {}, T)).toBeTruthy();
  });

  it("Agenda: dipisah akan datang / terlaksana", async () => {
    tampil("/agenda");
    expect(await screen.findByText("Rapat Komite", {}, T)).toBeTruthy();
    expect(await screen.findByText("Bakti Sosial", {}, T)).toBeTruthy();
  });

  it("Kontak: error per field dari API, lalu sukses mengosongkan formulir", async () => {
    tampil("/kontak");
    await screen.findAllByText(/Jl\. Uji No\. 1/, {}, T);
    fireEvent.change(screen.getByLabelText("Nama"), { target: { value: "Siti" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "bukan-email" } });
    fireEvent.change(screen.getByLabelText("Subjek"), { target: { value: "Halo" } });
    fireEvent.change(screen.getByLabelText("Pesan"), { target: { value: "pendek" } });
    fireEvent.click(screen.getByRole("button", { name: "Kirim pesan" }));
    expect(await screen.findByText("Pesan minimal 20 karakter.", {}, T)).toBeTruthy();
    const kotakEmail = screen.getByLabelText("Email").closest(".field");
    expect(within(kotakEmail).getByText(/format yang benar/i)).toBeTruthy();
    expect(screen.getByLabelText("Nama").value).toBe("Siti"); // isian tidak hilang saat gagal

    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "siti@contoh.id" } });
    fireEvent.change(screen.getByLabelText("Pesan"), { target: { value: "Saya ingin menanyakan jadwal kunjungan sekolah." } });
    fireEvent.click(screen.getByRole("button", { name: "Kirim pesan" }));
    expect(await screen.findByText(/Pesan Anda sudah terkirim/, {}, T)).toBeTruthy();
    expect(screen.getByLabelText("Nama").value).toBe("");
  });

  it("/kelola tanpa login diarahkan ke /masuk", async () => {
    tampil("/kelola");
    expect(await screen.findByRole("heading", { name: "Masuk pengurus" }, T)).toBeTruthy();
  });

  it("Login salah menampilkan pesan jelas", async () => {
    tampil("/masuk");
    fireEvent.change(screen.getByLabelText("Username"), { target: { value: "staf" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "salah" } });
    fireEvent.click(screen.getByRole("button", { name: "Masuk" }));
    expect(await screen.findByText(/Username atau password salah/, {}, T)).toBeTruthy();
  });

  it("Staf: login -> dashboard (termasuk draf), pesan, tandai dibaca, keluar", async () => {
    tampil("/masuk");
    fireEvent.change(screen.getByLabelText("Username"), { target: { value: "staf" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "rahasia123" } });
    fireEvent.click(screen.getByRole("button", { name: "Masuk" }));
    expect(await screen.findByRole("heading", { name: "Dashboard pengurus" }, T)).toBeTruthy();
    expect(window.sessionStorage.getItem("prm.access")).toBeTruthy();
    expect(await screen.findByText("Draf Rahasia", {}, T)).toBeTruthy();

    fireEvent.click(screen.getByRole("tab", { name: /Pesan masuk/ }));
    fireEvent.click(await screen.findByRole("button", { name: /Tanya PPDB/ }, T));
    fireEvent.click(await screen.findByRole("button", { name: "Tandai sudah dibaca" }, T));
    await waitFor(() => expect(screen.queryByRole("button", { name: "Tandai sudah dibaca" })).toBeNull(), T);

    fireEvent.click(screen.getByRole("button", { name: "Keluar" }));
    expect(await screen.findByRole("heading", { name: "Masuk pengurus" }, T)).toBeTruthy();
    expect(window.sessionStorage.getItem("prm.access")).toBeNull();
  });

  it("Dashboard: tambah berita (tanpa gambar) lalu ubah status dan hapus", async () => {
    tampil("/masuk");
    fireEvent.change(screen.getByLabelText("Username"), { target: { value: "staf" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "rahasia123" } });
    fireEvent.click(screen.getByRole("button", { name: "Masuk" }));
    await screen.findByRole("heading", { name: "Dashboard pengurus" }, T);

    fireEvent.click(await screen.findByRole("button", { name: "+ Tambah berita" }, T));
    fireEvent.click(screen.getByRole("button", { name: "Simpan" }));
    expect(await screen.findAllByText(/tidak boleh kosong|wajib diisi|required/i, {}, T)).toBeTruthy(); // error per field dari API

    fireEvent.change(screen.getByLabelText("Judul"), { target: { value: "Berita Dari Tes" } });
    fireEvent.change(screen.getByLabelText(/Ringkasan/), { target: { value: "Ringkas" } });
    fireEvent.change(screen.getByLabelText("Isi berita"), { target: { value: "Isi lengkap berita." } });
    fireEvent.change(screen.getByLabelText("Status"), { target: { value: "terbit" } });
    fireEvent.click(screen.getByRole("button", { name: "Simpan" }));
    expect(await screen.findByText("Berita Dari Tes", {}, T)).toBeTruthy();

    const baris = screen.getByText("Berita Dari Tes").closest("tr");
    fireEvent.click(within(baris).getByRole("button", { name: "Hapus" }));
    fireEvent.click(within(baris).getByRole("button", { name: "Ya, hapus" }));
    await waitFor(() => expect(screen.queryByText("Berita Dari Tes")).toBeNull(), T);
  });

  it("Akun non-staf: dashboard menampilkan pesan tanpa akses", async () => {
    tampil("/masuk");
    fireEvent.change(screen.getByLabelText("Username"), { target: { value: "biasa" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "rahasia123" } });
    fireEvent.click(screen.getByRole("button", { name: "Masuk" }));
    expect(await screen.findByText(/tidak memiliki akses staf/, {}, T)).toBeTruthy();
  });

  it("URL tidak dikenal = halaman 404 buatan sendiri", async () => {
    tampil("/halaman/ngawur");
    expect(await screen.findByText("Halaman tidak ditemukan", {}, T)).toBeTruthy();
  });
});
