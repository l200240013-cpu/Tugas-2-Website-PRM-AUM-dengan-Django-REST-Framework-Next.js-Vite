import { Route, Routes } from "react-router";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import Agenda from "./pages/Agenda";
import Beranda from "./pages/Beranda";
import Berita from "./pages/Berita";
import BeritaDetail from "./pages/BeritaDetail";
import Kelola from "./pages/Kelola";
import Kontak from "./pages/Kontak";
import Layanan from "./pages/Layanan";
import LayananDetail from "./pages/LayananDetail";
import Masuk from "./pages/Masuk";
import NotFound from "./pages/NotFound";
import Profil from "./pages/Profil";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Beranda />} />
        <Route path="/profil" element={<Profil />} />
        <Route path="/layanan" element={<Layanan />} />
        <Route path="/layanan/:slug" element={<LayananDetail />} />
        <Route path="/berita" element={<Berita />} />
        <Route path="/berita/:slug" element={<BeritaDetail />} />
        <Route path="/agenda" element={<Agenda />} />
        <Route path="/kontak" element={<Kontak />} />
        <Route path="/masuk" element={<Masuk />} />
        <Route path="/kelola" element={<ProtectedRoute><Kelola /></ProtectedRoute>} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
