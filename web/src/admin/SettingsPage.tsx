import { useCallback, useEffect, useState } from "react";
import type { Settings, WeeklyHour } from "../types";
import {
  type AdminTreatment,
  getSettings,
  listAllTreatments,
  listWeeklyHours,
} from "./api";
import GeneralSettingsForm from "./GeneralSettingsForm";
import HoursEditor from "./HoursEditor";
import NotificationsCard from "./NotificationsCard";
import TreatmentsEditor from "./TreatmentsEditor";

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [treatments, setTreatments] = useState<AdminTreatment[]>([]);
  const [hours, setHours] = useState<WeeklyHour[] | null>(null);
  const [error, setError] = useState(false);

  const loadTreatments = useCallback(() => {
    listAllTreatments()
      .then(setTreatments)
      .catch(() => setError(true));
  }, []);

  const loadHours = useCallback(() => {
    listWeeklyHours()
      .then(setHours)
      .catch(() => setError(true));
  }, []);

  useEffect(() => {
    getSettings()
      .then(setSettings)
      .catch(() => setError(true));
    loadTreatments();
    loadHours();
  }, [loadTreatments, loadHours]);

  if (error)
    return <p className="error">No pudimos cargar la configuración.</p>;
  if (!settings || !hours) return <p>Cargando…</p>;

  return (
    <>
      <h1>Configuración</h1>
      <GeneralSettingsForm settings={settings} onSaved={setSettings} />
      <TreatmentsEditor treatments={treatments} onChanged={loadTreatments} />
      <HoursEditor
        key={JSON.stringify(hours)}
        hours={hours}
        onSaved={loadHours}
      />
      <NotificationsCard />
    </>
  );
}
