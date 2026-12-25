import { ErrorBox, Gambar, HeroHalaman, JudulBagian, Kosong, Loading } from "../components/Ui";
import { getPengurus, getTenagaPendidik } from "../lib/api";
import { useSite } from "../lib/contexts";
import { paragraf, potong } from "../lib/format";
import { useFetch, usePageTitle } from "../lib/hooks";

function Orang({ orang, periode = true }) {
  return (
    <li className="person">
      <Gambar className="person-photo" src={orang.foto} alt={`Foto ${orang.nama}`} label={orang.nama} />
      <strong>{orang.nama}</strong>
      <span>{orang.jabatan}</span>
      {periode && orang.periode && <small>Periode {orang.periode}</small>}
    </li>
  );
}

export default function Profil() {
  const { profil, loading, error, muatUlang } = useSite();
  usePageTitle("Profil", profil ? potong(profil.tentang, 155) : "Profil, sejarah, visi dan misi sekolah.");
  const pengurus = useFetch((s) => getPengurus(s), []);
  const guru = useFetch((s) => getTenagaPendidik(s), []);

  if (loading) return <Loading teks="Memuat profil…" />;
  if (error) return <div className="container"><ErrorBox error={error} onRetry={muatUlang} /></div>;
  if (!profil) return <div className="container"><Kosong>Profil belum tersedia.</Kosong></div>;

  const misi = paragraf(profil.misi);

  return (
    <>
      <HeroHalaman judul="Profil" deskripsi={profil.nama} />

      <section className="container section prose-wrap">
        <div className="prose">
          <h2>Tentang</h2>
          {paragraf(profil.tentang).map((p, i) => <p key={i}>{p}</p>)}
          {profil.organisasi_induk && <p className="muted">Organisasi induk: {profil.organisasi_induk}</p>}

          {profil.sejarah && (
            <>
              <h2>Sejarah</h2>
              {paragraf(profil.sejarah).map((p, i) => <p key={i}>{p}</p>)}
            </>
          )}
        </div>
        <Gambar className="side-img" src={profil.gambar_utama} alt={profil.nama} label={profil.nama_singkat} />
      </section>

      <section className="section section-tint">
        <div className="container two-col">
          <div className="panel">
            <h2>Visi</h2>
            <p>{profil.visi || "Belum tersedia."}</p>
          </div>
          <div className="panel">
            <h2>Misi</h2>
            {misi.length ? <ol className="misi">{misi.map((m, i) => <li key={i}>{m}</li>)}</ol> : <p>Belum tersedia.</p>}
          </div>
        </div>
      </section>

      <section className="container section">
        <JudulBagian label="Susunan" judul="Pengurus" />
        {pengurus.loading && <Loading />}
        {pengurus.error && <ErrorBox error={pengurus.error} onRetry={pengurus.muatUlang} />}
        {pengurus.data && pengurus.data.length === 0 && <Kosong>Data pengurus belum tersedia.</Kosong>}
        <ul className="people">{pengurus.data?.map((p) => <Orang key={p.id} orang={p} />)}</ul>
      </section>

      <section className="section section-tint">
        <div className="container">
          <JudulBagian label="Tenaga pendidik" judul="Guru dan tenaga kependidikan" />
          {guru.loading && <Loading />}
          {guru.error && <ErrorBox error={guru.error} onRetry={guru.muatUlang} />}
          {guru.data && guru.data.length === 0 && <Kosong>Data guru belum tersedia.</Kosong>}
          <ul className="people people-small">{guru.data?.map((g) => <Orang key={g.id} orang={g} periode={false} />)}</ul>
        </div>
      </section>
    </>
  );
}
