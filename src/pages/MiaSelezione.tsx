import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Heart, ArrowLeft } from "lucide-react";
import Navbar from "@/components/Navbar";
import SEOHead from "@/components/SEOHead";
import ArchiveFooter from "@/components/archive/ArchiveFooter";
import { getWishlist } from "@/hooks/useWishlist";
import { useI18n } from "@/lib/i18n";
import { useSectionAudio } from "@/hooks/useSectionAudio";
import { getSlugGradient } from "@/lib/slugGradient";

export default function MiaSelezione() {
  const navigate = useNavigate();
  const { t, lang } = useI18n();
  const en = lang === "en";
  useSectionAudio("home");
  const [items, setItems] = useState(getWishlist());
  const [touchedId, setTouchedId] = useState<string | null>(null);

  useEffect(() => {
    setItems(getWishlist());
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <SEOHead
        title={
          en
            ? "My selection — Massimo Di Stefano"
            : "La mia selezione — Massimo Di Stefano"
        }
        description={
          en
            ? "Your favourite artworks selected from the portfolio of Massimo Di Stefano."
            : "Le tue opere preferite selezionate dal portfolio di Massimo Di Stefano."
        }
        canonicalPath="/archive/mia-selezione"
      />
      <Navbar />

      <main className="flex-1 pt-24 pb-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Link
            to="/archive"
            onClick={() => window.scrollTo(0, 0)}
            className="inline-flex items-center gap-2 text-white/85 hover:text-white transition-colors mb-8 drop-shadow-[0_0_6px_rgba(255,255,255,0.2)] hover:drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]"
          >
            <ArrowLeft size={20} aria-hidden="true" />
            <span>{t("archive.backToArchive")}</span>
          </Link>

          <div className="my-8 text-center">
            <h1
              className="text-4xl font-light tracking-wider text-foreground md:text-6xl"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
            >
              {t("archive.card.selezione")}
            </h1>
          </div>

          {items.length === 0 ? (
            <div className="py-20 flex flex-col items-center justify-center text-center">
              <Heart size={48} className="text-muted-foreground/25 mb-4" aria-hidden="true" />
              <p
                className="text-sm text-muted-foreground mb-6"
                style={{ fontFamily: "'Raleway', sans-serif" }}
              >
                {t("archive.selection.empty")}
              </p>
              <button
                type="button"
                onClick={() => {
                  window.scrollTo(0, 0);
                  navigate("/archive");
                }}
                className="text-xs tracking-wider uppercase border border-white/35 text-white/90 px-5 py-2.5 rounded-full hover:border-white hover:text-white transition-colors"
                style={{ fontFamily: "'Raleway', sans-serif" }}
              >
                {t("archive.selection.explore")}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mt-10">
              {items.map((item, idx) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: idx * 0.04 }}
                  className="cursor-pointer group relative rounded-lg overflow-hidden shadow-[0_0_16px_2px_rgba(255,255,255,0.25)] hover:shadow-[0_0_24px_4px_rgba(255,255,255,0.45)] transition-shadow duration-700 border border-white/5 aspect-[4/5]"
                  style={{ background: getSlugGradient(item.id) }}
                  onClick={() => navigate(`/${item.discipline}/${item.id}`)}
                  onTouchStart={() => setTouchedId(item.id)}
                  onTouchEnd={() => setTouchedId(null)}
                  onTouchCancel={() => setTouchedId(null)}
                  onTouchMove={() => setTouchedId(null)}
                >
                  {item.thumbnailUrl ? (
                    <img
                      src={item.thumbnailUrl}
                      alt={item.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      loading="lazy"
                      decoding="async"
                    />
                  ) : null}
                  <div className={`absolute inset-0 ${touchedId === item.id ? "bg-black/50" : "bg-black/0"} group-hover:bg-black/50 transition-all duration-500 flex items-end`}>
                    <p
                      className={`text-white font-medium text-sm p-4 ${touchedId === item.id ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"} group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500`}
                      style={{ fontFamily: "'Raleway', sans-serif" }}
                    >
                      {item.title}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          <ArchiveFooter />
        </div>
      </main>
    </div>
  );
}