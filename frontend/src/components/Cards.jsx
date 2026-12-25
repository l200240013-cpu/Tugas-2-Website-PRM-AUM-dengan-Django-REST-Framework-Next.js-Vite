import { Link } from "react-router";
import { bagianTanggal, formatTanggal, labelKategori } from "../lib/format";
import { Gambar } from "./Ui";

export function BeritaCard({ berita }) {
  return (
    <article className="card card-link">
      <Link to={`/berita/${berita.slug}`} className="card-media" tabIndex={-1} aria-hidden="true">
        <Gambar src={berita.gambar_sampul} alt="" label={berita.judul} />
      </Link>
      <div className="card-body">
        <time className="meta" dateTime={berita.tanggal_terbit}>
          {formatTanggal(berita.tanggal_terbit)}
        </time>
        <h3>
          <Link to={`/berita/${berita.slug}`}>{berita.judul}</Link>
        </h3>
        <p>{berita.ringkasan}</p>
        <Link to={`/berita/${berita.slug}`} className="more">
          Baca selengkapnya →
        </Link>
      </div>
    </article>
  );
}

export function LayananCard({ layanan }) {
  return (
    <article className="card card-link">
      <Link to={`/layanan/${layanan.slug}`} className="card-media" tabIndex={-1} aria-hidden="true">
        <Gambar src={layanan.gambar} alt="" label={layanan.nama} />
      </Link>
      <div className="card-body">
        {layanan.kategori && <span className="badge">{labelKategori(layanan.kategori)}</span>}
        <h3>
          <Link to={`/layanan/${layanan.slug}`}>{layanan.nama}</Link>
        </h3>
        <p>{layanan.ringkasan}</p>
        <Link to={`/layanan/${layanan.slug}`} className="more">
          Lihat detail →
        </Link>
      </div>
    </article>
  );
}

export function AgendaItem({ agenda, selesai = false }) {
  const t = bagianTanggal(agenda.waktu_mulai);
  return (
    <li className={`agenda-item${selesai ? " agenda-done" : ""}`}>
      <div className="agenda-date" aria-hidden="true">
        <strong>{t.hari}</strong>
        <span>{t.bulan}</span>
        <small>{t.tahun}</small>
      </div>
      <div>
        <h3>{agenda.nama}</h3>
        <p className="meta">
          {formatTanggal(agenda.waktu_mulai, { jam: true })} · {agenda.tempat}
        </p>
        {agenda.keterangan && <p>{agenda.keterangan}</p>}
      </div>
    </li>
  );
}

// Navigasi halaman: tombol sebelumnya/berikutnya + nomor halaman sekitar.
export function Pagination({ halaman, total, onUbah }) {
  if (total <= 1) return null;
  const nomor = [];
  for (let i = 1; i <= total; i++) {
    if (i === 1 || i === total || Math.abs(i - halaman) <= 1) nomor.push(i);
    else if (nomor[nomor.length - 1] !== "…") nomor.push("…");
  }
  return (
    <nav className="pagination" aria-label="Navigasi halaman">
      <button type="button" className="btn btn-outline" disabled={halaman <= 1} onClick={() => onUbah(halaman - 1)}>
        ← Sebelumnya
      </button>
      <ul>
        {nomor.map((n, i) => (
          <li key={`${n}-${i}`}>
            {n === "…" ? (
              <span className="dots">…</span>
            ) : (
              <button type="button" className={n === halaman ? "page active" : "page"} aria-current={n === halaman ? "page" : undefined} onClick={() => onUbah(n)}>
                {n}
              </button>
            )}
          </li>
        ))}
      </ul>
      <button type="button" className="btn btn-outline" disabled={halaman >= total} onClick={() => onUbah(halaman + 1)}>
        Berikutnya →
      </button>
    </nav>
  );
}
