import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { COOKIE_CONSENT_CHANGED } from "@/lib/cookiePreferences";

export default function PrivacyVideo({ youtubeId, title, className = "bg-background/80 text-foreground" }: { youtubeId: string; title: string; className?: string }) {
  const { lang } = useI18n();
  const en = lang === "en";
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    setLoaded(false);
    const reset = () => setLoaded(false);
    window.addEventListener(COOKIE_CONSENT_CHANGED, reset);
    return () => window.removeEventListener(COOKIE_CONSENT_CHANGED, reset);
  }, [youtubeId]);

  return loaded ? (
    <iframe src={`https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0`} title={title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen loading="lazy" className="h-full w-full" />
  ) : (
    <div className={`h-full flex flex-col items-center justify-center gap-3 px-4 text-center ${className}`}>
      <p className="text-xs opacity-80">{en ? "Loading this video connects to YouTube/Google. Privacy-enhanced mode does not mean no data is exchanged." : "Caricare questo video stabilisce una connessione con YouTube/Google. La privacy migliorata non esclude lo scambio di dati."}</p>
      <button type="button" className="rounded border border-current px-4 py-2 text-sm hover:opacity-80" aria-label={en ? `Load video: ${title}` : `Carica video: ${title}`} onClick={() => setLoaded(true)}>
        {en ? "Load video" : "Carica video"}
      </button>
    </div>
  );
}