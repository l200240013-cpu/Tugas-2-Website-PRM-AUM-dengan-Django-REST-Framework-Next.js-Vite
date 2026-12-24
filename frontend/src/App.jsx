import { Routes, Route } from "react-router";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";

function Profil() {
  return <h1>Profil Sekolah</h1>;
}

function Sejarah() {
  return <h1>Sejarah Sekolah</h1>;
}

function VisiMisi() {
  return <h1>Visi dan Misi Sekolah</h1>;
}

function TenagaPendidik() {
  return <h1>Guru dan Tenaga Kependidikan</h1>;
}

function Pengurus() {
  return <h1>Pengurus Sekolah</h1>;
}

function Program({ judul }) {
  return <h1>{judul}</h1>;
}

function Berita() {
  return <h1>Berita Sekolah</h1>;
}

function Agenda() {
  return <h1>Kegiatan Sekolah</h1>;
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

          {/* TENTANG */}
          <Route path="/profil" element={<Profil />} />
          <Route path="/profil/sejarah" element={<Sejarah />} />
          <Route path="/profil/visi-misi" element={<VisiMisi />} />
          <Route path="/tenaga-pendidik" element={<TenagaPendidik />} />
          <Route path="/pengurus" element={<Pengurus />} />

          {/* PEMBELAJARAN */}
          <Route path="/layanan/unggulan" element={<Program judul="Program Unggulan" />} />
          <Route path="/layanan/pendidikan" element={<Program judul="Program Pendidikan" />} />
          <Route path="/layanan/ekstrakurikuler" element={<Program judul="Ekstrakurikuler" />} />
          <Route path="/layanan/kegiatan" element={<Program judul="Kegiatan Sekolah" />} />

          {/* MENU UTAMA */}
          <Route path="/berita" element={<Berita />} />
          <Route path="/agenda" element={<Agenda />} />
          <Route path="/kontak" element={<Kontak />} />

          {/* 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </>
  );
}

export default App;
