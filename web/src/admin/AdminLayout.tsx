import { NavLink, Outlet, useLocation, useNavigate } from "react-router";
import { BlockIcon, CalendarIcon, SettingsIcon } from "../Icons";
import WavesBackground from "../WavesBackground";
import { signOut } from "./auth";

export default function AdminLayout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const inAppointment = pathname.startsWith("/admin/turno/");

  const handleSignOut = async () => {
    await signOut();
    navigate("/admin/login", { replace: true });
  };

  return (
    <div className="admin">
      <WavesBackground />
      <header className="admin-header">
        <button
          className="link-button admin-signout"
          type="button"
          onClick={handleSignOut}
        >
          Salir
        </button>
      </header>
      <main className="page">
        <Outlet />
      </main>
      <nav className="admin-nav">
        <div className="admin-nav-inner">
          <NavLink
            className={({ isActive }) =>
              isActive || inAppointment ? "admin-tab active" : "admin-tab"
            }
            to="/admin"
            end
          >
            <span className="admin-tab-icon admin-tab-icon-rose">
              <CalendarIcon />
            </span>
            <span>Agenda</span>
          </NavLink>
          <NavLink className="admin-tab" to="/admin/bloqueos">
            <span className="admin-tab-icon admin-tab-icon-lilac">
              <BlockIcon />
            </span>
            <span>Bloqueos</span>
          </NavLink>
          <NavLink className="admin-tab" to="/admin/configuracion">
            <span className="admin-tab-icon admin-tab-icon-rose-light">
              <SettingsIcon />
            </span>
            <span>Configuración</span>
          </NavLink>
        </div>
      </nav>
    </div>
  );
}
