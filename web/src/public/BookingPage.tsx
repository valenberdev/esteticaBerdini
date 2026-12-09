import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { ArrowLeftIcon } from "../Icons";
import { formatTurno } from "../lib/dates";
import { bookingErrorMessage } from "../lib/errors";
import { treatmentLabel } from "../lib/treatments";
import type { Slot } from "../types";
import { type Catalog, createBooking, getCatalog, getSlots } from "./api";
import BookingConfirmed from "./BookingConfirmed";
import ClientForm, { type ClientData } from "./ClientForm";
import DayPicker from "./DayPicker";
import SlotList from "./SlotList";
import TreatmentPicker from "./TreatmentPicker";

type Selection = { treatmentId: number | null; withLaminado: boolean };
type ApiError = { code?: string; message: string };

const isSlotTaken = (error: ApiError) =>
  error.code === "23P01" || error.message === "SLOT_UNAVAILABLE";

export default function BookingPage() {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [catalogError, setCatalogError] = useState(false);
  const [selection, setSelection] = useState<Selection>({
    treatmentId: null,
    withLaminado: false,
  });
  const [day, setDay] = useState<string | null>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [startsAt, setStartsAt] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [manageToken, setManageToken] = useState<string | null>(null);
  const requestId = useRef(0);

  useEffect(() => {
    getCatalog()
      .then(setCatalog)
      .catch(() => setCatalogError(true));
  }, []);

  const loadSlots = (nextDay: string, next: Selection) => {
    if (next.treatmentId === null) return;
    const id = ++requestId.current;
    setLoadingSlots(true);
    getSlots(nextDay, next.treatmentId, next.withLaminado)
      .then((result) => {
        if (id === requestId.current) setSlots(result);
      })
      .catch(() => {
        if (id !== requestId.current) return;
        setSlots([]);
        setNotice("No pudimos cargar los horarios. Probá de nuevo.");
      })
      .finally(() => {
        if (id === requestId.current) setLoadingSlots(false);
      });
  };

  const handleSelection = (next: Selection) => {
    setSelection(next);
    setStartsAt(null);
    setNotice(null);
    if (day) loadSlots(day, next);
  };

  const handleDay = (nextDay: string) => {
    setDay(nextDay);
    setStartsAt(null);
    setNotice(null);
    loadSlots(nextDay, selection);
  };

  const handleSubmit = async (data: ClientData) => {
    if (!startsAt || selection.treatmentId === null) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const result = await createBooking({
        treatmentId: selection.treatmentId,
        withLaminado: selection.withLaminado,
        startsAt,
        ...data,
      });
      setManageToken(result.manageToken);
    } catch (caught) {
      const error = caught as ApiError;
      if (isSlotTaken(error)) {
        setStartsAt(null);
        setNotice(bookingErrorMessage(error));
        if (day) loadSlots(day, selection);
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

  const treatment =
    catalog.treatments.find((t) => t.id === selection.treatmentId) ?? null;

  if (manageToken && startsAt && treatment) {
    return (
      <main className="page">
        <BookingConfirmed
          manageUrl={`${window.location.origin}/turno/${manageToken}`}
          summary={`${treatmentLabel(treatment.name, selection.withLaminado)} · ${formatTurno(startsAt)}`}
        />
      </main>
    );
  }

  return (
    <main className="page booking">
      <svg
        className="booking-waves"
        viewBox="0 0 390 844"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          className="booking-wave-lilac"
          d="M0 330C120 290 250 300 390 350V470C262 420 128 412 0 450Z"
        />
        <path
          className="booking-wave-rose-light"
          d="M0 560C110 528 200 560 270 610C326 650 360 680 390 700V844H0Z"
        />
        <path
          className="booking-wave-rose"
          d="M0 786C112 740 252 730 390 766V844H0Z"
        />
      </svg>
      <header className="screen-header">
        <Link className="back-button" to="/" aria-label="Volver">
          <ArrowLeftIcon />
        </Link>
        <h1>Reservá tu turno</h1>
      </header>
      <TreatmentPicker
        treatments={catalog.treatments}
        comboDurationMin={catalog.comboDurationMin}
        showPrices={catalog.showPrices}
        selectedId={selection.treatmentId}
        withLaminado={selection.withLaminado}
        onChange={handleSelection}
      />
      {treatment && (
        <div className="card schedule">
          <DayPicker
            openWeekdays={catalog.openWeekdays}
            minDaysAhead={catalog.minDaysAhead}
            bookingHorizonDays={catalog.bookingHorizonDays}
            selected={day}
            onSelect={handleDay}
          />
          <div className="schedule-slots">
            {day && (
              <SlotList
                slots={slots}
                loading={loadingSlots}
                selected={startsAt}
                onSelect={setStartsAt}
              />
            )}
          </div>
        </div>
      )}
      {treatment && day && notice && (
        <p className="error" role="alert">
          {notice}
        </p>
      )}
      {startsAt && (
        <ClientForm
          submitting={submitting}
          error={submitError}
          onSubmit={handleSubmit}
        />
      )}
    </main>
  );
}
