import { createContext, useContext } from "react";

export const SiteContext = createContext({ profil: null, tautan: [], loading: true, error: null });
export const AuthContext = createContext({ masuk: false, kedaluwarsa: false, setMasuk: () => {}, keluar: () => {} });

export const useSite = () => useContext(SiteContext);
export const useAuth = () => useContext(AuthContext);
