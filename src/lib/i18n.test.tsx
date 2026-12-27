import { describe, expect, it, beforeEach } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { I18nProvider, useI18n } from "@/lib/i18n";

const Probe = () => {
  const { lang, setLang } = useI18n();
  return <button onClick={() => setLang(lang === "it" ? "en" : "it")}>{lang}</button>;
};

describe("lingua legata all'indirizzo", () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.replaceState(null, "", "/");
  });

  it("un indirizzo italiano resta in italiano anche se in passato era stato scelto l'inglese", () => {
    localStorage.setItem("lang", "en");
    window.history.replaceState(null, "", "/bio");
    render(<I18nProvider><Probe /></I18nProvider>);
    expect(screen.getByRole("button")).toHaveTextContent("it");
    expect(window.location.pathname).toBe("/bio");
  });

  it("un indirizzo /en apre il sito in inglese", () => {
    window.history.replaceState(null, "", "/en/painting/orbs");
    render(<I18nProvider><Probe /></I18nProvider>);
    expect(screen.getByRole("button")).toHaveTextContent("en");
  });

  it("il cambio lingua porta alla stessa pagina nell'altra lingua, mantenendo i parametri", () => {
    window.history.replaceState(null, "", "/painting?filtro=oro#top");
    render(<I18nProvider><Probe /></I18nProvider>);
    act(() => screen.getByRole("button").click());
    expect(window.location.pathname + window.location.search + window.location.hash).toBe("/en/painting?filtro=oro#top");
    expect(screen.getByRole("button")).toHaveTextContent("en");
    act(() => screen.getByRole("button").click());
    expect(window.location.pathname + window.location.search + window.location.hash).toBe("/painting?filtro=oro#top");
    expect(screen.getByRole("button")).toHaveTextContent("it");
  });
});
