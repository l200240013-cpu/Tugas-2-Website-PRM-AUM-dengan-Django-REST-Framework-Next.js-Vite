import { Link } from "react-router";
import { usePageTitle } from "../lib/hooks";

export default function NotFound({ pesan = "Halaman yang Anda cari tidak ada atau sudah dipindahkan." }) {
  usePageTitle("404 - Halaman tidak ditemukan");
  return (
    <section className="container notfound">
      <p className="code">404</p>
      <h1>Halaman tidak ditemukan</h1>
      <p>{pesan}</p>
      <Link to="/" className="btn btn-primary">Kembali ke beranda</Link>
    </section>
  );
}
