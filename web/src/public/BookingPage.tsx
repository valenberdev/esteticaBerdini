import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { ArrowLeftIcon } from "../Icons";
import WavesBackground from "../WavesBackground";
import { formatDay, formatTime, formatTurno } from "../lib/dates";
import { bookingErrorMessage } from "../lib/errors";
import {
  formatDuration,
  LAMINADO_SLUG,
  treatmentLabel,
} from "../lib/treatments";
import type { Slot } from "../types";
import { type Catalog, createBooking, getCatalog, getSlots } from "./api";
import BookingConfirmed from "./BookingConfirmed";
import ClientForm, { type ClientData } from "./ClientForm";
import DayPicker from "./DayPicker";
import LaminadoStep from "./LaminadoStep";
import SlotList from "./SlotList";
import StepSummary from "./StepSummary";
import TreatmentPicker from "./TreatmentPicker";

type Step = "tratamiento" | "laminado" | "dia" | "horario" | "datos";
type ApiError = { code?: string; message: string };

const LABELS: Record<Step, string> = {
  tratamiento: "Tratamiento",
  laminado: "Laminado de cejas",
  dia: "Día",
  horario: "Horario",
  datos: "Tus datos",
};

const isSlotTaken = (error: ApiError) =>
  error.code === "23P01" || error.message === "SLOT_UNAVAILABLE";

export default function BookingPage() {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [catalogError, setCatalogError] = useState(false);
  const [treatmentId, setTreatmentId] = useState<number | null>(null);
  const [withLaminado, setWithLaminado] = useState<boolean | null>(null);
  const [day, setDay] = useState<string | null>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [startsAt, setStartsAt] = useState<string | null>(null);
  const [editing, setEditing] = useState<Step | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [manageToken, setManageToken] = useState<string | null>(null);
  const requestId = useRef(0);
  const stepRef = useRef<HTMLElement>(null);
  const previousStep = useRef<Step>("tratamiento");

  const treatments = catalog?.treatments ?? [];
  const treatment = treatments.find((t) => t.id === treatmentId) ?? null;
  const offersLaminado =
    treatment !== null &&
    treatment.slug !== LAMINADO_SLUG &&
    treatments.some((t) => t.slug === LAMINADO_SLUG);
  const steps: Step[] = offersLaminado
    ? ["tratamiento", "laminado", "dia", "horario", "datos"]
    : ["tratamiento", "dia", "horario", "datos"];
  const done: Record<Step, boolean> = {
    tratamiento: treatment !== null,
    laminado: withLaminado !== null,
    dia: day !== null,
    horario: startsAt !== null,
    datos: false,
  };
  const step = editing ?? steps.find((s) => !done[s]) ?? "datos";
  const completed = steps.slice(0, steps.indexOf(step));

  useEffect(() => {
    getCatalog()
      .then(setCatalog)
      .catch(() => setCatalogError(true));
  }, []);

  useEffect(() => {
    if (previousStep.current === step) return;
    previousStep.current = step;
    stepRef.current?.focus({ preventScroll: true });
    stepRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [step]);

  const loadSlots = (nextDay: string, id: number, laminado: boolean) => {
    const request = ++requestId.current;
    setLoadingSlots(true);
    getSlots(nextDay, id, laminado)
      .then((result) => {
        if (request === requestId.current) setSlots(result);
      })
      .catch(() => {
        if (request !== requestId.current) return;
        setSlots([]);
        setNotice("No pudimos cargar los horarios. Probá de nuevo.");
      })
      .finally(() => {
        if (request === requestId.current) setLoadingSlots(false);
      });
  };

  const chooseTreatment = (id: number) => {
    setEditing(null);
    if (id === treatmentId) return;
    setTreatmentId(id);
    setWithLaminado(null);
    setDay(null);
    setStartsAt(null);
    setNotice(null);
  };

  const chooseLaminado = (value: boolean) => {
    setEditing(null);
    if (value === withLaminado) return;
    setWithLaminado(value);
    setDay(null);
    setStartsAt(null);
    setNotice(null);
  };

  const chooseDay = (nextDay: string) => {
    setEditing(null);
    if (nextDay === day || treatmentId === null) return;
    setDay(nextDay);
    setStartsAt(null);
    setNotice(null);
    loadSlots(nextDay, treatmentId, withLaminado ?? false);
  };

  const chooseSlot = (value: string) => {
    setEditing(null);
    setStartsAt(value);
    setNotice(null);
  };

  const handleSubmit = async (data: ClientData) => {
    if (!startsAt || treatmentId === null) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const result = await createBooking({
        treatmentId,
        withLaminado: withLaminado ?? false,
        startsAt,
        ...data,
      });
      setManageToken(result.manageToken);
    } catch (caught) {
      const error = caught as ApiError;
      if (isSlotTaken(error)) {
        setStartsAt(null);
        setNotice(bookingErrorMessage(error));
        if (day) loadSlots(day, treatmentId, withLaminado ?? false);
      } else {
        setSubmitError(bookingErrorMessage(error));
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (catalogError) {
    return (
      <main className="page">
        <p className="error">
          No pudimos cargar los tratamientos. Probá de nuevo en un rato.
        </p>
      </main>
    );
  }

  if (!catalog) {
    return (
      <main className="page">
        <p>Cargando…</p>
      </main>
    );
  }

  if (manageToken && startsAt && treatment) {
    return (
      <main className="page">
        <BookingConfirmed
          manageUrl={`${window.location.origin}/turno/${manageToken}`}
          summary={`${treatmentLabel(treatment.name, withLaminado ?? false)} · ${formatTurno(startsAt)}`}
        />
      </main>
    );
  }

  const summaryFor = (s: Step): string => {
    if (s === "tratamiento") return treatment?.name ?? "";
    if (s === "laminado") {
      return withLaminado
        ? `Sí · ${formatDuration(catalog.comboDurationMin)} en total`
        : "No";
    }
    if (s === "dia") return day ? formatDay(day) : "";
    return startsAt ? formatTime(startsAt) : "";
  };

  return (
    <main className="page booking">
      <WavesBackground />
      <header className="screen-header">
        <Link className="back-button" to="/" aria-label="Volver">
          <ArrowLeftIcon />
        </Link>
        <h1>Reservá tu turno</h1>
      </header>
      {completed.length > 0 && (
        <div className="step-summaries">
          {completed.map((s) => (
            <StepSummary
              key={s}
              label={LABELS[s]}
              value={summaryFor(s)}
              onChange={() => setEditing(s)}
            />
          ))}
        </div>
      )}
      <section
        ref={stepRef}
        className="booking-step"
        tabIndex={-1}
        aria-label={LABELS[step]}
      >
        {step === "tratamiento" && (
          <TreatmentPicker
            treatments={treatments}
            showPrices={catalog.showPrices}
            selectedId={treatmentId}
            onSelect={chooseTreatment}
          />
        )}
        {step === "laminado" && treatment && (
          <LaminadoStep
            durationMin={treatment.durationMin}
            comboDurationMin={catalog.comboDurationMin}
            selected={withLaminado}
            onChoose={chooseLaminado}
          />
        )}
        {step === "dia" && (
          <div className="card">
            <DayPicker
              openWeekdays={catalog.openWeekdays}
              minDaysAhead={catalog.minDaysAhead}
              bookingHorizonDays={catalog.bookingHorizonDays}
              selected={day}
              onSelect={chooseDay}
            />
          </div>
        )}
        {step === "horario" && (
          <div className="card">
            {notice && (
              <p className="error" role="alert">
                {notice}
              </p>
            )}
            <SlotList
              slots={slots}
              loading={loadingSlots}
              selected={startsAt}
              onSelect={chooseSlot}
            />
          </div>
        )}
        {step === "datos" && (
          <ClientForm
            submitting={submitting}
            error={submitError}
            onSubmit={handleSubmit}
          />
        )}
      </section>
    </main>
  );
}
