import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import ProtectedRoute from "../components/ProtectedRoute";
import { AuthContext } from "../lib/contexts";
import { formatTanggal, inisial, paragraf, potong } from "../lib/format";
import Kontak from "../pages/Kontak";

window.scrollTo = () => {};
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("format", () => {
  it("memformat tanggal Indonesia (zona Asia/Jakarta)", () => {
    expect(formatTanggal("2026-12-21T08:00:00+07:00")).toBe("21 Desember 2026");
    expect(formatTanggal("2026-12-21T08:00:00+07:00", { jam: true })).toMatch(/21 Desember 2026.*08\.00 WIB/);
    expect(formatTanggal(null)).toBe("");
  });
  it("memotong teks di batas kata", () => {
    expect(potong("satu dua tiga empat lima", 12)).toBe("satu dua…");
    expect(potong("pendek", 50)).toBe("pendek");
  });
  it("memecah paragraf dan membuat inisial", () => {
    expect(paragraf("a\n\nb\n  \nc")).toEqual(["a", "b", "c"]);
    expect(inisial("Badri, S.E. S.Pd")).toBe("BS");
  });
});

describe("ProtectedRoute", () => {
  const rute = (masuk) => (
    <AuthContext.Provider value={{ masuk }}>
      <MemoryRouter initialEntries={["/kelola"]}>
        <Routes>
          <Route path="/masuk" element={<p>halaman masuk</p>} />
          <Route path="/kelola" element={<ProtectedRoute><p>rahasia</p></ProtectedRoute>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
  it("mengarahkan ke /masuk jika belum login", () => {
    render(rute(false));
    expect(screen.getByText("halaman masuk")).toBeTruthy();
    expect(screen.queryByText("rahasia")).toBeNull();
  });
  it("menampilkan halaman jika sudah login", () => {
    render(rute(true));
    expect(screen.getByText("rahasia")).toBeTruthy();
  });
});

describe("Formulir kontak (fetch di-mock)", () => {
  const isi = () => {
    fireEvent.change(screen.getByLabelText("Nama"), { target: { value: "Siti" } });
    fireEvent.change(screen.getByLabelText("Pesan"), { target: { value: "pendek" } });
    fireEvent.click(screen.getByRole("button", { name: "Kirim pesan" }));
  };
  const tampil = () => render(<MemoryRouter><Kontak /></MemoryRouter>);

  it("menampilkan error 400 di bawah field yang bersangkutan", async () => {
    vi.stubEnv("VITE_API_URL", "http://api.test/api");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ pesan: ["Pesan minimal 20 karakter."] }), { status: 400 }),
    ));
    tampil();
    isi();
    const err = await screen.findByText("Pesan minimal 20 karakter.");
    expect(err.closest(".field").querySelector("textarea")).toBeTruthy();
    expect(screen.getByLabelText("Nama").value).toBe("Siti");
  });

  it("menampilkan pesan umum saat server tidak terjangkau", async () => {
    vi.stubEnv("VITE_API_URL", "http://api.test/api");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("fetch failed")));
    tampil();
    isi();
    expect(await screen.findByRole("alert")).toBeTruthy();
  });
});
