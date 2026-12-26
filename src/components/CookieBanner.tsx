import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { COOKIE_PREFERENCES_OPEN, readCookieConsent, saveCookieConsent, type ConsentValue } from "@/lib/cookiePreferences";

/** Load or block Google Analytics based on consent */
const updateGAConsent = (consent: ConsentValue) => {
  const gtag = (window as any).gtag;
  if (!gtag) return;
  if (consent === "accepted") {
    gtag("consent", "update", { analytics_storage: "granted" });
  } else {
    gtag("consent", "update", { analytics_storage: "denied" });
  }
};

const CookieBanner = () => {
  const [visible, setVisible] = useState(false);
  const { lang } = useI18n();
  const en = lang === "en";

  useEffect(() => {
    const stored = readCookieConsent();
    updateGAConsent(stored);
    const timer = !stored ? setTimeout(() => setVisible(true), 1200) : undefined;
    const reopen = () => setVisible(true);
    window.addEventListener(COOKIE_PREFERENCES_OPEN, reopen);
    return () => {
      clearTimeout(timer);
      window.removeEventListener(COOKIE_PREFERENCES_OPEN, reopen);
    };
  }, []);

  const handleConsent = (value: "accepted" | "rejected") => {
    saveCookieConsent(value);
    updateGAConsent(value);
    if (value === "accepted") {
      window.dispatchEvent(new Event("ga-consent-granted"));
    }
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="fixed bottom-0 left-0 right-0 z-[9999] p-4 md:p-6"
          role="dialog"
          aria-label={en ? "Cookie preferences" : "Preferenze cookie"}
          aria-modal="false"
        >
          <div className="max-w-4xl mx-auto bg-card/95 backdrop-blur-xl border border-border/60 rounded-xl p-5 md:p-6 shadow-2xl">
            <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
              <div className="flex-1 text-sm text-muted-foreground leading-relaxed">
                <p>
                  {en
                    ? "This site uses necessary storage and Google Analytics for visit statistics. Accept or reject analytics cookies. YouTube videos load only when requested; ShinyStat visit counting remains active independently of this choice."
                    : "Questo sito usa strumenti tecnici e Google Analytics per le statistiche. Puoi accettare o rifiutare i cookie analitici. I video YouTube si caricano solo su richiesta; il conteggio ShinyStat resta attivo indipendentemente da questa scelta."}{" "}
                  <Link
                    to="/cookie-policy"
                    className="text-accent hover:underline"
                  >
                    Cookie Policy
                  </Link>{" "}
                  ·{" "}
                  <Link
                    to="/privacy-policy"
                    className="text-accent hover:underline"
                  >
                    Privacy Policy
                  </Link>
                </p>
              </div>
              <div className="flex gap-3 shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleConsent("rejected")}
                  className="text-xs border-border/50 hover:border-accent hover:text-accent"
                >
                  {en ? "Reject" : "Rifiuta"}
                </Button>
                <Button
                  size="sm"
                  onClick={() => handleConsent("accepted")}
                  className="text-xs bg-accent hover:bg-accent/80 text-accent-foreground"
                >
                  {en ? "Accept" : "Accetta"}
                </Button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CookieBanner;
