import { Route, Routes } from "react-router";
import AgendaPage from "./admin/AgendaPage";
import AdminLayout from "./admin/AdminLayout";
import LoginPage from "./admin/LoginPage";
import RequireAuth from "./admin/RequireAuth";
import NotFoundPage from "./NotFoundPage";
import BookingPage from "./public/BookingPage";
import HomePage from "./public/HomePage";
import ManageBookingPage from "./public/ManageBookingPage";
import AppointmentDetailPage from "./admin/AppointmentDetailPage";
import NewAppointmentPage from "./admin/NewAppointmentPage";
import BlocksPage from "./admin/BlocksPage";
import SettingsPage from "./admin/SettingsPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/reservar" element={<BookingPage />} />
      <Route path="/turno/:token" element={<ManageBookingPage />} />
      <Route path="/admin/login" element={<LoginPage />} />
      <Route path="/admin" element={<RequireAuth />}>
        <Route element={<AdminLayout />}>
          <Route index element={<AgendaPage />} />
          <Route path="turno/nuevo" element={<NewAppointmentPage />} />
          <Route path="turno/:id" element={<AppointmentDetailPage />} />
          <Route path="bloqueos" element={<BlocksPage />} />
          <Route path="configuracion" element={<SettingsPage />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
