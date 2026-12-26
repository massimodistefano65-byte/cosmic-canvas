import { describe, expect, it } from "vitest";
import { formatPaperUnits } from "./paperUnits";

describe("paper grammage display", () => {
  it("uses g/m² for Italian and English units without changing the amount", () => {
    expect(formatPaperUnits("Carta 300g/m², paper 300gsm, 250 g/m2")).toBe("Carta 300 g/m², paper 300 g/m², 250 g/m²");
    expect(formatPaperUnits("300 euro · 45 × 32 cm")).toBe("300 euro · 45 × 32 cm");
  });
});