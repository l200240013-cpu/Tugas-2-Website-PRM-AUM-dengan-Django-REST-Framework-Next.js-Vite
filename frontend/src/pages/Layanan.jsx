import { useState } from "react";
import { LayananCard } from "../components/Cards";
import { ErrorBox, HeroHalaman, Kosong, Loading } from "../components/Ui";
import { getLayanan } from "../lib/api";
import { KATEGORI_LAYANAN } from "../lib/format";
import { useFetch, usePageTitle } from "../lib/hooks";
import { useSearchParams } from "react-router";


export default function Layanan() {
  usePageTitle("Layanan & Program", "Program unggulan, pendidikan, ekstrakurikuler, dan kegiatan sekolah.");
  const [params, setParams] = useSearchParams();
  const kategori = params.get("kategori") || "";
  const setKategori = (nilai) => setParams(nilai ? { kategori: nilai } : {});
  const { data, error, loading, muatUlang } = useFetch((s) => getLayanan(kategori || undefined, s), [kategori]);

  return (
    <>
      <HeroHalaman judul="Layanan & Program" deskripsi="Program unggulan, pendidikan, ekstrakurikuler, dan kegiatan sekolah." />
      <section className="container section">
        <div className="tabs" role="tablist" aria-label="Kategori layanan">
          {[["", "Semua"], ...Object.entries(KATEGORI_LAYANAN)].map(([nilai, label]) => (
            <button
              key={nilai || "semua"}
              type="button"
              role="tab"
              aria-selected={kategori === nilai}
              className={kategori === nilai ? "tab active" : "tab"}
              onClick={() => setKategori(nilai)}
            >
              {label}
            </button>
          ))}
        </div>
        {loading && <Loading />}
        {error && <ErrorBox error={error} onRetry={muatUlang} />}
        {data && data.length === 0 && <Kosong>Belum ada layanan pada kategori ini.</Kosong>}
        <div className="grid grid-3">{data?.map((l) => <LayananCard key={l.id} layanan={l} />)}</div>
      </section>
    </>
  );
}
