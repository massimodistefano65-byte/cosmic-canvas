import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { COOKIE_CONSENT_CHANGED } from "@/lib/cookiePreferences";
import { Play } from "lucide-react";

export default function PrivacyVideo({ youtubeId, title, posterSrc, className = "text-foreground" }: { youtubeId: string; title: string; posterSrc?: string; className?: string }) {
  const { lang } = useI18n();
  const en = lang === "en";
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    setLoaded(false);
    const reset = () => setLoaded(false);
    window.addEventListener(COOKIE_CONSENT_CHANGED, reset);
    return () => window.removeEventListener(COOKIE_CONSENT_CHANGED, reset);
  }, [youtubeId]);

  return (
    <figure className={`w-full ${className}`}>
      <div className="relative aspect-video w-full overflow-hidden rounded">
        {loaded ? (
          <iframe src={`https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0&autoplay=1`} title={title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen className="h-full w-full" />
        ) : (
          <button type="button" className="group/video relative block h-full w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary" aria-label={en ? `Play video: ${title}` : `Riproduci video: ${title}`} onClick={() => setLoaded(true)}>
            <img src={posterSrc || `/images/archive/video/${encodeURIComponent(youtubeId)}.webp`} alt="" className="h-full w-full object-cover" decoding="async" />
            <span className="absolute inset-0 flex items-center justify-center bg-black/10 transition-colors group-hover/video:bg-black/20">
              <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/70 bg-black/60 text-white shadow-lg transition-transform group-hover/video:scale-105">
                <Play className="ml-1 h-7 w-7" fill="currentColor" aria-hidden="true" />
              </span>
            </span>
          </button>
        )}
      </div>
      <figcaption className="mt-2 text-[11px] leading-relaxed opacity-65">
        {en ? "Pressing Play connects to YouTube/Google in privacy-enhanced mode." : "Premendo Play ti colleghi a YouTube/Google in modalità privacy migliorata."}
      </figcaption>
    </figure>
  );
}