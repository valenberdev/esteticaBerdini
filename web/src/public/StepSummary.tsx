type Props = {
  label: string;
  value: string;
  onChange: () => void;
};

export default function StepSummary({ label, value, onChange }: Props) {
  return (
    <div className="step-summary">
      <span className="step-summary-text">
        <small>{label}</small>
        <strong>{value}</strong>
      </span>
      <button
        type="button"
        className="link-button"
        aria-label={`Cambiar ${label.toLowerCase()}`}
        onClick={onChange}
      >
        Cambiar
      </button>
    </div>
  );
}
