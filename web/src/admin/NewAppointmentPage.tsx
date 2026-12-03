import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import type { Settings, Treatment } from "../types";
import { getSettings, listTreatments } from "./api";
import AppointmentForm from "./AppointmentForm";

export default function NewAppointmentPage() {
  const navigate = useNavigate();
  const [treatments, setTreatments] = useState<Treatment[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    Promise.all([listTreatments(), getSettings()])
      .then(([list, config]) => {
        setTreatments(list);
        setSettings(config);
      })
      .catch(() => setError(true));
  }, []);

  if (error)
    return <p className="error">No pudimos cargar los tratamientos.</p>;
  if (!settings) return <p>Cargando…</p>;

  return (
    <>
      <h1>Nuevo turno</h1>
      <AppointmentForm
        treatments={treatments}
        settings={settings}
        onSaved={(saved) =>
          navigate(`/admin/turno/${saved.id}`, {
            replace: true,
            state: saved.phoneE164 ? { whatsapp: "confirmacion" } : undefined,
          })
        }
        onCancel={() => navigate("/admin")}
      />
    </>
  );
}
