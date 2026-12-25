import { Navigate, useLocation } from "react-router";
import { useAuth } from "../lib/contexts";

// Halaman khusus pengurus: tanpa sesi, arahkan ke /masuk.
export default function ProtectedRoute({ children }) {
  const { masuk } = useAuth();
  const lokasi = useLocation();
  if (!masuk) return <Navigate to="/masuk" replace state={{ dari: lokasi.pathname }} />;
  return children;
}
