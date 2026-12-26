import CookiePreferencesButton from "@/components/CookiePreferencesButton";
import { Link } from "react-router-dom";
import MusicCredits from "@/components/MusicCreditsDialog";
import { useI18n } from "@/lib/i18n";

export default function ArchiveFooter() {
  const { t, lang } = useI18n();

  return (
    <footer className="mt-10 border-t border-white/10 pt-6 pb-6 text-center text-white">
      <p className="text-xs font-light tracking-wide">
        © 2026 Massimo Di Stefano. {t("contact.rights")}
      </p>
      <MusicCredits />
      <div className="mt-3 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[10px] opacity-70">
              <CookiePreferencesButton />
        <Link
          to="/privacy-policy"
          className="hover:text-accent transition-colors uppercase tracking-widest"
        >
          Privacy Policy
        </Link>
        <Link
          to="/cookie-policy"
          className="hover:text-accent transition-colors uppercase tracking-widest"
        >
          Cookie Policy
        </Link>
        <Link
          to="/condizioni-vendita"
          className="hover:text-accent transition-colors uppercase tracking-widest"
        >
          {lang === "en"
            ? "Terms of Sale & Returns"
            : "Condizioni di vendita e recesso"}
        </Link>
      </div>
    </footer>
  );
}