import { useState } from "react";
import { inisial } from "../lib/format";

export function Loading({ teks = "Memuat data…" }) {
  return (
    <div className="state" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <p>{teks}</p>
    </div>
  );
}

export function ErrorBox({ error, onRetry }) {
  return (
    <div className="state state-error" role="alert">
      <strong>Data belum bisa dimuat</strong>
      <p>{error?.message || "Terjadi kesalahan."}</p>
      {onRetry && (
        <button type="button" className="btn btn-outline" onClick={onRetry}>
          Coba lagi
        </button>
      )}
    </div>
  );
}

export function Kosong({ children }) {
  return <p className="state state-empty">{children}</p>;
}

// Gambar dengan cadangan (kotak berinisial) jika kosong atau gagal dimuat.
export function Gambar({ src, alt = "", label, className = "" }) {
  const [gagal, setGagal] = useState(false);
  if (!src || gagal) {
    return (
      <div className={`ph ${className}`} role="img" aria-label={alt || label || "Tanpa gambar"}>
        <span>{inisial(label || alt) || "•"}</span>
      </div>
    );
  }
  return <img className={className} src={src} alt={alt} loading="lazy" onError={() => setGagal(true)} />;
}

export function JudulBagian({ label, judul, aksi }) {
  return (
    <div className="section-head">
      <div>
        {label && <p className="eyebrow">{label}</p>}
        <h2>{judul}</h2>
      </div>
      {aksi}
    </div>
  );
}

export function HeroHalaman({ judul, deskripsi }) {
  return (
    <section className="page-hero">
      <div className="container">
        <h1>{judul}</h1>
        {deskripsi && <p>{deskripsi}</p>}
      </div>
    </section>
  );
}
