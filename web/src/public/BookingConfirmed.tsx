import { useState } from "react";
import { CheckIcon } from "../Icons";

type Props = { manageUrl: string; summary: string };

export default function BookingConfirmed({ manageUrl, summary }: Props) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(manageUrl);
    setCopied(true);
  };

  return (
    <section className="confirmation">
      <div className="confirmation-hero">
        <span className="success-badge">
          <CheckIcon />
        </span>
        <h1>¡Listo, tu turno está reservado!</h1>
      </div>
      <div className="card summary-card">
        <p className="summary">{summary}</p>
        <p>Guardá este link para ver o cancelar tu turno:</p>
        <p className="manage-link">
          <a href={manageUrl}>{manageUrl}</a>
        </p>
      </div>
      <div className="actions">
        <button className="button" type="button" onClick={copy}>
          Copiar link
        </button>
        {copied && <p className="note">Link copiado</p>}
      </div>
    </section>
  );
}
