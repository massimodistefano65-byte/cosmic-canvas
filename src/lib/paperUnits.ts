/** Presentation only: never change the Excel source or pricing keys. */
export function formatPaperUnits(text: string): string {
  return text.replace(/(\d+(?:[.,]\d+)?)\s*(?:gsm\b|g\s*\/\s*m(?:²|2))/gi, "$1 g/m²");
}