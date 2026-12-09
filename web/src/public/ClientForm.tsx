import { type FormEvent, useState } from "react";
import { normalizeArPhone } from "../lib/phone";

export type ClientData = {
  firstName: string;
  lastName: string;
  phoneE164: string;
};

type Props = {
  submitting: boolean;
  error: string | null;
  onSubmit: (data: ClientData) => void;
};

export default function ClientForm({ submitting, error, onSubmit }: Props) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const first = firstName.trim();
    const last = lastName.trim();
    if (!first || !last) {
      setValidationError("Completá tu nombre y apellido.");
      return;
    }
    const phoneE164 = normalizeArPhone(phone);
    if (!phoneE164) {
      setValidationError(
        "Revisá el teléfono: tiene que ser un celular con código de área (por ejemplo, 291 412-3456).",
      );
      return;
    }
    setValidationError(null);
    onSubmit({ firstName: first, lastName: last, phoneE164 });
  };

  const message = validationError ?? error;

  return (
    <form className="form client-panel" onSubmit={handleSubmit} noValidate>
      <h2>Tus datos</h2>
      <label>
        Nombre
        <input
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
          autoComplete="given-name"
          maxLength={60}
        />
      </label>
      <label>
        Apellido
        <input
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
          autoComplete="family-name"
          maxLength={60}
        />
      </label>
      <label>
        Celular
        <input
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
        />
      </label>
      {message && (
        <p className="error" role="alert">
          {message}
        </p>
      )}
      <button className="button" type="submit" disabled={submitting}>
        {submitting ? "Reservando…" : "Reservar turno"}
      </button>
      <p className="note">
        Usamos tu nombre y teléfono solo para gestionar tu turno.
      </p>
    </form>
  );
}
