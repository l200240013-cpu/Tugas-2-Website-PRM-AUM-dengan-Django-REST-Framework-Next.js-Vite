import { Link, useParams } from "react-router";
import { BeritaCard } from "../components/Cards";
import { ErrorBox, Gambar, JudulBagian, Loading } from "../components/Ui";
import { ApiError, getBerita, getBeritaDetail } from "../lib/api";
import { formatTanggal, paragraf } from "../lib/format";
import { useFetch, usePageTitle } from "../lib/hooks";
import NotFound from "./NotFound";

export default function BeritaDetail() {
  const { slug } = useParams();
  const { data, error, loading, muatUlang } = useFetch((s) => getBeritaDetail(slug, s), [slug]);
  const lain = useFetch((s) => getBerita({}, s), []);
  usePageTitle(data?.judul || "Berita", data?.ringkasan);

  if (loading) return <Loading />;
  if (error instanceof ApiError && error.status === 404) return <NotFound pesan="Berita tidak ditemukan atau belum diterbitkan." />;
  if (error) return <div className="container section"><ErrorBox error={error} onRetry={muatUlang} /></div>;

  const lainnya = (lain.data?.results || []).filter((b) => b.slug !== data.slug).slice(0, 3);

  return (
    <>
      <article className="container section detail">
        <Link to="/berita" className="more">← Semua berita</Link>
        <h1>{data.judul}</h1>
        <time className="meta" dateTime={data.tanggal_terbit}>{formatTanggal(data.tanggal_terbit, { jam: true })}</time>
        {data.gambar_sampul && <Gambar className="detail-img" src={data.gambar_sampul} alt={data.judul} label={data.judul} />}
        <p className="lead">{data.ringkasan}</p>
        <div className="prose">{paragraf(data.isi).map((p, i) => <p key={i}>{p}</p>)}</div>
      </article>

      {lainnya.length > 0 && (
        <section className="section section-tint">
          <div className="container">
            <JudulBagian judul="Berita lainnya" />
            <div className="grid grid-3">{lainnya.map((b) => <BeritaCard key={b.id} berita={b} />)}</div>
          </div>
        </section>
      )}
    </>
  );
}
