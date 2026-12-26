import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import Navbar from "@/components/Navbar";
import SEOHead from "@/components/SEOHead";
import ArchiveFooter from "@/components/archive/ArchiveFooter";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { useSectionAudio } from "@/hooks/useSectionAudio";
import { useI18n } from "@/lib/i18n";
import { videos } from "@/lib/archiveData";
import { useEffect, useState } from "react";
import { COOKIE_CONSENT_CHANGED } from "@/lib/cookiePreferences";

const VideoIndex = () => {
  useSectionAudio("home");
  const { t, lang } = useI18n();
  const en = lang === "en";
  const [loadedVideos, setLoadedVideos] = useState<string[]>([]);
  useEffect(() => {
    const resetVideos = () => setLoadedVideos([]);
    window.addEventListener(COOKIE_CONSENT_CHANGED, resetVideos);
    return () => window.removeEventListener(COOKIE_CONSENT_CHANGED, resetVideos);
  }, []);

  const visibleVideos = videos.filter((v) => v.published !== false);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEOHead
        title={
          en
            ? "Videos & Documentaries — Massimo Di Stefano visual artist"
            : "Video e documentari — Massimo Di Stefano artista"
        }
        description={
          en
            ? "Videos, interviews and documentaries dedicated to the artistic path of Massimo Di Stefano."
            : "Video, interviste e documentari dedicati al percorso artistico di Massimo Di Stefano."
        }
        canonicalPath="/archive/video"
      />
      <Navbar />

      <div className="pt-24 pb-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Link
            to="/archive"
            onClick={() => window.scrollTo(0, 0)}
            className="inline-flex items-center gap-2 text-white/85 hover:text-white transition-colors drop-shadow-[0_0_6px_rgba(255,255,255,0.2)] hover:drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]"
            style={{ fontFamily: "'Raleway', sans-serif" }}
          >
            <ArrowLeft size={20} aria-hidden="true" />
            <span>{t("archive.backToArchive")}</span>
          </Link>

          <div className="my-12 text-center">
            <h1
              className="text-4xl font-light tracking-wider text-foreground md:text-6xl"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
            >
              {en ? "Videos" : "Video"}
            </h1>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {visibleVideos.map((v) => {
              const title = en ? v.titleEn || v.title : v.title;
              const category = en ? v.categoryEn || v.category : v.category;
              const description = en ? v.descriptionEn || v.description : v.description;

              return (
                <Card
                  key={v.id}
                  className="group border-border/50 bg-card/55 backdrop-blur-sm transition-all duration-300 hover:border-[#d4af7a]/60"
                >
                  <CardContent className="p-6">
                    <div className="mb-4 aspect-video w-full overflow-hidden rounded">
                      {loadedVideos.includes(v.youtubeId) ? <iframe
                        src={`https://www.youtube-nocookie.com/embed/${v.youtubeId}?rel=0`}
                        title={title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        loading="lazy"
                        className="h-full w-full"
                      /> : (
                        <div className="h-full flex flex-col items-center justify-center gap-3 bg-background/80 px-4 text-center">
                          <p className="text-xs text-muted-foreground">{en ? "Loading this video connects to YouTube/Google. Privacy-enhanced mode does not mean no data is exchanged." : "Caricare questo video stabilisce una connessione con YouTube/Google. La privacy migliorata non esclude lo scambio di dati."}</p>
                          <button type="button" className="rounded border border-accent px-4 py-2 text-sm text-accent hover:bg-accent/10" aria-label={en ? `Load video: ${title}` : `Carica video: ${title}`} onClick={() => setLoadedVideos((ids) => [...ids, v.youtubeId])}>
                            {en ? "Load video" : "Carica video"}
                          </button>
                        </div>
                      )}
                    </div>
                    <CardTitle
                      className="mb-2 text-xl font-normal tracking-wide"
                      style={{ fontFamily: "'Raleway', sans-serif" }}
                    >
                      {title}
                    </CardTitle>
                    <CardDescription
                      className="mb-3"
                      style={{ fontFamily: "'Raleway', sans-serif" }}
                    >
                      {category}
                    </CardDescription>
                    <p
                      className="text-sm text-muted-foreground"
                      style={{ fontFamily: "'Raleway', sans-serif" }}
                    >
                      {description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <ArchiveFooter />
        </div>
      </div>
    </div>
  );
};

export default VideoIndex;