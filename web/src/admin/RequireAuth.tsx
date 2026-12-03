import { Navigate, Outlet } from "react-router";
import { useSession } from "./useSession";

export default function RequireAuth() {
  const { session, loading } = useSession();
  if (loading) return <main className="page" />;
  if (!session) return <Navigate to="/admin/login" replace />;
  return <Outlet />;
}
