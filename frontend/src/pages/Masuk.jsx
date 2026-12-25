import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router";
import { ApiError, masuk } from "../lib/api";
import { useAuth } from "../lib/contexts";
import { usePageTitle } from "../lib/hooks";

export default function Masuk() {
  usePageTitle("Masuk pengurus");
  const { masuk: sudahMasuk, kedaluwarsa, setMasuk } = useAuth();
  const navigate = useNavigate();
  const lokasi = useLocation();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [galat, setGalat] = useState("");
  const [proses, setProses] = useState(false);

  if (sudahMasuk) return <Navigate to="/kelola" replace />;

  const kirim = async (e) => {
    e.preventDefault();
    setProses(true);
    setGalat("");
    try {
      await masuk(username.trim(), password);
      setMasuk();
      navigate(lokasi.state?.dari || "/kelola", { replace: true });
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) setGalat("Username atau password salah. Silakan periksa kembali.");
      else if (err instanceof ApiError && err.status === 400) setGalat("Username dan password wajib diisi.");
      else setGalat(err.message);
    } finally {
      setProses(false);
    }
  };

  return (
    <section className="container section login">
      <form className="panel form" onSubmit={kirim} noValidate>
        <h1>Masuk pengurus</h1>
        <p className="muted">Khusus pengurus yang mengelola berita dan pesan masuk.</p>
        {kedaluwarsa && <p className="alert alert-error" role="alert">Sesi Anda sudah berakhir. Silakan masuk kembali.</p>}
        {galat && <p className="alert alert-error" role="alert">{galat}</p>}
        <div className="field">
          <label htmlFor="username">Username</label>
          <input id="username" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <button className="btn btn-primary" type="submit" disabled={proses}>{proses ? "Memproses…" : "Masuk"}</button>
      </form>
    </section>
  );
}
