import { useState } from "react";
import { useSearchParams } from "react-router";
import { BeritaCard, Pagination } from "../components/Cards";
import { ErrorBox, HeroHalaman, Kosong, Loading } from "../components/Ui";
import { ApiError, getBerita } from "../lib/api";
import { useFetch, usePageTitle } from "../lib/hooks";

const PER_HALAMAN = 6;

export default function Berita() {
  usePageTitle("Berita", "Berita dan kabar terbaru dari sekolah.");
  const [params, setParams] = useSearchParams();
  const halaman = Math.max(1, parseInt(params.get("page") || "1", 10) || 1);
  const q = params.get("q") || "";
  const [kata, setKata] = useState(q);

  const { data, error, loading, muatUlang } = useFetch(
    (s) => getBerita({ page: halaman > 1 ? halaman : undefined, search: q }, s),
    [halaman, q],
  );

  const ubah = (page, cari = q) => {
    const baru = new URLSearchParams();
    if (cari) baru.set("q", cari);
    if (page > 1) baru.set("page", String(page));
    setParams(baru);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cari = (e) => {
    e.preventDefault();
    ubah(1, kata.trim());
  };
  const reset = () => {
    setKata("");
    ubah(1, "");
  };

  const diluarRentang = error instanceof ApiError && error.status === 404;
  const total = data ? Math.max(1, Math.ceil(data.count / PER_HALAMAN)) : 1;

  return (
    <>
      <HeroHalaman judul="Berita" deskripsi="Kabar dan kegiatan terbaru dari sekolah." />
      <section className="container section">
        <form className="searchbar" role="search" onSubmit={cari}>
          <label htmlFor="cari-berita" className="sr-only">Cari berita</label>
          <input
            id="cari-berita"
            type="search"
            placeholder="Cari judul atau isi berita…"
            value={kata}
            onChange={(e) => setKata(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">Cari</button>
          {q && <button type="button" className="btn btn-outline" onClick={reset}>Hapus pencarian</button>}
        </form>

        {loading && <Loading />}
        {diluarRentang && (
          <Kosong>
            Halaman ini tidak ada.{" "}
            <button type="button" className="linklike" onClick={() => ubah(1)}>Kembali ke halaman 1</button>
          </Kosong>
        )}
        {error && !diluarRentang && <ErrorBox error={error} onRetry={muatUlang} />}

        {data && (
          <>
            <p className="muted result-info">
              {q ? <>Menampilkan {data.count} hasil untuk “{q}”.</> : <>{data.count} berita.</>}
            </p>
            {data.results.length === 0 ? (
              <Kosong>{q ? "Tidak ada berita yang cocok dengan pencarian Anda." : "Belum ada berita."}</Kosong>
            ) : (
              <div className="grid grid-3">{data.results.map((b) => <BeritaCard key={b.id} berita={b} />)}</div>
            )}
            <Pagination halaman={halaman} total={total} onUbah={(p) => ubah(p)} />
          </>
        )}
      </section>
    </>
  );
}
