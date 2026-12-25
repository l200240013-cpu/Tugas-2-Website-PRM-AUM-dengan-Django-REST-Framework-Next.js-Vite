import { useState } from "react";
import { Link, NavLink } from "react-router";
import { useAuth, useSite } from "../lib/contexts";
import "./Navbar.css";

const MENU = [
  { label: "Beranda", path: "/" },
  { label: "Profil", path: "/profil" },
  { label: "Layanan", path: "/layanan" },
  { label: "Berita", path: "/berita" },
  { label: "Agenda", path: "/agenda" },
  { label: "Kontak", path: "/kontak" },
];

export function Logo({ ukuran = 46 }) {
  const [gagal, setGagal] = useState(false);
  // Letakkan berkas logo di public/logo-muhammadiyah.svg (lihat README).
  if (gagal) {
    return (
      <div className="navbar-logo" style={{ width: ukuran, height: ukuran }} aria-hidden="true">
        SD
      </div>
    );
  }
  return <img className="navbar-logo-img" src="/images/logo_sekolah.png" alt="" width={ukuran} height={ukuran} onError={() => setGagal(true)} />;
}

function Navbar() {
  const { profil } = useSite();
  const { masuk } = useAuth();
  const [terbuka, setTerbuka] = useState(false);
  const tutup = () => setTerbuka(false);

  return (
    <header className="navbar">
      <Link to="/" className="navbar-brand" onClick={tutup}>
        <Logo />
        <div className="navbar-school">
          <strong>{profil?.nama_singkat || "SD IPK Muhammadiyah"}</strong>
          <span>Delanggu, Klaten</span>
        </div>
      </Link>

      <button type="button" className="navbar-toggle" aria-expanded={terbuka} aria-controls="menu-utama" aria-label={terbuka ? "Tutup menu" : "Buka menu"} onClick={() => setTerbuka((t) => !t)}>
        <span />
        <span />
        <span />
      </button>

      <nav id="menu-utama" className={`navbar-menu${terbuka ? " open" : ""}`} aria-label="Menu utama">
        {MENU.map((item) => (
          <NavLink key={item.path} to={item.path} end={item.path === "/"} onClick={tutup} className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
            {item.label}
          </NavLink>
        ))}
        <Link to={masuk ? "/kelola" : "/masuk"} className="btn btn-primary btn-sm" onClick={tutup}>
          {masuk ? "Dashboard" : "Masuk"}
        </Link>
      </nav>
    </header>
  );
}

export default Navbar;
