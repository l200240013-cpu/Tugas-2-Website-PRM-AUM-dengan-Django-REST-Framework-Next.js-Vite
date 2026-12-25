import { useState } from "react";
import { ErrorBox, Kosong, Loading } from "../components/Ui";
import { ApiError, kelolaBerita, kelolaPesan } from "../lib/api";
import { useAuth } from "../lib/contexts";
import { dariInputLokal, formatTanggal, keInputLokal } from "../lib/format";
import { useFetch, usePageTitle } from "../lib/hooks";

const BATAS_MB = 4; // sama dengan batas di backend
const KOSONG = { judul: "", ringkasan: "", isi: "", status: "draf", tanggal_terbit: "" };

function FormBerita({ awal, onSelesai, onBatal }) {
  const [isi, setIsi] = useState(
    awal ? { ...awal, tanggal_terbit: keInputLokal(awal.tanggal_terbit) } : { ...KOSONG, tanggal_terbit: keInputLokal() },
  );
  const [berkas, setBerkas] = useState(null);
  const [galat, setGalat] = useState({});
  const [umum, setUmum] = useState("");
  const [proses, setProses] = useState(false);

  const ubah = (e) => setIsi((s) => ({ ...s, [e.target.name]: e.target.value }));

  const pilihBerkas = (e) => {
    const f = e.target.files?.[0];
    setGalat((g) => ({ ...g, gambar_sampul: undefined }));
    if (f && f.size > BATAS_MB * 1024 * 1024) {
      setGalat((g) => ({ ...g, gambar_sampul: [`Ukuran gambar maksimal ${BATAS_MB} MB.`] }));
      e.target.value = "";
      setBerkas(null);
      return;
    }
    setBerkas(f || null);
  };

  const simpan = async (e) => {
    e.preventDefault();
    setProses(true);
    setGalat({});
    setUmum("");
    const fd = new FormData();
    ["judul", "ringkasan", "isi", "status"].forEach((k) => fd.append(k, isi[k]));
    if (isi.tanggal_terbit) fd.append("tanggal_terbit", dariInputLokal(isi.tanggal_terbit));
    if (berkas) fd.append("gambar_sampul", berkas);
    try {
      if (awal) await kelolaBerita.ubah(awal.id, fd);
      else await kelolaBerita.buat(fd);
      onSelesai();
    } catch (err) {
      if (err instanceof ApiError && err.status === 400 && err.data) setGalat(err.data);
      else setUmum(err.message);
      setProses(false);
    }
  };

  const teks = (k) => galat[k] && <p className="field-error">{[].concat(galat[k]).join(" ")}</p>;

  return (
    <form className="panel form" onSubmit={simpan} noValidate aria-label={awal ? "Ubah berita" : "Tambah berita"}>
      <h2>{awal ? "Ubah berita" : "Tambah berita"}</h2>
      {umum && <p className="alert alert-error" role="alert">{umum}</p>}
      <div className="field">
        <label htmlFor="k-judul">Judul</label>
        <input id="k-judul" name="judul" value={isi.judul} onChange={ubah} maxLength={250} />
        {teks("judul")}
      </div>
      <div className="field">
        <label htmlFor="k-ringkasan">Ringkasan (maks. 300 karakter)</label>
        <input id="k-ringkasan" name="ringkasan" value={isi.ringkasan} onChange={ubah} maxLength={300} />
        {teks("ringkasan")}
      </div>
      <div className="field">
        <label htmlFor="k-isi">Isi berita</label>
        <textarea id="k-isi" name="isi" rows={8} value={isi.isi} onChange={ubah} />
        {teks("isi")}
      </div>
      <div className="row">
        <div className="field">
          <label htmlFor="k-status">Status</label>
          <select id="k-status" name="status" value={isi.status} onChange={ubah}>
            <option value="draf">Draf</option>
            <option value="terbit">Terbit</option>
          </select>
          {teks("status")}
        </div>
        <div className="field">
          <label htmlFor="k-tgl">Tanggal terbit</label>
          <input id="k-tgl" type="datetime-local" name="tanggal_terbit" value={isi.tanggal_terbit} onChange={ubah} />
          {teks("tanggal_terbit")}
        </div>
      </div>
      <div className="field">
        <label htmlFor="k-gambar">Gambar sampul (maks. {BATAS_MB} MB)</label>
        {awal?.gambar_sampul && !berkas && <img className="thumb" src={awal.gambar_sampul} alt="Gambar sampul saat ini" />}
        {berkas && <img className="thumb" src={URL.createObjectURL(berkas)} alt="Pratinjau gambar baru" />}
        <input id="k-gambar" type="file" accept="image/*" onChange={pilihBerkas} />
        {teks("gambar_sampul")}
      </div>
      <div className="row-actions">
        <button className="btn btn-primary" type="submit" disabled={proses}>{proses ? "Menyimpan…" : "Simpan"}</button>
        <button className="btn btn-outline" type="button" onClick={onBatal} disabled={proses}>Batal</button>
      </div>
    </form>
  );
}

function TabelBerita({ data, onUbah, onHapus }) {
  const [konfirmasi, setKonfirmasi] = useState(null);
  const [galat, setGalat] = useState("");

  const hapus = async (b) => {
    setGalat("");
    try {
      await kelolaBerita.hapus(b.id);
      setKonfirmasi(null);
      onHapus();
    } catch (err) {
      setGalat(err.message);
    }
  };

  if (data.length === 0) return <Kosong>Belum ada berita. Klik “Tambah berita” untuk membuat yang pertama.</Kosong>;
  return (
    <>
      {galat && <p className="alert alert-error" role="alert">{galat}</p>}
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr><th>Judul</th><th>Status</th><th>Tanggal terbit</th><th>Aksi</th></tr>
          </thead>
          <tbody>
            {data.map((b) => (
              <tr key={b.id}>
                <td data-label="Judul">{b.judul}</td>
                <td data-label="Status"><span className={`badge ${b.status === "terbit" ? "badge-ok" : "badge-draft"}`}>{b.status === "terbit" ? "Terbit" : "Draf"}</span></td>
                <td data-label="Tanggal">{formatTanggal(b.tanggal_terbit, { jam: true })}</td>
                <td data-label="Aksi" className="actions">
                  {konfirmasi === b.id ? (
                    <>
                      <span>Hapus berita ini?</span>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => hapus(b)}>Ya, hapus</button>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => setKonfirmasi(null)}>Batal</button>
                    </>
                  ) : (
                    <>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => onUbah(b)}>Ubah</button>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => setKonfirmasi(b.id)}>Hapus</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function DaftarPesan({ data, onUbah }) {
  const [terbuka, setTerbuka] = useState(null);
  const [galat, setGalat] = useState("");

  const tandai = async (p) => {
    setGalat("");
    try {
      await kelolaPesan.tandaiDibaca(p.id);
      onUbah();
    } catch (err) {
      setGalat(err.message);
    }
  };

  if (data.length === 0) return <Kosong>Belum ada pesan masuk.</Kosong>;
  return (
    <>
      {galat && <p className="alert alert-error" role="alert">{galat}</p>}
      <ul className="messages">
        {data.map((p) => (
          <li key={p.id} className={p.sudah_dibaca ? "msg" : "msg unread"}>
            <button type="button" className="msg-head" aria-expanded={terbuka === p.id} onClick={() => setTerbuka(terbuka === p.id ? null : p.id)}>
              <span className="dot" aria-hidden="true" />
              <span className="msg-main">
                <strong>{p.subjek}</strong>
                <small>{p.nama} · {p.email}</small>
              </span>
              <span className="msg-meta">
                {!p.sudah_dibaca && <span className="badge badge-new">Belum dibaca</span>}
                <time dateTime={p.waktu_kirim}>{formatTanggal(p.waktu_kirim, { jam: true })}</time>
              </span>
            </button>
            {terbuka === p.id && (
              <div className="msg-body">
                <p>{p.pesan}</p>
                {!p.sudah_dibaca && (
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => tandai(p)}>Tandai sudah dibaca</button>
                )}
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

export default function Kelola() {
  usePageTitle("Dashboard pengurus");
  const { keluar } = useAuth();
  const [tab, setTab] = useState("berita");
  const [form, setForm] = useState(null); // null | {} (baru) | berita (ubah)
  const berita = useFetch(() => kelolaBerita.daftar(), []);
  const pesan = useFetch(() => kelolaPesan.daftar(), []);

  const bukanStaf = [berita.error, pesan.error].some((e) => e instanceof ApiError && e.status === 403);
  const belumDibaca = pesan.data ? pesan.data.filter((p) => !p.sudah_dibaca).length : 0;

  const selesaiForm = () => {
    setForm(null);
    berita.muatUlang();
  };

  return (
    <section className="container section dashboard">
      <div className="dash-head">
        <div>
          <h1>Dashboard pengurus</h1>
          <p className="muted">Kelola berita dan baca pesan yang masuk dari formulir kontak.</p>
        </div>
        <button type="button" className="btn btn-outline" onClick={keluar}>Keluar</button>
      </div>

      {bukanStaf ? (
        <p className="alert alert-error" role="alert">Akun ini tidak memiliki akses staf. Silakan keluar lalu masuk dengan akun pengurus.</p>
      ) : (
        <>
          <div className="tabs" role="tablist">
            <button type="button" role="tab" aria-selected={tab === "berita"} className={tab === "berita" ? "tab active" : "tab"} onClick={() => setTab("berita")}>
              Berita{berita.data ? ` (${berita.data.length})` : ""}
            </button>
            <button type="button" role="tab" aria-selected={tab === "pesan"} className={tab === "pesan" ? "tab active" : "tab"} onClick={() => setTab("pesan")}>
              Pesan masuk{belumDibaca > 0 && <span className="count">{belumDibaca}</span>}
            </button>
          </div>

          {tab === "berita" && (
            <div>
              {form ? (
                <FormBerita key={form.id || "baru"} awal={form.id ? form : null} onSelesai={selesaiForm} onBatal={() => setForm(null)} />
              ) : (
                <div className="toolbar">
                  <button type="button" className="btn btn-primary" onClick={() => setForm({})}>+ Tambah berita</button>
                </div>
              )}
              {berita.loading && <Loading />}
              {berita.error && <ErrorBox error={berita.error} onRetry={berita.muatUlang} />}
              {berita.data && !form && <TabelBerita data={berita.data} onUbah={setForm} onHapus={berita.muatUlang} />}
            </div>
          )}

          {tab === "pesan" && (
            <div>
              {pesan.loading && <Loading />}
              {pesan.error && <ErrorBox error={pesan.error} onRetry={pesan.muatUlang} />}
              {pesan.data && <DaftarPesan data={pesan.data} onUbah={pesan.muatUlang} />}
            </div>
          )}
        </>
      )}
    </section>
  );
}
