import { Link } from "react-router";
import { useSite } from "../lib/contexts";
import { Logo } from "./Navbar";

export default function Footer() {
  const { profil, tautan } = useSite();
  const tahun = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <div className="footer-brand">
            <Logo ukuran={40} />
            <strong>{profil?.nama || "SD IPK Muhammadiyah Delanggu"}</strong>
          </div>
          {profil?.alamat && <p>{profil.alamat}</p>}
          <ul className="footer-contact">
            {profil?.telepon && <li>Telepon: {profil.telepon}</li>}
            {profil?.email && (
              <li>
                Email: <a href={`mailto:${profil.email}`}>{profil.email}</a>
              </li>
            )}
            {profil?.jam_layanan && <li>{profil.jam_layanan}</li>}
          </ul>
        </div>

        <div>
          <h2>Menu</h2>
          <ul>
            <li>
              <Link to="/profil">Profil</Link>
            </li>
            <li>
              <Link to="/layanan">Layanan &amp; Program</Link>
            </li>
            <li>
              <Link to="/berita">Berita</Link>
            </li>
            <li>
              <Link to="/agenda">Agenda</Link>
            </li>
            <li>
              <Link to="/kontak">Kontak</Link>
            </li>
            <li>
              <Link to="/masuk">Masuk pengurus</Link>
            </li>
          </ul>
        </div>

        <div>
          <h2>Tautan terkait</h2>
          {tautan.length === 0 ? (
            <p className="muted">Belum ada tautan.</p>
          ) : (
            <ul>
              {tautan.map((t) => (
                <li key={t.id}>
                  <a href={t.url} target="_blank" rel="noopener noreferrer">
                    {t.nama} ↗
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="footer-note">
        <div className="container">
          <p>Website ini dibuat untuk tugas kuliah Pemrograman Web berbasis Framework, bukan website resmi SD IPK Muhammadiyah Delanggu.</p>
          <p className="small">Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via Wikimedia Commons, lisensi CC BY-SA 4.0. Foto dan data bersumber dari pihak sekolah; lihat tabel sumber di README repositori.</p>
          <p className="small">© {tahun} SD IPK Muhammadiyah Delanggu (konten) · Dikembangkan untuk keperluan akademik.</p>
        </div>
      </div>
    </footer>
  );
}
