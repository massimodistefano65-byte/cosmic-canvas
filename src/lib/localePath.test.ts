import { describe, expect, it } from "vitest";
import { langFromPath, localizePath, stripLangPrefix } from "@/lib/localePath";

describe("indirizzi per lingua", () => {
  it("lascia invariati gli indirizzi italiani", () => {
    for (const p of ["/", "/bio", "/painting", "/painting/awakening-in-kyoto", "/archive/critiche/dicono-di-me", "/condizioni-vendita"]) {
      expect(langFromPath(p)).toBe("it");
      expect(localizePath(p, "it")).toBe(p);
    }
  });

  it("aggiunge /en agli indirizzi inglesi", () => {
    expect(localizePath("/", "en")).toBe("/en");
    expect(localizePath("/bio", "en")).toBe("/en/bio");
    expect(localizePath("/painting/awakening-in-kyoto", "en")).toBe("/en/painting/awakening-in-kyoto");
  });

  it("riconosce l'inglese solo da /en e /en/...", () => {
    expect(langFromPath("/en")).toBe("en");
    expect(langFromPath("/en/bio")).toBe("en");
    expect(langFromPath("/energia")).toBe("it");
    expect(langFromPath("/painting/en")).toBe("it");
  });

  it("torna all'indirizzo italiano dalla pagina inglese", () => {
    expect(stripLangPrefix("/en")).toBe("/");
    expect(stripLangPrefix("/en/bio")).toBe("/bio");
    expect(localizePath("/en/painting/orbs", "it")).toBe("/painting/orbs");
    expect(localizePath("/en/bio", "en")).toBe("/en/bio");
  });
});
