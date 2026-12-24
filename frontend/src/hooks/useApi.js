import { useEffect, useState } from "react";
import { api } from "../api";

export default function useApi(path) {
  const [hasil, setHasil] = useState({ path: null, data: null, error: null });

  useEffect(() => {
    let batal = false;
    api
      .get(path)
      .then((data) => {
        if (!batal) setHasil({ path, data, error: null });
      })
      .catch((error) => {
        if (!batal) setHasil({ path, data: null, error });
      });
    return () => {
      batal = true;
    };
  }, [path]);

  // Selama hasil belum untuk path yang diminta, anggap masih memuat.
  const loading = hasil.path !== path;
  return {
    data: loading ? null : hasil.data,
    error: loading ? null : hasil.error,
    loading,
  };
}