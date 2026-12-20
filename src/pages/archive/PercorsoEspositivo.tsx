import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import Navbar from "@/components/Navbar";
import SEOHead from "@/components/SEOHead";
import ArchiveMediaDialog from "@/components/archive/ArchiveMediaDialog";
import ArchiveFooter from "@/components/archive/ArchiveFooter";
import { useSectionAudio } from "@/hooks/useSectionAudio";
import { useI18n } from "@/lib/i18n";
import { timeline, TimelineEntry } from "@/lib/archiveData";

const PercorsoEspositivo = () => {
  useSectionAudio("home");
  const { lang } = useI18n();
  const en = lang === "en";
  const [active, setActive] = useState<TimelineEntry | null>(null);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEOHead
        title={
          en
            ? "Exhibition Path — Massimo Di Stefano visual artist"
            : "Percorso espositivo — Massimo Di Stefano artista visivo"
        }
        description={
          en
            ? "Official exhibition timeline of Massimo Di Stefano, Italian visual artist."
            : "Timeline ufficiale delle mostre ed esposizioni di Massimo Di Stefano, artista visivo italiano."
        }
        canonicalPath="/archive/mostre/percorso-espositivo"
      />
      <Navbar />

      <div className="pt-24 pb-12">
        <div className="mx-auto max-w-[920px] px-6 md:px-12">
          <Link
            to="/archive/mostre"
            onClick={() => window.scrollTo(0, 0)}
            className="inline-flex items-center gap-2 text-white/85 hover:text-white transition-colors drop-shadow-[0_0_6px_rgba(255,255,255,0.2)] hover:drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]"
            style={{ fontFamily: "'Raleway', sans-serif" }}
          >
            <ArrowLeft size={20} aria-hidden="true" />
            <span>{en ? "Back to Exhibitions" : "Torna alle Mostre"}</span>
          </Link>

          <header className="my-14 text-center">
            <h1
              className="text-4xl font-light leading-tight tracking-wide text-foreground md:text-6xl"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
            >
              Massimo Di Stefano
            </h1>
            <p
              className="mt-3 text-base font-light tracking-[0.2em] uppercase text-foreground/65 md:text-lg"
              style={{ fontFamily: "'Raleway', sans-serif" }}
            >
              {en ? "Exhibition Path" : "Percorso Espositivo"}
            </p>
            <div className="mx-auto mt-6 h-px w-24 bg-[#d4af7a]/40" />
          </header>

          <article
            className="space-y-14"
            style={{ fontFamily: "'Raleway', sans-serif" }}
          >
            {timeline.map((year) => (
              <section key={year.year}>
                <h2
                  className="mb-6 text-2xl font-light tracking-wider text-[#d4af7a] md:text-3xl"
                  style={{ fontFamily: "'Raleway', sans-serif" }}
                >
                  {year.year}
                </h2>
                <ul className="space-y-5">
                  {year.entries.map((e) => {
                    const hasMaterials = !!e.materials && e.materials.length > 0;
                    const entryText = en ? e.textEn || e.text : e.text;
                    const entryNote = en ? e.noteEn || e.note : e.note;
                    return (
                      <li
                        key={e.id}
                        className="flex gap-4 text-[16px] leading-[1.85] text-foreground/85 md:text-[17px]"
                      >
                        <span className="mt-[10px] inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-foreground/40" />
                        <div className="flex-1">
                          <div className="flex items-start gap-3">
                            <span>{entryText}</span>
                            {hasMaterials && (
                              <button
                                onClick={() => setActive(e)}
                                aria-label={
                                  en
                                    ? "Open related materials"
                                    : "Apri materiali correlati"
                                }
                                className="relative mt-[10px] inline-flex h-3 w-3 shrink-0 items-center justify-center"
                              >
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#d4af7a]/60 opacity-80" />
                                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#d4af7a] shadow-[0_0_8px_rgba(212,175,122,0.8)]" />
                              </button>
                            )}
                          </div>
                          {entryNote && (
                            <p className="mt-1 pl-0 text-[15px] italic text-foreground/55">
                              {entryNote}
                            </p>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </article>

          <ArchiveFooter />
        </div>
      </div>

      <ArchiveMediaDialog
        isOpen={!!active}
        onClose={() => setActive(null)}
        title={active ? (en ? active.textEn || active.text : active.text) : ""}
        subtitle={
          active ? (en ? active.noteEn || active.note : active.note) : undefined
        }
        materials={active?.materials}
      />
    </div>
  );
};

export default PercorsoEspositivo;