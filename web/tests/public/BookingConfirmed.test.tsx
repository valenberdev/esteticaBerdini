import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import BookingConfirmed from "../../src/public/BookingConfirmed";

describe("BookingConfirmed", () => {
  it("muestra el link de gestión y lo copia", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });
    const url = "https://esteticaberdini.pages.dev/turno/abc";

    render(
      <BookingConfirmed
        manageUrl={url}
        summary="Dermaplaning · martes 8/12, 09:00"
      />,
    );

    expect(
      screen.getByRole("heading", { name: "¡Listo, tu turno está reservado!" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Dermaplaning · martes 8/12, 09:00"),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: url })).toHaveAttribute(
      "href",
      url,
    );

    fireEvent.click(screen.getByRole("button", { name: "Copiar link" }));
    expect(writeText).toHaveBeenCalledWith(url);
    expect(await screen.findByText("Link copiado")).toBeInTheDocument();
  });
});
