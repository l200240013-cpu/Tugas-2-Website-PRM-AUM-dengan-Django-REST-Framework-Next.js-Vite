const BASE_URL = import.meta.env.VITE_API_URL;

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, options);
  } catch {
    throw new ApiError("Server tidak dapat dihubungi. Coba lagi nanti.", 0, null);
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    // respons tanpa isi JSON (mis. 204)
  }

  if (!response.ok) {
    const pesan =
      response.status === 404
        ? "Data tidak ditemukan."
        : data?.detail || "Terjadi kesalahan pada server.";
    throw new ApiError(pesan, response.status, data);
  }
  return data;
}

export const api = {
  get: (path) => request(path),
  post: (path, body) =>
    request(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
};