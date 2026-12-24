import { useState } from "react";
import { Link, NavLink } from "react-router";
import "./Navbar.css";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const profilItems = [
    { label: "Profil Sekolah", path: "/profil" },
    { label: "Sejarah", path: "/profil/sejarah" },
    { label: "Visi dan Misi", path: "/profil/visi-misi" },
    { label: "Guru dan Tenaga Kependidikan", path: "/tenaga-pendidik" },
    { label: "Pengurus", path: "/pengurus" },
  ];

  const programItems = [
    { label: "Program Unggulan", path: "/layanan/unggulan" },
    { label: "Program Pendidikan", path: "/layanan/pendidikan" },
  ];

  const kegiatanItems = [
    { label: "Ekstrakurikuler", path: "/layanan/ekstrakurikuler" },
    { label: "Kegiatan Sekolah", path: "/layanan/kegiatan" },
  ];

  const navItems = [
    { label: "Beranda", path: "/" },
    { label: "Berita", path: "/berita" },
    { label: "Agenda", path: "/agenda" },
    { label: "Kontak", path: "/kontak" },
  ];

  const closeMenu = () => setMenuOpen(false);

  const linkClass = ({ isActive }) => (isActive ? "nav-link active" : "nav-link");

  return (
    <header className="site-header">
      <div className="header-container">
        <Link to="/" className="site-brand" onClick={closeMenu}>
          <div className="brand-logo">
            <img src="/images/logo_sekolah.jpg" alt="Logo SD IPK Muhammadiyah Delanggu" />
          </div>

          <div className="brand-text">
            <strong>SD IPK Muhammadiyah Delanggu</strong>
            {/* <span>Delanggu, Klaten</span> */}
          </div>
        </Link>

        <button type="button" className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Buka menu navigasi" aria-expanded={menuOpen}>
          <span></span>
          <span></span>
          <span></span>
        </button>

        <nav className={`main-navigation ${menuOpen ? "menu-open" : ""}`}>
          <NavLink to="/" end className={linkClass} onClick={closeMenu}>
            Beranda
          </NavLink>

          <div className="navigation-dropdown">
            <button type="button" className="nav-link dropdown-button">
              Tentang <span className="dropdown-arrow">▾</span>
            </button>

            <div className="dropdown-content">
              {profilItems.map((item) => (
                <NavLink key={item.path} to={item.path} className={linkClass} onClick={closeMenu}>
                  {item.label}
                </NavLink>
              ))}
            </div>
          </div>

          <div className="navigation-dropdown">
            <button type="button" className="nav-link dropdown-button">
              Pembelajaran <span className="dropdown-arrow">▾</span>
            </button>

            <div className="dropdown-content">
              {programItems.map((item) => (
                <NavLink key={item.path} to={item.path} className={linkClass} onClick={closeMenu}>
                  {item.label}
                </NavLink>
              ))}
            </div>
          </div>

          <div className="navigation-dropdown">
            <button type="button" className="nav-link dropdown-button">
              Kegiatan <span className="dropdown-arrow">▾</span>
            </button>

            <div className="dropdown-content">
              {kegiatanItems.map((item) => (
                <NavLink key={item.path} to={item.path} className={linkClass} onClick={closeMenu}>
                  {item.label}
                </NavLink>
              ))}
            </div>
          </div>

          <NavLink to="/berita" className={linkClass} onClick={closeMenu}>
            Berita
          </NavLink>

          <NavLink to="/kontak" className={linkClass} onClick={closeMenu}>
            Kontak
          </NavLink>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
