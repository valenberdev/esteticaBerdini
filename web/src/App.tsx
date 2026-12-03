import { Route, Routes } from "react-router";
import NotFoundPage from "./NotFoundPage";
import HomePage from "./public/HomePage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
