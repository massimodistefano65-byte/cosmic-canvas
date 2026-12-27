import type { Lang } from "@/lib/i18n";

/**
 * Indirizzi per lingua.
 * - Italiano: indirizzi storici senza prefisso (/, /bio, /painting/opera) — NON cambiano.
 * - Inglese: stessi indirizzi con prefisso /en (/en, /en/bio, /en/painting/opera).
 */
export const EN_PREFIX = "/en";

/** Lingua indicata dall'indirizzo: inglese solo per /en e /en/... */
export const langFromPath = (pathname: string): Lang => {
  const p = pathname.toLowerCase();
  return p === EN_PREFIX || p.startsWith(`${EN_PREFIX}/`) ? "en" : "it";
};

/** Toglie il prefisso inglese: /en/bio → /bio, /en → /. Gli indirizzi italiani restano identici. */
export const stripLangPrefix = (pathname: string): string => {
  if (langFromPath(pathname) !== "en") return pathname || "/";
  const rest = pathname.slice(EN_PREFIX.length);
  return rest === "" ? "/" : rest;
};

/** Indirizzo della stessa pagina nella lingua richiesta. */
export const localizePath = (pathname: string, lang: Lang): string => {
  const base = stripLangPrefix(pathname);
  if (lang !== "en") return base;
  return base === "/" ? EN_PREFIX : `${EN_PREFIX}${base}`;
};
