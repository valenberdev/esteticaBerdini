import { Link } from "react-router";

export default function NotFoundPage() {
  return (
    <main className="page">
      <div className="confirmation-hero">
        <h1>Página no encontrada</h1>
      </div>
      <div className="actions">
        <Link className="button" to="/">
          Volver al inicio
        </Link>
      </div>
    </main>
  );
}
