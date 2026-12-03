import { Route, Routes } from "react-router";
import NotFoundPage from "./NotFoundPage";
import BookingPage from "./public/BookingPage";
import HomePage from "./public/HomePage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/reservar" element={<BookingPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
