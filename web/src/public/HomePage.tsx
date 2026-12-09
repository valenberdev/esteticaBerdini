import { Link } from "react-router";

export default function HomePage() {
  return (
    <main className="home">
      <svg
        className="home-waves"
        viewBox="0 0 390 844"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          className="home-wave-lilac"
          d="M0 400C110 352 236 360 390 420V560C262 500 128 488 0 528Z"
        />
        <path
          className="home-wave-rose-light"
          d="M0 470C96 448 178 476 252 540C314 594 354 650 390 690V844H0Z"
        />
        <path
          className="home-wave-rose"
          d="M0 772C112 712 252 700 390 742V844H0Z"
        />
      </svg>
      <div className="home-content">
        <h1 className="home-brand">
          <span className="home-brand-kicker">Estética</span>{" "}
          <span className="home-brand-name">Andrea Berdini</span>
        </h1>
        <p className="tagline">Tu belleza, mi pasión</p>
        <Link className="button home-cta" to="/reservar">
          Reservar turno
        </Link>
      </div>
    </main>
  );
}
