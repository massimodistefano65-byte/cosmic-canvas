import { Link, useParams, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { ArrowLeft, Palette } from "lucide-react";
import Navbar from "@/components/Navbar";
import SEOHead from "@/components/SEOHead";
import ArchiveCard from "@/components/archive/ArchiveCard";
import ArchiveMediaDialog from "@/components/archive/ArchiveMediaDialog";
import ArchiveFooter from "@/components/archive/ArchiveFooter";
import { useSectionAudio } from "@/hooks/useSectionAudio";
import { useI18n } from "@/lib/i18n";
import { otherProjects, getOtherProjectBySlug } from "@/lib/archiveData";

const ProgettiIndex = () => {
  useSectionAudio("home");
  const { t, lang } = useI18n();
  const en = lang === "en";
  const { slug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();
  const current = slug ? getOtherProjectBySlug(slug) : null;

  useEffect(() => {
    if (slug && !current) navigate("/archive/progetti", { replace: true });
  }, [slug, current, navigate]);

  const hasAny = otherProjects.length > 0;
  const currentTitle = current ? (en ? current.titleEn || current.title : current.title) : "";
  const currentCategory = current
    ? en
      ? current.categoryEn || current.category
      : current.category
    : undefined;
  const currentDescription = current
    ? en
      ? current.descriptionEn || current.description
      : current.description
    : undefined;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEOHead
        title={
          current
            ? en
              ? `${currentTitle} — project by Massimo Di Stefano visual artist`
              : `${currentTitle} — progetto di Massimo Di Stefano artista`
            : en
              ? "Other Art Projects — Massimo Di Stefano"
              : "Altri progetti artistici — Massimo Di Stefano"
        }
        description={
          currentDescription ||
          (en
            ? "Signature projects and collaborations by Massimo Di Stefano, Italian visual artist."
            : "Progetti d'autore e collaborazioni di Massimo Di Stefano, artista visivo italiano.")
        }
        canonicalPath={current ? `/archive/progetti/${current.slug}` : "/archive/progetti"}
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
              {en ? "Other Projects" : "Altri Progetti"}
            </h1>
          </div>

          {hasAny ? (
            <div className="mx-auto grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 md:max-w-5xl md:grid-cols-3">
              {otherProjects.map((p) => {
                const cover = p.media.find((m) => m.type === "image")?.src;
                const empty = p.media.length === 0;
                const title = en ? p.titleEn || p.title : p.title;
                return (
                  <ArchiveCard
                    key={p.id}
                    to={`/archive/progetti/${p.slug}`}
                    title={title}
                    cover={cover}
                    icon={<Palette size={56} strokeWidth={1} />}
                    emptyLabel={empty ? t("archive.comingSoon") : undefined}
                  />
                );
              })}
            </div>
          ) : (
            <p
              className="mx-auto max-w-xl text-center text-muted-foreground"
              style={{ fontFamily: "'Raleway', sans-serif" }}
            >
              {t("archive.noProjects")}
            </p>
          )}

          <ArchiveFooter />
        </div>
      </div>

      <ArchiveMediaDialog
        isOpen={!!current}
        onClose={() => navigate("/archive/progetti")}
        title={currentTitle}
        subtitle={currentCategory}
        body={en ? currentDescription : current?.longDescription || currentDescription}
        materials={current?.media}
      />
    </div>
  );
};

export default ProgettiIndex;