import { formatDuration } from "../lib/treatments";

type Props = {
  durationMin: number;
  comboDurationMin: number;
  selected: boolean | null;
  onChoose: (withLaminado: boolean) => void;
};

export default function LaminadoStep({
  durationMin,
  comboDurationMin,
  selected,
  onChoose,
}: Props) {
  return (
    <section className="card laminado-step">
      <h2>¿Querés sumar laminado de cejas?</h2>
      <p className="note">Se hace en el mismo turno.</p>
      <div className="laminado-options">
        <button
          type="button"
          className="laminado-option"
          aria-pressed={selected === true}
          onClick={() => onChoose(true)}
        >
          <strong>Sí, sumar laminado</strong>
          <small>Duración total: {formatDuration(comboDurationMin)}</small>
        </button>
        <button
          type="button"
          className="laminado-option"
          aria-pressed={selected === false}
          onClick={() => onChoose(false)}
        >
          <strong>No, gracias</strong>
          <small>Duración: {formatDuration(durationMin)}</small>
        </button>
      </div>
    </section>
  );
}
