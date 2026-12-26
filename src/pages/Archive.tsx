import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import SEOHead from "@/components/SEOHead";
import ArchiveCard from "@/components/archive/ArchiveCard";
import ArchiveFooter from "@/components/archive/ArchiveFooter";
import { useSectionAudio } from "@/hooks/useSectionAudio";
import { ArrowLeft, Image, Video, Download, FileText, Palette, Heart } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { exhibitions, videos, downloads, criticisms, otherProjects } from "@/lib/archiveData";

/**
 * Archive home — griglia modulare.
 * Ogni card apre la sotto-sezione dedicata.
 */
const Archive = () => {
  useSectionAudio("home");
  const { t, lang } = useI18n();
  const en = lang === "en";

  const hasVideo = videos.length > 0;
  const hasDownload = downloads.length > 0;
  const hasCritiche = criticisms.length > 0;
  const hasProgetti = otherProjects.some((p) => p.media.length > 0);

  const cards: Array<{
    to: string;
    title: string;
    cover?: string;
    icon: React.ReactNode;
    empty: boolean;
  }> = [
    { to: "/archive/mostre", title: t("archive.card.mostre"), icon: <Image size={64} strokeWidth={1} />, empty: false },
    { to: "/archive/video", title: t("archive.card.video"), icon: <Video size={64} strokeWidth={1} />, empty: !hasVideo },
    { to: "/archive/download", title: t("archive.card.download"), icon: <Download size={64} strokeWidth={1} />, empty: !hasDownload },
    { to: "/archive/critiche", title: t("archive.card.critiche"), icon: <FileText size={64} strokeWidth={1} />, empty: !hasCritiche },
    { to: "/archive/progetti", title: t("archive.card.progetti"), icon: <Palette size={64} strokeWidth={1} />, empty: !hasProgetti },
    { to: "/archive/mia-selezione", title: t("archive.card.selezione"), icon: <Heart size={64} strokeWidth={1} />, empty: false },
  ];

  // Conserviamo import `exhibitions` solo se in futuro si mostra conteggio
  void exhibitions;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEOHead
        title={
          en
            ? "Archive — Exhibitions, reviews and journey | Massimo Di Stefano"
            : "Archivio — Mostre, critiche e percorso espositivo | Massimo Di Stefano"
        }
        description={
          en
            ? "Official archive of Massimo Di Stefano, visual artist: exhibitions, exhibition path, videos, critical texts and projects."
            : "Archivio ufficiale di Massimo Di Stefano, artista visivo: mostre, percorso espositivo, video, critiche d'arte e altri progetti."
        }
        canonicalPath="/archive"
      />
      <Navbar />

      <div className="pt-24 pb-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            onClick={() => window.scrollTo(0, 0)}
            className="inline-flex items-center gap-2 text-white/85 hover:text-white transition-colors mb-8 drop-shadow-[0_0_6px_rgba(255,255,255,0.2)] hover:drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]"
          >
            <ArrowLeft size={20} aria-hidden="true" />
            <span>{t("discipline.back")}</span>
          </Link>

          <div className="mb-16 text-center">
            <h1
              className="mb-4 text-4xl font-light tracking-wider text-foreground md:text-6xl"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
            >
              {en ? "Archive" : "Archivio"}
            </h1>
            <p
              className="mx-auto max-w-2xl text-base text-muted-foreground md:text-lg"
              style={{ fontFamily: "'Raleway', sans-serif" }}
            >
              {t("archive.subtitle")}
            </p>
          </div>

          <div className="mx-auto grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 md:max-w-5xl md:grid-cols-3">
            {cards.map((c) => (
              <ArchiveCard
                key={c.to}
                to={c.to}
                title={c.title}
                cover={c.cover}
                icon={c.icon}
                emptyLabel={c.empty ? t("archive.comingSoon") : undefined}
              />
            ))}
          </div>

          <ArchiveFooter />
        </div>
      </div>
    </div>
  );
};

export default Archive;