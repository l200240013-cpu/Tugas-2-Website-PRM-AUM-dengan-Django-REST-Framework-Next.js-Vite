import { useState } from "react";
import { HeroHalaman } from "../components/Ui";
import { ApiError, kirimPesan } from "../lib/api";
import { useSite } from "../lib/contexts";
import { usePageTitle } from "../lib/hooks";

const AWAL = { nama: "", email: "", subjek: "", pesan: "" };
const FIELD = [
  ["nama", "Nama", "text"],
  ["email", "Email", "email"],
  ["subjek", "Subjek", "text"],
];

export default function Kontak() {
  usePageTitle("Kontak", "Alamat, jam layanan, dan formulir kontak sekolah.");
  const { profil } = useSite();
  const [isi, setIsi] = useState(AWAL);
  const [galat, setGalat] = useState({});
  const [umum, setUmum] = useState("");
  const [sukses, setSukses] = useState(false);
  const [mengirim, setMengirim] = useState(false);

  const ubah = (e) => setIsi((s) => ({ ...s, [e.target.name]: e.target.value }));

  const kirim = async (e) => {
    e.preventDefault();
    setMengirim(true);
    setGalat({});
    setUmum("");
    setSukses(false);
    try {
      await kirimPesan(isi);
      setIsi(AWAL);
      setSukses(true);
    } catch (err) {
      if (err instanceof ApiError && err.status === 400 && err.data && typeof err.data === "object") {
        setGalat(err.data); // {field: ["pesan error", ...]}
      } else {
        setUmum(err.message);
      }
    } finally {
      setMengirim(false);
    }
  };

  const peta = profil?.alamat ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(profil.alamat)}` : null;

  return (
    <>
      <HeroHalaman judul="Kontak" deskripsi="Punya pertanyaan? Hubungi kami." />
      <section className="container section contact">
        <div className="panel">
          <h2>Informasi</h2>
          {profil ? (
            <dl className="info">
              <dt>Alamat</dt>
              <dd>{profil.alamat}</dd>
              {profil.telepon && (<><dt>Telepon</dt><dd>{profil.telepon}</dd></>)}
              {profil.email && (<><dt>Email</dt><dd><a href={`mailto:${profil.email}`}>{profil.email}</a></dd></>)}
              {profil.jam_layanan && (<><dt>Jam layanan</dt><dd>{profil.jam_layanan}</dd></>)}
            </dl>
          ) : (
            <p className="muted">Informasi kontak belum tersedia.</p>
          )}
          {peta && <a className="btn btn-outline" href={peta} target="_blank" rel="noopener noreferrer">Buka di Google Maps ↗</a>}
        </div>

        <form className="panel form" onSubmit={kirim} noValidate>
          <h2>Kirim pesan</h2>
          {sukses && <p className="alert alert-ok" role="status">Terima kasih! Pesan Anda sudah terkirim. Kami akan menghubungi Anda secepatnya.</p>}
          {umum && <p className="alert alert-error" role="alert">{umum}</p>}

          {FIELD.map(([nama, label, tipe]) => (
            <div className="field" key={nama}>
              <label htmlFor={`f-${nama}`}>{label}</label>
              <input id={`f-${nama}`} name={nama} type={tipe} value={isi[nama]} onChange={ubah}
                aria-invalid={Boolean(galat[nama])} aria-describedby={galat[nama] ? `e-${nama}` : undefined} />
              {galat[nama] && <p className="field-error" id={`e-${nama}`}>{[].concat(galat[nama]).join(" ")}</p>}
            </div>
          ))}
          <div className="field">
            <label htmlFor="f-pesan">Pesan</label>
            <textarea id="f-pesan" name="pesan" rows={6} value={isi.pesan} onChange={ubah}
              aria-invalid={Boolean(galat.pesan)} aria-describedby={galat.pesan ? "e-pesan" : undefined} />
            {galat.pesan && <p className="field-error" id="e-pesan">{[].concat(galat.pesan).join(" ")}</p>}
          </div>
          <button className="btn btn-primary" type="submit" disabled={mengirim}>
            {mengirim ? "Mengirim…" : "Kirim pesan"}
          </button>
        </form>
      </section>
    </>
  );
}
