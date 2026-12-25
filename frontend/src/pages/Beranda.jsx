import { Link } from "react-router";
import { AgendaItem, BeritaCard, LayananCard } from "../components/Cards";
import { ErrorBox, Gambar, JudulBagian, Kosong, Loading } from "../components/Ui";
import { getAgenda, getBerita, getLayanan } from "../lib/api";
import { useSite } from "../lib/contexts";
import { potong } from "../lib/format";
import { useFetch, usePageTitle } from "../lib/hooks";

// "A, B dan C" -> baris-baris judul besar seperti pada situs referensi.
const barisJudul = (t) => String(t || "").split(/,\s*/).filter(Boolean);

export default function Beranda() {
  const { profil, loading, error, muatUlang } = useSite();
  usePageTitle(
    "Beranda",
    profil ? potong(profil.tentang, 155) : "Website SD IPK Muhammadiyah Delanggu, Klaten.",
  );

  const layanan = useFetch((s) => getLayanan(undefined, s), []);
  const berita = useFetch((s) => getBerita({}, s), []);
  const agenda = useFetch((s) => getAgenda("akan-datang", s), []);

  if (loading) return <Loading teks="Memuat beranda…" />;
  if (error) return <div className="container"><ErrorBox error={error} onRetry={muatUlang} /></div>;
  if (!profil) return <div className="container"><Kosong>Profil belum tersedia.</Kosong></div>;

  const angka = [1, 2, 3]
    .map((i) => ({ label: profil[`angka${i}_label`], nilai: profil[`angka${i}_nilai`] }))
    .filter((a) => a.label && a.nilai);

  // Utamakan "Program Unggulan", lalu isi sisanya dari layanan lain (maks. 3).
  const daftarLayanan = layanan.data
    ? [...layanan.data].sort((a, b) => (b.kategori === "unggulan") - (a.kategori === "unggulan")).slice(0, 3)
    : [];
  const baris = barisJudul(profil.tagline);

  return (
    <>
      <section className="hero" style={profil.gambar_utama ? { "--hero-img": `url("${profil.gambar_utama}")` } : undefined}>
        <div className="container hero-inner">
          <p className="eyebrow eyebrow-light">{profil.nama}</p>
          <h1>
            {baris.length ? baris.map((b, i) => <span key={i}>{b}{i < baris.length - 1 ? "," : ""}</span>) : profil.nama}
          </h1>
          <p className="hero-text">{potong(profil.tentang, 210)}</p>
          <div className="hero-cta">
            <Link to="/profil" className="btn btn-gold">Lihat Cerita Kami</Link>
            <Link to="/kontak" className="btn btn-ghost">Hubungi Kami</Link>
          </div>
        </div>
      </section>

      {angka.length > 0 && (
        <section className="container stats" aria-label="Angka penting">
          {angka.map((a) => (
            <div key={a.label} className="stat">
              <strong>{a.nilai}</strong>
              <span>{a.label}</span>
            </div>
          ))}
        </section>
      )}

      <section className="container section about">
        <div className="about-text">
          <p className="eyebrow">Tentang kami</p>
          <h2>Lebih dari sekadar tempat belajar.</h2>
          <p>{potong(profil.tentang, 520)}</p>
          {profil.organisasi_induk && <p className="muted">Di bawah naungan {profil.organisasi_induk}.</p>}
          <Link to="/profil" className="btn btn-primary">Selengkapnya</Link>
        </div>
        <Gambar className="about-img" src={profil.gambar_utama} alt={`Gedung ${profil.nama_singkat}`} label={profil.nama_singkat} />
      </section>

      <section className="section section-tint">
        <div className="container">
          <JudulBagian
            label="Program unggulan"
            judul="Mengembangkan potensi, mempersiapkan masa depan"
            aksi={<Link to="/layanan" className="more">Semua program →</Link>}
          />
          {layanan.loading && <Loading />}
          {layanan.error && <ErrorBox error={layanan.error} onRetry={layanan.muatUlang} />}
          {layanan.data && daftarLayanan.length === 0 && <Kosong>Belum ada program.</Kosong>}
          <div className="grid grid-3">
            {daftarLayanan.map((l) => <LayananCard key={l.id} layanan={l} />)}
          </div>
        </div>
      </section>

      <section className="container section">
        <JudulBagian
          label="Kegiatan kami"
          judul="Berita terbaru"
          aksi={<Link to="/berita" className="more">Semua berita →</Link>}
        />
        {berita.loading && <Loading />}
        {berita.error && <ErrorBox error={berita.error} onRetry={berita.muatUlang} />}
        {berita.data && berita.data.results.length === 0 && <Kosong>Belum ada berita.</Kosong>}
        <div className="grid grid-3">
          {berita.data?.results.slice(0, 3).map((b) => <BeritaCard key={b.id} berita={b} />)}
        </div>
      </section>

      <section className="section section-tint">
        <div className="container">
          <JudulBagian
            label="Agenda"
            judul="Agenda mendatang"
            aksi={<Link to="/agenda" className="more">Semua agenda →</Link>}
          />
          {agenda.loading && <Loading />}
          {agenda.error && <ErrorBox error={agenda.error} onRetry={agenda.muatUlang} />}
          {agenda.data && agenda.data.length === 0 && <Kosong>Belum ada agenda mendatang.</Kosong>}
          <ul className="agenda-list">
            {agenda.data?.slice(0, 3).map((a) => <AgendaItem key={a.id} agenda={a} />)}
          </ul>
        </div>
      </section>

      <section className="container section">
        <div className="cta">
          <div>
            <p className="eyebrow eyebrow-light">{profil.nama}</p>
            <h2>Ingin mengenal sekolah kami lebih dekat?</h2>
            <p>Sampaikan pertanyaan Anda, tim kami akan menghubungi Anda kembali.</p>
          </div>
          <div className="hero-cta">
            <Link to="/kontak" className="btn btn-gold">Hubungi kami</Link>
            <Link to="/profil" className="btn btn-ghost">Profil sekolah</Link>
          </div>
        </div>
      </section>
    </>
  );
}
