import { Link } from "react-router";

export default function HomePage() {
  return (
    <main className="page">
      <h1 className="brand">Estética Andrea Berdini</h1>
      <p className="tagline">Tu belleza, mi pasión</p>
      <Link className="button" to="/reservar">
        Reservar turno
      </Link>
    </main>
  );
}
