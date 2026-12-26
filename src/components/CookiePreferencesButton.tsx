import { useI18n } from "@/lib/i18n";
import { openCookiePreferences } from "@/lib/cookiePreferences";

export default function CookiePreferencesButton() {
  const { lang } = useI18n();
  return (
    <button type="button" onClick={openCookiePreferences} className="text-accent hover:underline transition-colors uppercase tracking-widest">
      {lang === "en" ? "Manage cookies" : "Gestisci cookie"}
    </button>
  );
}