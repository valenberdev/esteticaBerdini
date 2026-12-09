import { type FormEvent, useState } from "react";
import { useNavigate } from "react-router";
import { signIn } from "./auth";

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await signIn(email.trim(), password);
      navigate("/admin", { replace: true });
    } catch {
      setError("Email o contraseña incorrectos.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="login">
      <svg
        className="login-waves"
        viewBox="0 0 390 844"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          className="login-wave-soft"
          d="M0 250C120 196 250 178 390 206V844H0Z"
        />
        <path
          className="login-wave-rose"
          d="M0 300C110 240 240 214 390 244V844H0Z"
        />
      </svg>
      <div className="login-content">
        <h1 className="brand-lockup">
          <span className="brand-kicker">Estética</span>{" "}
          <span className="brand-name">Andrea Berdini</span>
        </h1>
        <div className="login-welcome">
          <h2>Bienvenida</h2>
          <p>Ingresá a tu cuenta</p>
        </div>
        <form className="form login-form" onSubmit={handleSubmit}>
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </label>
          <label>
            Contraseña
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </label>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <button className="button" type="submit" disabled={submitting}>
            {submitting ? "Entrando…" : "Entrar"}
          </button>
        </form>
      </div>
    </main>
  );
}
