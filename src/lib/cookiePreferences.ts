export const COOKIE_CONSENT_KEY = "cookie_consent";
export const COOKIE_PREFERENCES_OPEN = "cookie-preferences-open";
export const COOKIE_CONSENT_CHANGED = "cookie-consent-changed";
export type ConsentValue = "accepted" | "rejected" | null;

export function readCookieConsent(): ConsentValue {
  const value = localStorage.getItem(COOKIE_CONSENT_KEY);
  return value === "accepted" || value === "rejected" ? value : null;
}

export function saveCookieConsent(value: Exclude<ConsentValue, null>) {
  localStorage.setItem(COOKIE_CONSENT_KEY, value);
  window.dispatchEvent(new CustomEvent(COOKIE_CONSENT_CHANGED, { detail: value }));
}

export function openCookiePreferences() {
  window.dispatchEvent(new Event(COOKIE_PREFERENCES_OPEN));
}