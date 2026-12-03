import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as api from "../../src/admin/api";
import TreatmentsEditor from "../../src/admin/TreatmentsEditor";

vi.mock("../../src/admin/api", () => ({ updateTreatment: vi.fn() }));

const treatments: api.AdminTreatment[] = [
  {
    id: 1,
    slug: "extensiones-pestanas",
    name: "Extensiones de pestañas",
    description: "",
    durationMin: 90,
    priceArs: null,
    active: true,
  },
];

const row = () =>
  within(screen.getByRole("group", { name: "Extensiones de pestañas" }));

describe("TreatmentsEditor", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("guarda solo lo que cambió", async () => {
    vi.mocked(api.updateTreatment).mockResolvedValue();
    const onChanged = vi.fn();
    render(<TreatmentsEditor treatments={treatments} onChanged={onChanged} />);
    fireEvent.change(row().getByLabelText("Duración (minutos)"), {
      target: { value: "105" },
    });
    fireEvent.click(row().getByRole("button", { name: "Guardar" }));

    await vi.waitFor(() => expect(onChanged).toHaveBeenCalled());
    expect(api.updateTreatment).toHaveBeenCalledWith(1, { durationMin: 105 });
  });

  it("rechaza una duración inválida", () => {
    render(<TreatmentsEditor treatments={treatments} onChanged={() => {}} />);
    fireEvent.change(row().getByLabelText("Duración (minutos)"), {
      target: { value: "0" },
    });
    fireEvent.click(row().getByRole("button", { name: "Guardar" }));
    expect(row().getByText("Ingresá minutos válidos.")).toBeInTheDocument();
    expect(api.updateTreatment).not.toHaveBeenCalled();
  });

  it("desactiva un tratamiento", async () => {
    vi.mocked(api.updateTreatment).mockResolvedValue();
    render(<TreatmentsEditor treatments={treatments} onChanged={() => {}} />);
    fireEvent.click(row().getByLabelText("Disponible para reservar"));
    fireEvent.click(row().getByRole("button", { name: "Guardar" }));
    await vi.waitFor(() =>
      expect(api.updateTreatment).toHaveBeenCalledWith(1, { active: false }),
    );
  });

  it("el botón guardar se habilita solo con cambios", () => {
    render(<TreatmentsEditor treatments={treatments} onChanged={() => {}} />);
    expect(row().getByRole("button", { name: "Guardar" })).toBeDisabled();
  });

  it("muestra un resumen plegado del tratamiento", () => {
    render(
      <TreatmentsEditor
        treatments={[{ ...treatments[0], active: false }]}
        onChanged={() => {}}
      />,
    );
    expect(screen.getByText("Extensiones de pestañas")).toBeInTheDocument();
    expect(screen.getByText("1 h 30 · No disponible")).toBeInTheDocument();
  });
});
