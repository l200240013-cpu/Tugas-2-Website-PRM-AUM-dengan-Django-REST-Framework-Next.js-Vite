import { Link, NavLink } from "react-router";

function Navbar() {
  const menu = [
    { label: "Beranda", path: "/" },
    { label: "Profil", path: "/profil" },
    { label: "Layanan", path: "/layanan" },
    { label: "Berita", path: "/berita" },
    { label: "Agenda", path: "/agenda" },
    { label: "Kontak", path: "/kontak" },
  ];

  return (
    <header className="navbar">
      <Link to="/" className="navbar-brand">
        <div className="navbar-logo">SD</div>
        <div className="navbar-school">
          <strong>SD IPK Muhammadiyah</strong>
          <span>Delanggu, Klaten</span>
        </div>
      </Link>

      <nav className="navbar-menu">
        {menu.map((item) => (
          <NavLink key={item.path} to={item.path} end={item.path === "/"} className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
            {item.label}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}

export default Navbar;
