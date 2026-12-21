import { Link, useParams, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { ArrowLeft, FileText } from "lucide-react";
import Navbar from "@/components/Navbar";
import SEOHead from "@/components/SEOHead";
import ArchiveCard from "@/components/archive/ArchiveCard";
import ArchiveMediaDialog from "@/components/archive/ArchiveMediaDialog";
import ArchiveFooter from "@/components/archive/ArchiveFooter";
import { useSectionAudio } from "@/hooks/useSectionAudio";
import { useI18n } from "@/lib/i18n";
import { criticisms, getCriticismBySlug } from "@/lib/archiveData";

/**
 * Gestisce sia la griglia /archive/critiche sia il dettaglio /archive/critiche/:slug
 * (rendering del popup editoriale sopra alla griglia).
 */
const CritichePagina = () => {
  useSectionAudio("home");
  const { t, lang } = useI18n();
  const en = lang === "en";
  const { slug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();
  const current = slug ? getCriticismBySlug(slug) : null;

  // Se lo slug è invalido, riporta alla griglia
  useEffect(() => {
    if (slug && !current) navigate("/archive/critiche", { replace: true });
  }, [slug, current, navigate]);

  const seoTitle = current
    ? en
      ? `${current.titleEn || current.title} — art criticism | Massimo Di Stefano visual artist`
      : `${current.title} — critica d'arte | Massimo Di Stefano artista`
    : en
      ? "Art Criticism — Archive Massimo Di Stefano visual artist"
      : "Critiche d'arte — Archivio Massimo Di Stefano artista visivo";

  const seoDesc =
    (en ? current?.excerptEn || current?.excerpt : current?.excerpt) ||
    (en
      ? "Critical essays and reviews dedicated to the work of Massimo Di Stefano, Italian visual artist."
      : "Testi critici e recensioni dedicati all'opera di Massimo Di Stefano, artista visivo italiano.");

  const seoPath = current ? `/archive/critiche/${current.slug}` : "/archive/critiche";

  const visibleCriticisms = criticisms.filter((c) => c.published !== false);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEOHead title={seoTitle} description={seoDesc} canonicalPath={seoPath} />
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
              {en ? "Art Criticism" : "Critiche"}
            </h1>
          </div>

          <div className="mx-auto grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 md:max-w-5xl md:grid-cols-3">
            {visibleCriticisms.map((c) => (
              <ArchiveCard
                key={c.id}
                to={`/archive/critiche/${c.slug}`}
                title={en ? c.titleEn || c.title : c.title}
                cover={c.coverImage}
                icon={<FileText size={56} strokeWidth={1} />}
              />
            ))}
          </div>

          <ArchiveFooter />
        </div>
      </div>

      <ArchiveMediaDialog
        isOpen={!!current}
        onClose={() => navigate("/archive/critiche")}
        title={current ? (en ? current.titleEn || current.title : current.title) : ""}
        subtitle={current ? (en ? current.authorEn || current.author : current.author) : undefined}
        body={current ? (en ? current.bodyEn || current.body : current.body) : undefined}
        materials={current?.materials}
      />
    </div>
  );
};

export default CritichePagina;