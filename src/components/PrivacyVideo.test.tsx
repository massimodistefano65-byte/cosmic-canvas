import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import PrivacyVideo from "./PrivacyVideo";
import { I18nProvider } from "@/lib/i18n";
import { saveCookieConsent } from "@/lib/cookiePreferences";
import { act } from "react";

afterEach(cleanup);
describe("video privacy choice", () => {
  it("loads no player before a request and unloads it when preferences change", () => {
    localStorage.clear();
    const { container } = render(<I18nProvider><PrivacyVideo youtubeId="x9ZMeR7e4MU" title="Video di prova" /></I18nProvider>);
    expect(container.querySelector("iframe")).toBeNull();
    expect(container.querySelector("img")?.getAttribute("src")).toBe("/images/archive/video/x9ZMeR7e4MU.webp");
    fireEvent.click(screen.getByRole("button", { name: "Riproduci video: Video di prova" }));
    expect(container.querySelector("iframe")?.src).toBe("https://www.youtube-nocookie.com/embed/x9ZMeR7e4MU?rel=0&autoplay=1");
    act(() => saveCookieConsent("rejected"));
    expect(container.querySelector("iframe")).toBeNull();
    expect(screen.getByRole("button", { name: "Riproduci video: Video di prova" })).toBeVisible();
  });
});