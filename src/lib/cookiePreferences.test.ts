import { beforeEach, describe, expect, it, vi } from "vitest";
import { COOKIE_CONSENT_CHANGED, COOKIE_PREFERENCES_OPEN, openCookiePreferences, readCookieConsent, saveCookieConsent } from "./cookiePreferences";

describe("cookie preferences", () => {
  beforeEach(() => localStorage.clear());
  it("never treats missing or invalid choices as consent", () => {
    expect(readCookieConsent()).toBeNull();
    localStorage.setItem("cookie_consent", "other");
    expect(readCookieConsent()).toBeNull();
  });
  it("persists acceptance and rejection and notifies loaded players", () => {
    const changed = vi.fn();
    window.addEventListener(COOKIE_CONSENT_CHANGED, changed);
    saveCookieConsent("accepted");
    expect(readCookieConsent()).toBe("accepted");
    saveCookieConsent("rejected");
    expect(readCookieConsent()).toBe("rejected");
    expect(changed).toHaveBeenCalledTimes(2);
    window.removeEventListener(COOKIE_CONSENT_CHANGED, changed);
  });
  it("reopens preferences without clearing the current choice", () => {
    saveCookieConsent("rejected");
    const opened = vi.fn();
    window.addEventListener(COOKIE_PREFERENCES_OPEN, opened);
    openCookiePreferences();
    expect(opened).toHaveBeenCalledOnce();
    expect(readCookieConsent()).toBe("rejected");
    window.removeEventListener(COOKIE_PREFERENCES_OPEN, opened);
  });
});