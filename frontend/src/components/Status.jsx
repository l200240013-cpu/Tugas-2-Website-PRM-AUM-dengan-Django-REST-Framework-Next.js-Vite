export function Loading({ pesan = "Memuat data..." }) {
  return <p style={{ padding: "2rem", textAlign: "center" }}>{pesan}</p>;
}

export function ErrorMessage({ error }) {
  return (
    <p style={{ padding: "2rem", textAlign: "center", color: "#b42318" }}>
      {error?.message || "Terjadi kesalahan."}
    </p>
  );
}