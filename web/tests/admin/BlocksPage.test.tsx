import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as api from "../../src/admin/api";
import BlocksPage from "../../src/admin/BlocksPage";

vi.mock("../../src/admin/api", () => ({
  listUpcomingBlocks: vi.fn(),
  deleteBlock: vi.fn(),
  listOverlappingAppointments: vi.fn(),
  createBlock: vi.fn(),
}));

const block = {
  id: 1,
  startsAt: "2026-12-21T03:00:00.000Z",
  endsAt: "2027-01-01T03:00:00.000Z",
  reason: "Vacaciones",
};

const renderPage = () =>
  render(
    <MemoryRouter>
      <BlocksPage />
    </MemoryRouter>,
  );

describe("BlocksPage", () => {
  beforeEach(() => {
    vi.mocked(api.listUpcomingBlocks).mockResolvedValue([block]);
    vi.mocked(api.deleteBlock).mockResolvedValue();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("lista los bloqueos próximos", async () => {
    renderPage();
    expect(
      await screen.findByText(
        "lunes 21/12 al jueves 31/12 · Todo el día · Vacaciones",
      ),
    ).toBeInTheDocument();
  });

  it("quita un bloqueo después de confirmar", async () => {
    renderPage();
    fireEvent.click(await screen.findByRole("button", { name: "Quitar" }));
    expect(api.deleteBlock).not.toHaveBeenCalled();
    vi.mocked(api.listUpcomingBlocks).mockResolvedValue([]);
    fireEvent.click(screen.getByRole("button", { name: "Sí, quitar" }));

    expect(
      await screen.findByText("No tenés bloqueos próximos."),
    ).toBeInTheDocument();
    expect(api.deleteBlock).toHaveBeenCalledWith(1);
  });
});
