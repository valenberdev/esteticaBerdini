import { NavLink, Outlet, useNavigate } from "react-router";
import { signOut } from "./auth";

export default function AdminLayout() {
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate("/admin/login", { replace: true });
  };

  return (
    <div className="admin">
      <header className="admin-header">
        <nav className="admin-nav">
          <NavLink to="/admin" end>
            Agenda
          </NavLink>
          <NavLink to="/admin/bloqueos">Bloqueos</NavLink>
          <NavLink to="/admin/configuracion">Configuración</NavLink>
        </nav>
        <button className="link-button" type="button" onClick={handleSignOut}>
          Salir
        </button>
      </header>
      <main className="page">
        <Outlet />
      </main>
    </div>
  );
}
