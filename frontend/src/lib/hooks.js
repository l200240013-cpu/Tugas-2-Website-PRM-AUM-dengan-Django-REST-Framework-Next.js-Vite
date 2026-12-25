import { useEffect, useRef, useState } from "react";

// Mengambil data dengan state loading/error. `deps` memicu pengambilan ulang;
// `muatUlang()` mengulang permintaan (tombol "Coba lagi").
export function useFetch(fetcher, deps = []) {
  const [tick, setTick] = useState(0);
  const kunci = `${JSON.stringify(deps)}#${tick}`;
  const [hasil, setHasil] = useState({ kunci: null, data: null, error: null });
  const fetcherRef = useRef(fetcher);

  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  useEffect(() => {
    const ctl = new AbortController();
    fetcherRef.current(ctl.signal)
      .then((data) => setHasil({ kunci, data, error: null }))
      .catch((error) => {
        if (error?.name === "AbortError") return;
        setHasil({ kunci, data: null, error });
      });
    return () => ctl.abort();
  }, [kunci]);

  const selesai = hasil.kunci === kunci;
  return {
    data: selesai ? hasil.data : null,
    error: selesai ? hasil.error : null,
    loading: !selesai,
    muatUlang: () => setTick((t) => t + 1),
  };
}

const NAMA_SITUS = "SD IPK Muhammadiyah Delanggu";

// Judul halaman (<title>) dan meta description per halaman.
export function usePageTitle(judul, deskripsi) {
  useEffect(() => {
    document.title = judul ? `${judul} | ${NAMA_SITUS}` : NAMA_SITUS;
    if (deskripsi) {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement("meta");
        meta.setAttribute("name", "description");
        document.head.appendChild(meta);
      }
      meta.setAttribute("content", deskripsi);
    }
  }, [judul, deskripsi]);
}
