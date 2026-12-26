import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { I18nProvider } from "@/lib/i18n";
import GalleryGrid from "./GalleryGrid";

afterEach(cleanup);

describe("artwork titles on touch", () => {
  it("keeps the title hidden until touched and clears it on scrolling or cancellation", () => {
    render(<MemoryRouter><I18nProvider><GalleryGrid items={[{ id: "opera", title: "Opera di prova", thumbnailUrl: "" }]} discipline="painting" gradientFrom="" gradientTo="" /></I18nProvider></MemoryRouter>);
    const tile = screen.getByRole("listitem");
    const title = screen.getByText("Opera di prova");
    expect(title.classList.contains("opacity-0")).toBe(true);
    fireEvent.touchStart(tile);
    expect(title.classList.contains("opacity-100")).toBe(true);
    fireEvent.touchMove(tile);
    expect(title.classList.contains("opacity-0")).toBe(true);
    fireEvent.touchStart(tile);
    fireEvent.touchCancel(tile);
    expect(title.classList.contains("opacity-0")).toBe(true);
  });

  it("opens the artwork when the touch is completed as a click", () => {
    render(<MemoryRouter initialEntries={["/painting"]}><I18nProvider><Routes><Route path="/painting" element={<GalleryGrid items={[{ id: "opera", title: "Opera di prova", thumbnailUrl: "" }]} discipline="painting" gradientFrom="" gradientTo="" />} /><Route path="/painting/opera" element={<h1>Scheda opera</h1>} /></Routes></I18nProvider></MemoryRouter>);
    const tile = screen.getByRole("listitem");
    fireEvent.touchStart(tile);
    fireEvent.touchEnd(tile);
    fireEvent.click(tile);
    expect(screen.getByRole("heading", { name: "Scheda opera" })).toBeVisible();
  });
});