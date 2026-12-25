import { AgendaItem } from "../components/Cards";
import { ErrorBox, HeroHalaman, JudulBagian, Kosong, Loading } from "../components/Ui";
import { getAgenda } from "../lib/api";
import { useFetch, usePageTitle } from "../lib/hooks";

function Daftar({ judul, label, fetcher, kosong, selesai }) {
  const { data, error, loading, muatUlang } = useFetch(fetcher, []);
  return (
    <section className="container section">
      <JudulBagian label={label} judul={judul} />
      {loading && <Loading />}
      {error && <ErrorBox error={error} onRetry={muatUlang} />}
      {data && data.length === 0 && <Kosong>{kosong}</Kosong>}
      <ul className="agenda-list">{data?.map((a) => <AgendaItem key={a.id} agenda={a} selesai={selesai} />)}</ul>
    </section>
  );
}

export default function Agenda() {
  usePageTitle("Agenda", "Agenda kegiatan sekolah yang akan datang dan yang sudah terlaksana.");
  return (
    <>
      <HeroHalaman judul="Agenda" deskripsi="Jadwal kegiatan sekolah." />
      <Daftar label="Segera" judul="Akan datang" fetcher={(s) => getAgenda("akan-datang", s)} kosong="Belum ada agenda mendatang." />
      <div className="section-tint">
        <Daftar label="Arsip" judul="Sudah terlaksana" fetcher={(s) => getAgenda("selesai", s)} kosong="Belum ada agenda yang terlaksana." selesai />
      </div>
    </>
  );
}
