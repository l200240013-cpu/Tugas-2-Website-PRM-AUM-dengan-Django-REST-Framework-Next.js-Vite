import { Routes, Route } from "react-router";
import Navbar from "./components/Navbar";
import "./components/Navbar.css";

function Home() {
  return <h1>Beranda SD IPK Muhammadiyah Delanggu</h1>;
}

function Profil() {
  return <h1>Profil Sekolah</h1>;
}

function Layanan() {
  return <h1>Layanan Sekolah</h1>;
}

function Berita() {
  return <h1>Berita Sekolah</h1>;
}

function Agenda() {
  return <h1>Agenda Sekolah</h1>;
}

function Kontak() {
  return <h1>Kontak Sekolah</h1>;
}

function NotFound() {
  return <h1>404 - Halaman tidak ditemukan</h1>;
}

function App() {
  return (
    <>
      <Navbar />

      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/profil" element={<Profil />} />
          <Route path="/layanan" element={<Layanan />} />
          <Route path="/berita" element={<Berita />} />
          <Route path="/agenda" element={<Agenda />} />
          <Route path="/kontak" element={<Kontak />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </>
  );
}

export default App;
