import { useEffect, useState } from "react";
import { getProfil, getTautan, ApiError } from "../lib/api";
import { AuthContext, SiteContext } from "../lib/contexts";
import { useFetch } from "../lib/hooks";
import { adaSesi, hapusToken } from "../lib/session";

// Profil + tautan dimuat sekali dan dipakai header, footer, dan beranda.
export function SiteProvider({ children }) {
  const profil = useFetch((s) => getProfil(s), []);
  const tautan = useFetch((s) => getTautan(s), []);
  const profilKosong = profil.error instanceof ApiError && profil.error.status === 404;
  const nilai = {
    profil: profil.data,
    tautan: tautan.data || [],
    loading: profil.loading,
    error: profilKosong ? null : profil.error,
    muatUlang: profil.muatUlang,
  };
  return <SiteContext.Provider value={nilai}>{children}</SiteContext.Provider>;
}

export function AuthProvider({ children }) {
  const [masuk, setMasuk] = useState(adaSesi());
  const [kedaluwarsa, setKedaluwarsa] = useState(false);

  useEffect(() => {
    const habis = () => {
      setMasuk(false);
      setKedaluwarsa(true);
    };
    window.addEventListener("auth:expired", habis);
    return () => window.removeEventListener("auth:expired", habis);
  }, []);

  const keluar = () => {
    hapusToken();
    setKedaluwarsa(false);
    setMasuk(false);
  };
  const setLogin = () => {
    setKedaluwarsa(false);
    setMasuk(true);
  };

  return <AuthContext.Provider value={{ masuk, kedaluwarsa, setMasuk: setLogin, keluar }}>{children}</AuthContext.Provider>;
}
