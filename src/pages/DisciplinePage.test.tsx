import { describe, it, expect, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import DisciplinePage from "./DisciplinePage";
import { I18nProvider } from "@/lib/i18n";
import { AudioProvider } from "@/components/AudioProvider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { getArtworksByDiscipline } from "@/lib/artworkData";

function renderDiscipline(disciplineKey: string, path = "/") {
  window.history.replaceState({}, "", path);
  return render(
    <I18nProvider>
      <AudioProvider>
        <TooltipProvider>
          <MemoryRouter initialEntries={[path]}>
            <DisciplinePage disciplineKey={disciplineKey} />
          </MemoryRouter>
        </TooltipProvider>
      </AudioProvider>
    </I18nProvider>,
  );
}

describe("DisciplinePage published filter and cataloguing notice", () => {
  beforeEach(() => {
    window.history.replaceState({}, "", "/");
  });

  it("shows only published artworks in painting and displays the Italian notice", () => {
    const expectedPublished = getArtworksByDiscipline("painting").filter((a) => a.published).length;
    const { container } = renderDiscipline("painting", "/painting");
    const images = container.querySelectorAll("img");
    expect(images.length).toBe(expectedPublished);
    expect(
      screen.getByText("Altre opere in fase di catalogazione e digitalizzazione"),
    ).toBeInTheDocument();
  });

  it("shows only published artworks in t-shirt and displays the English notice on /en", () => {
    const expectedPublished = getArtworksByDiscipline("t-shirt").filter((a) => a.published).length;
    const { container } = renderDiscipline("t-shirt", "/en/t-shirt");
    const images = container.querySelectorAll("img");
    expect(images.length).toBe(expectedPublished);
    expect(
      screen.getByText("Further artworks currently being catalogued and digitised"),
    ).toBeInTheDocument();
  });

  it("displays the cataloguing notice in photography and digital-art as well", () => {
    const { unmount } = renderDiscipline("photography", "/photography");
    expect(
      screen.getByText("Altre opere in fase di catalogazione e digitalizzazione"),
    ).toBeInTheDocument();
    unmount();

    renderDiscipline("digital-art", "/en/digital-art");
    expect(
      screen.getByText("Further artworks currently being catalogued and digitised"),
    ).toBeInTheDocument();
  });
});