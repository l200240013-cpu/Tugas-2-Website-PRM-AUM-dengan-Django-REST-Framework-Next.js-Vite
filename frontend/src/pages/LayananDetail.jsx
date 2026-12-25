import { Link, useParams } from "react-router";
import { ErrorBox, Gambar, Loading } from "../components/Ui";
import { ApiError, getLayananDetail } from "../lib/api";
import { labelKategori, paragraf } from "../lib/format";
import { useFetch, usePageTitle } from "../lib/hooks";
import NotFound from "./NotFound";

export default function LayananDetail() {
  const { slug } = useParams();
  const { data, error, loading, muatUlang } = useFetch((s) => getLayananDetail(slug, s), [slug]);
  usePageTitle(data?.nama || "Layanan", data?.ringkasan);

  if (loading) return <Loading />;
  if (error instanceof ApiError && error.status === 404) return <NotFound pesan="Layanan atau program tidak ditemukan." />;
  if (error) return <div className="container section"><ErrorBox error={error} onRetry={muatUlang} /></div>;

  return (
    <article className="container section detail">
      <Link to="/layanan" className="more">← Semua layanan</Link>
      {data.kategori && <span className="badge">{labelKategori(data.kategori)}</span>}
      <h1>{data.nama}</h1>
      <p className="lead">{data.ringkasan}</p>
      {data.gambar && <Gambar className="detail-img" src={data.gambar} alt={data.nama} label={data.nama} />}
      <div className="prose">{paragraf(data.deskripsi).map((p, i) => <p key={i}>{p}</p>)}</div>
    </article>
  );
}
