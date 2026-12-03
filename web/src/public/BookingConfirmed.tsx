import { useState } from "react";

type Props = { manageUrl: string; summary: string };

export default function BookingConfirmed({ manageUrl, summary }: Props) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(manageUrl);
    setCopied(true);
  };

  return (
    <section>
      <h1>¡Listo, tu turno está reservado!</h1>
      <p className="summary">{summary}</p>
      <p>Guardá este link para ver o cancelar tu turno:</p>
      <p>
        <a href={manageUrl}>{manageUrl}</a>
      </p>
      <button className="button" type="button" onClick={copy}>
        Copiar link
      </button>
      {copied && <p className="note">Link copiado</p>}
    </section>
  );
}
