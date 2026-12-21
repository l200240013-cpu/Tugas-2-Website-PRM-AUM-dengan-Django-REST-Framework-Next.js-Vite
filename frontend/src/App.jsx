import { Routes, Route, Link } from "react-router";

function Home() {
  return <h1>Beranda SD IPK Muhammadiyah Delanggu</h1>;
}

function Profil() {
  return <h1>Profil Sekolah</h1>;
}

function Berita() {
  return <h1>Berita Sekolah</h1>;
}

function NotFound() {
  return <h1>404 - Halaman tidak ditemukan</h1>;
}

function App() {
  return (
    <div>
      <nav>
        <Link to="/">Beranda</Link> | <Link to="/profil">Profil</Link> | <Link to="/berita">Berita</Link>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/profil" element={<Profil />} />
        <Route path="/berita" element={<Berita />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
}

export default App;
