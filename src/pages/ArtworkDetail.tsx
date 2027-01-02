import { useState, useEffect, useRef, useCallback } from "react";
import useEmblaCarousel from "embla-carousel-react";

import { useParams, Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Lightbox from "@/components/Lightbox";
import InfoRequestDialog from "@/components/InfoRequestDialog";
import PurchaseOptionsDialog from "@/components/PurchaseOptionsDialog";
import { minPriceForArtwork } from "@/lib/purchaseConfig";
import MeaningDialog from "@/components/MeaningDialog";
import CertificateDialog from "@/components/CertificateDialog";
import ShareMenu from "@/components/ShareMenu";
import MeditationMode from "@/components/MeditationMode";
import SEOHead from "@/components/SEOHead";
import { motion } from "framer-motion";
import CrossFadeImage from "@/components/CrossFadeImage";
import { ArrowLeft, Heart, Stamp, ExternalLink, Info, Bookmark, Download } from "lucide-react";
import { getArtwork } from "@/lib/artworkData";
import { getSlugGradient } from "@/lib/slugGradient";
import { useI18n } from "@/lib/i18n";
import { useSectionAudio } from "@/hooks/useSectionAudio";
import { useArtworkLike } from "@/hooks/useArtworkLike";
import { useWishlist } from "@/hooks/useWishlist";
import { generateArtworkPdf } from "@/lib/generateArtworkPdf";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

/** Modalità Meditazione — icona "espandi": quattro angoli aperti verso l'esterno */
const ExpandIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="seal-pulse"
  >
    <path d="M4 9V4h5" />
    <path d="M20 9V4h-5" />
    <path d="M4 15v5h5" />
    <path d="M20 15v5h-5" />
  </svg>
);

const disciplineLabels: Record<string, string> = {
  painting: "Painting",
  photography: "Photography",
  "digital-art": "Digital Art",
  "t-shirt": "T-Shirt",
};

const disciplineSeoLabel: Record<string, string> = {
  painting: "pittura contemporanea",
  photography: "fotografia artistica",
  "digital-art": "arte digitale",
  "t-shirt": "t-shirt d'artista",
};

/**
 * Carica il primo file markdown disponibile tra i candidati passati.
 * Filtra i falsi positivi dovuti al fallback SPA (index.html servito con 200).
 */
async function fetchFirstMarkdown(urls: string[]): Promise<string | null> {
  for (const url of urls) {
    if (!url) continue;
    try {
      const r = await fetch(url, { cache: "no-cache" });
      if (!r.ok) continue;
      const ctype = (r.headers.get("content-type") || "").toLowerCase();
      if (ctype.includes("text/html")) continue;
      const text = await r.text();
      const head = text.trimStart().slice(0, 200).toLowerCase();
      if (
        head.startsWith("<!doctype") ||
        head.startsWith("<html") ||
        head.includes("<head") ||
        head.includes("<script")
      ) {
        continue;
      }
      if (!text.trim()) continue;
      return text;
    } catch {
      // prova il candidato successivo
    }
  }
  return null;
}

const ArtworkDetail = () => {
  const { discipline, artworkId } = useParams<{ discipline: string; artworkId: string }>();
  const [selectedImage, setSelectedImage] = useState(0);
  const [mainImgError, setMainImgError] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const { liked, count: likeCount, toggle: toggleLike } = useArtworkLike(discipline, artworkId);
  const [infoOpen, setInfoOpen] = useState(false);
  const { has: inWishlist, add: addWishlist, remove: removeWishlist } = useWishlist();
  const [meaningOpen, setMeaningOpen] = useState(false);
  const [hasMeaning, setHasMeaning] = useState(false);
  const [meaningContent, setMeaningContent] = useState<string>("");
  const [purchaseOpen, setPurchaseOpen] = useState(false);
  const [hasPurchase, setHasPurchase] = useState(false);
  const [purchaseContent, setPurchaseContent] = useState<string>("");
  const [certificateOpen, setCertificateOpen] = useState(false);
  const [dedicationMd, setDedicationMd] = useState<string>("");
  const [zenOpen, setZenOpen] = useState(false);
  const [zenImageUrl, setZenImageUrl] = useState("");
  const mobilePhotoRef = useRef<HTMLDivElement | null>(null);
  const { t, lang } = useI18n();

  // Carosello mobile: scorrimento laterale fluido, senza dissolvenze né salti
  // Su PC il carosello resta spento (active: false): si attiva solo sotto i 768px
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "center",
    containScroll: "trimSnaps",
    duration: 28,
    active: false,
    breakpoints: { "(max-width: 767px)": { active: true } },
  });

  const onEmblaSelect = useCallback(() => {
    if (!emblaApi) return;
    // Solo su telefono: su PC il carosello nascosto non deve toccare la foto
    if (!window.matchMedia("(max-width: 767px)").matches) return;
    setSelectedImage(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on("select", onEmblaSelect);
    onEmblaSelect();
    return () => {
      emblaApi.off("select", onEmblaSelect);
    };
  }, [emblaApi, onEmblaSelect]);

  // Apertura scheda opera: sempre in cima, foto grande subito visibile
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [discipline, artworkId]);

  useEffect(() => {
    if (emblaApi && window.matchMedia("(max-width: 767px)").matches) {
      emblaApi.scrollTo(0, true);
    }
  }, [discipline, artworkId, emblaApi]);

  const isTshirt = discipline === "t-shirt";
  const purchaseLabel = discipline === "painting"
    ? t("artwork.purchaseOptions")
    : t("artwork.purchaseOptionsExt");

  useSectionAudio(discipline === "photography" ? "painting" : discipline || "home");

  const artwork = getArtwork(discipline || "", artworkId || "");

  const meaningUrl = artwork
    ? lang === "en"
      ? `/artworks/${discipline}/${artwork.id}/meaning-en.md|/artworks/${discipline}/${artwork.id}/meaning.md`
      : `/artworks/${discipline}/${artwork.id}/meaning.md`
    : "";

  const dedicationUrl = artwork
    ? lang === "en"
      ? `/artworks/${discipline}/${artwork.id}/dedication-en.md|/artworks/${discipline}/${artwork.id}/dedication.md`
      : `/artworks/${discipline}/${artwork.id}/dedication.md`
    : "";

  useEffect(() => {
    if (!meaningUrl) {
      setHasMeaning(false);
      setMeaningContent("");
      return;
    }
    let cancelled = false;
    fetchFirstMarkdown(meaningUrl.split("|"))
      .then((text) => {
        if (cancelled) return;
        if (text) {
          setHasMeaning(true);
          setMeaningContent(text);
        } else {
          setHasMeaning(false);
          setMeaningContent("");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setHasMeaning(false);
          setMeaningContent("");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [meaningUrl]);

  useEffect(() => {
    if (!dedicationUrl) {
      setDedicationMd("");
      return;
    }
    let cancelled = false;
    fetchFirstMarkdown(dedicationUrl.split("|"))
      .then((text) => {
        if (!cancelled) setDedicationMd(text || "");
      })
      .catch(() => {
        if (!cancelled) setDedicationMd("");
      });
    return () => {
      cancelled = true;
    };
  }, [dedicationUrl]);

  const purchaseUrl = discipline
    ? lang === "en"
      ? `/artworks/${discipline}/purchase-en.md|/artworks/${discipline}/purchase.md`
      : `/artworks/${discipline}/purchase.md`
    : "";
  useEffect(() => {
    if (!purchaseUrl) {
      setHasPurchase(false);
      setPurchaseContent("");
      return;
    }
    let cancelled = false;
    fetchFirstMarkdown(purchaseUrl.split("|"))
      .then((text) => {
        if (cancelled) return;
        if (text) {
          setHasPurchase(true);
          setPurchaseContent(text);
        } else {
          setHasPurchase(false);
          setPurchaseContent("");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setHasPurchase(false);
          setPurchaseContent("");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [purchaseUrl]);

  if (!artwork) {
    return (
      <div className="h-screen bg-background text-foreground flex items-center justify-center">
        <p>{t("artwork.notFound")}</p>
      </div>
    );
  }

  const discLabel = disciplineLabels[discipline || ""] || discipline;
  const seoDiscLabel = disciplineSeoLabel[discipline || ""] || discLabel;

  const isSold = (artwork.price ?? "").trim().toLowerCase() === "collezione privata";
  const isEn = lang === "en";
  const displayTechnique = isEn && artwork.techniqueEn?.trim()
    ? artwork.techniqueEn.trim()
    : artwork.technique;
  const displayDimensions = isEn && artwork.dimensionsEn?.trim()
    ? artwork.dimensionsEn.trim()
    : artwork.dimensions;
  const rawPrice = isEn && artwork.priceEn?.trim() ? artwork.priceEn.trim() : (artwork.price ?? "");
  const fromPrice = artwork.isConfigurable && (discipline === "photography" || discipline === "digital-art") ? minPriceForArtwork(artwork.shape) : 0;
  const trimmedRaw = rawPrice.trim();
  const formattedRawPrice = /^\d+(?:[.,]\d+)?$/.test(trimmedRaw)
    ? `€ ${trimmedRaw.replace(".", ",")}`
    : rawPrice;
  const displayPrice = isSold
    ? t("cert.privateCollection")
    : fromPrice
    ? `${isEn ? "From" : "A partire da"} € ${String(fromPrice).replace(".", ",")}`
    : formattedRawPrice;
  const showPurchase = (hasPurchase || !!artwork.isConfigurable) && !isSold;
  const effectiveDedication = dedicationMd.trim() || artwork.dedication || "";
  const isArchived = isSold;

  const sealIcon = (size: number) => (
    <Stamp
      size={size}
      aria-hidden="true"
      className="text-[#d4af7a] inline-block align-middle ml-1 seal-pulse"
      style={{ filter: "drop-shadow(0 0 5px rgba(212,175,122,0.65))" }}
    />
  );

  const allImages = [
    { url: artwork.main, label: isEn ? "Artwork" : "Opera" },
    ...artwork.images,
  ].filter((img) => img.url);

  const imgAltLabel = (label: string) =>
    isEn ? label.replace(/^Dettaglio\b/i, "Detail") : label;

  const currentImageUrl = allImages[selectedImage]?.url || "";
  const fullResUrl = selectedImage === 0 && artwork.full ? artwork.full : currentImageUrl;

  const scrollPhotoIntoView = () => {
    const el = mobilePhotoRef.current;
    if (!el) return;
    const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 72);
    requestAnimationFrame(() => window.scrollTo({ top, behavior: "smooth" }));
  };

  const selectMobileImage = (index: number) => {
    scrollPhotoIntoView();
    if (emblaApi) emblaApi.scrollTo(index);
    else setSelectedImage(index);
  };

  const zenUrlFor = (idx: number) =>
    idx === 0 && artwork.full ? artwork.full : allImages[idx]?.url || "";

  const renderZenButton = (idx: number) => (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          onClick={() => { setZenImageUrl(zenUrlFor(idx)); setZenOpen(true); }}
          aria-label={t("artwork.tt.zen")}
          className="w-9 h-9 rounded-full aspect-square shrink-0 border border-border/40 bg-background text-white brightness-125 hover:border-foreground/30 transition-all duration-300 flex items-center justify-center"
        >
          <ExpandIcon />
        </button>
      </TooltipTrigger>
      <TooltipContent side="left" className="text-xs">{t("artwork.tt.zen")}</TooltipContent>
    </Tooltip>
  );

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "VisualArtwork",
    name: artwork.title,
    artist: {
      "@type": "Person",
      name: "Massimo Di Stefano",
      url: isEn ? "https://www.massimodistefano.com/en" : "https://www.massimodistefano.com",
      sameAs: isEn ? "https://www.massimodistefano.com/en/bio" : "https://www.massimodistefano.com/bio",
      jobTitle: isEn ? "Visual Artist" : "Artista Visivo",
    },
    dateCreated: artwork.year,
    artMedium: displayTechnique,
    artform: discLabel,
    width: displayDimensions,
    image: artwork.main
      ? `https://www.massimodistefano.com${artwork.main}`
      : undefined,
    url: isEn
      ? `https://www.massimodistefano.com/en/${discipline}/${artworkId}`
      : `https://www.massimodistefano.com/${discipline}/${artworkId}`,
    description: isEn
      ? `${artwork.title} (${artwork.year}) — ${displayTechnique}, ${displayDimensions}. Artwork by Massimo Di Stefano, visual artist.`
      : `${artwork.title} (${artwork.year}) — ${artwork.technique}, ${artwork.dimensions}. Opera di Massimo Di Stefano, artista visivo.`,
  };

  const seoDiscLabelEn = ({ painting: "contemporary painting", photography: "fine art photography", "digital-art": "digital art", "t-shirt": "artist T-shirt" } as Record<string, string>)[discipline || ""] || discLabel;
  const seoTitle = isEn
    ? `${artwork.title} (${artwork.year}) — ${seoDiscLabelEn} by Massimo Di Stefano`
    : `${artwork.title} (${artwork.year}) — ${seoDiscLabel} di Massimo Di Stefano`;
  const seoDescription = isEn
    ? `${artwork.title} (${artwork.year}) — ${displayTechnique}, ${displayDimensions}. Artwork by Massimo Di Stefano, Italian visual artist.`
    : `${artwork.title} (${artwork.year}) — ${artwork.technique}, ${artwork.dimensions}. Opera di Massimo Di Stefano, artista visivo italiano.`;

  return (
    <main className="min-h-screen md:h-screen md:overflow-hidden bg-background text-foreground flex flex-col">
      <SEOHead
        title={seoTitle}
        description={seoDescription}
        canonicalPath={`/${discipline}/${artworkId}`}
        ogImage={artwork.main}
        jsonLd={jsonLd}
      />
      <Navbar />
      <Lightbox
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        imageUrl={fullResUrl}
        alt={`${artwork.title} - ${imgAltLabel(allImages[selectedImage]?.label || "")}`}
      />
      <InfoRequestDialog
        isOpen={infoOpen}
        onClose={() => setInfoOpen(false)}
        artworkTitle={artwork.title}
        discipline={discipline || ""}
      />
      <MeaningDialog
        isOpen={meaningOpen}
        onClose={() => setMeaningOpen(false)}
        artworkTitle={artwork.title}
        content={meaningContent}
      />
      <PurchaseOptionsDialog
        isOpen={purchaseOpen}
        onClose={() => setPurchaseOpen(false)}
        artworkTitle={artwork.title}
        discipline={discipline || ""}
        shape={artwork.shape}
        price={displayPrice}
        slug={artwork.id}
        isConfigurable={artwork.isConfigurable}
        preview={artwork.preview}
        squareImage={artwork.square}
      />
      {isArchived && (
        <CertificateDialog
          isOpen={certificateOpen}
          onClose={() => setCertificateOpen(false)}
          archiveId={artwork.archiveId}
          artworkTitle={artwork.title}
          dedication={effectiveDedication}
          year={artwork.year}
          technique={displayTechnique}
          dimensions={displayDimensions}
          imageUrl={artwork.main}
          meaning={meaningContent}
          artworkUrl={`https://www.massimodistefano.com/${discipline}/${artworkId}`}
        />
      )}
      <MeditationMode
        isOpen={zenOpen}
        onClose={() => { setZenOpen(false); setZenImageUrl(""); }}
        imageUrl={zenImageUrl || fullResUrl}
        alt={artwork.title}
      />

      {/* ===== DESKTOP LAYOUT (md+) ===== */}
      <div className="hidden md:flex flex-1 pt-16 min-h-0 relative">
        <Link
        to={`/${discipline}`}
        className="absolute top-1/2 -translate-y-1/2 left-6 z-10 w-9 h-9 rounded-full border border-white/60 bg-white/5 flex items-center justify-center text-white shadow-[0_0_10px_rgba(255,255,255,0.25)] hover:border-white hover:bg-white/15 hover:shadow-[0_0_18px_rgba(255,255,255,0.6)] transition-all duration-300"
        aria-label={isEn ? `Back to ${discLabel}` : `Torna a ${discLabel}`}
      >
        <ArrowLeft size={18} aria-hidden="true" />
      </Link>

        <div className="flex w-full h-full items-center min-h-0">
          <div className="flex-shrink-0 w-16" />

          {/* CENTER — Main artwork */}
          <div className="flex-1 flex items-center justify-center min-w-0 h-full py-6 px-10">
            <div className="relative inline-block group">
              <div className="absolute -inset-[3px] rounded opacity-30 group-hover:opacity-50 transition-opacity duration-700 blur-[8px] pointer-events-none bg-white/20" />
              <button
                onClick={() => setLightboxOpen(true)}
                className="relative block cursor-zoom-in grid place-items-center bg-black rounded overflow-hidden"
                style={{ maxWidth: "1200px", maxHeight: "82vh" }}
                aria-label={isEn ? `Enlarge ${artwork.title}` : `Ingrandisci ${artwork.title}`}
              >
                {currentImageUrl && !mainImgError ? (
                  <CrossFadeImage
                    src={currentImageUrl}
                    alt={`${artwork.title} ${isEn ? "by" : "di"} Massimo Di Stefano — ${imgAltLabel(allImages[selectedImage]?.label || (isEn ? "artwork" : "opera"))}`}
                    className="max-w-full max-h-[82vh] object-contain"
                    duration={1600}
                    eager
                    onError={() => setMainImgError(true)}
                  />
                ) : (
                  <div
                    className="w-[60vw] max-w-[1200px] aspect-[4/5] max-h-[82vh] flex items-center justify-center text-muted-foreground/50 text-xs"
                    style={{ background: getSlugGradient(artwork.id), gridArea: "1 / 1" }}
                  >
                    {artwork.title}
                  </div>
                )}
              </button>
            </div>
          </div>

          {/* RIGHT — Info column */}
          <div
            className="flex-shrink-0 flex flex-col gap-8 pt-[12vh] pb-6 pl-4 pr-10 max-h-[calc(100vh-4rem)] overflow-y-auto overflow-x-visible"
            style={{ width: "clamp(235px, 25vw, 320px)" }}
          >
            <div>
              <h1
                className="text-2xl tracking-wide text-foreground leading-snug"
                style={{ fontFamily: "'Raleway', sans-serif", fontWeight: 300 }}
              >
                {artwork.title}
              </h1>
              <p className="text-[14px] tracking-[0.25em] uppercase mt-3 text-white font-normal"
                 style={{ fontFamily: "'Raleway', sans-serif" }}
              >
                {artwork.year}
              </p>
            </div>

            <div className="space-y-4">
              {!isTshirt && (
                <div className="border-t border-border/30 pt-3">
                  <p className="text-[11px] tracking-[0.22em] uppercase text-white/90 mb-1.5 font-medium"
                     style={{ fontFamily: "'Raleway', sans-serif" }}
                  >
                    {t("artwork.dimensions")}
                  </p>
                  <p className="text-[15px] text-white font-normal leading-snug"
                     style={{ fontFamily: "'Raleway', sans-serif" }}
                  >{displayDimensions}</p>
                </div>
              )}
              <div className="border-t border-border/30 pt-3">
                <p className="text-[11px] tracking-[0.22em] uppercase text-white/90 mb-1.5 font-medium"
                   style={{ fontFamily: "'Raleway', sans-serif" }}
                >
                  {t("artwork.technique")}
                </p>
                <p className="text-[15px] text-white font-normal leading-snug"
                   style={{ fontFamily: "'Raleway', sans-serif" }}
                >{displayTechnique}</p>
              </div>
              {isTshirt && artwork.shopPlatform && artwork.shopUrl ? (
                <div className="border-t border-border/30 pt-4">
                  <a
                    href={artwork.shopUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="animate-shop-pulse inline-flex items-center justify-center gap-2 w-full px-5 py-3 rounded border border-border/40 hover:border-foreground/40 bg-white/5 hover:bg-white/10 text-foreground text-[11px] tracking-[0.3em] uppercase transition-colors"
                    style={{ fontFamily: "'Raleway', sans-serif" }}
                  >
                    <span>{t("artwork.buyOn")} {artwork.shopPlatform}</span>
                    <ExternalLink size={13} aria-hidden="true" />
                  </a>
                </div>
              ) : (
                <div className="border-t border-border/30 pt-3">
                  <p className="text-[11px] tracking-[0.22em] uppercase text-white/90 mb-1.5 font-medium"
                     style={{ fontFamily: "'Raleway', sans-serif" }}
                  >
                    {t("artwork.price")}
                  </p>
                  {isArchived ? (
                    <button
                      type="button"
                      onClick={() => setCertificateOpen(true)}
                      aria-label={isEn ? "Open Digital Certificate of Authenticity" : "Apri Certificato di Autenticità Digitale"}
                      title={t("artwork.tt.seal")}
                      className="group w-full text-left text-[15px] font-normal flex items-center justify-between cursor-pointer transition-colors text-[#d4af7a] hover:text-[#e6c592]"
                      style={{ fontFamily: "'Raleway', sans-serif" }}
                    >
                      <span>{displayPrice}</span>
                      {sealIcon(22)}
                    </button>
                  ) : (
                    <p className="text-[15px] text-white font-normal leading-snug"
                       style={{ fontFamily: "'Raleway', sans-serif" }}
                    >
                      <span>{displayPrice || "€ —"}</span>
                    </p>
                  )}
                </div>
              )}
              {hasMeaning && (
                <div className="border-t border-border/30 pt-3">
                  <button
                    type="button"
                    onClick={() => setMeaningOpen(true)}
                    className="text-[12px] tracking-[0.22em] uppercase text-white text-left leading-relaxed cursor-pointer hover:opacity-75 transition-opacity"
                    style={{ fontFamily: "'Raleway', sans-serif" }}
                  >
                    {t("artwork.meaning")}
                  </button>
                </div>
              )}
              {showPurchase && (
                <div className="border-t border-border/30 pt-3">
                  <button
                    type="button"
                    onClick={() => setPurchaseOpen(true)}
                    className="text-[12px] tracking-[0.22em] uppercase text-white text-left leading-relaxed cursor-pointer hover:opacity-75 transition-opacity seal-pulse"
                    style={{ fontFamily: "'Raleway', sans-serif" }}
                  >
                    <motion.span
                      className="inline-block"
                      whileHover={{ x: [-2, 2, -2, 0] }}
                      transition={{ duration: 0.4, type: "spring" }}
                    >
                      {purchaseLabel}
                    </motion.span>
                  </button>
                </div>
              )}
            </div>

            <TooltipProvider delayDuration={200}>
              <div className="flex items-center gap-3 pt-2">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      onClick={toggleLike}
                      aria-label={t("artwork.tt.like")}
                      className={`h-9 px-3 rounded-full border flex items-center gap-1.5 transition-all duration-300 ${
                        liked
                          ? "text-red-500 border-red-500/40"
                          : "text-muted-foreground/80 border-border/40 hover:border-foreground/30 hover:text-foreground"
                      }`}
                    >
                      <Heart size={16} fill={liked ? "currentColor" : "none"} aria-hidden="true" />
                      <span className="text-xs tabular-nums">{likeCount}</span>
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="text-xs">{t("artwork.tt.like")}</TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      onClick={() => {
                        if (inWishlist(artwork.id)) removeWishlist(artwork.id);
                        else addWishlist({ id: artwork.id, title: artwork.title, thumbnailUrl: artwork.preview, discipline: discipline || "" });
                      }}
                      aria-label={t("artwork.tt.wishlist")}
                      className={`w-9 h-9 rounded-full border flex items-center justify-center transition-all duration-300 ${
                        inWishlist(artwork.id)
                          ? "text-amber-500 border-amber-500/40"
                          : "text-muted-foreground/80 border-border/40 hover:border-foreground/30 hover:text-foreground"
                      }`}
                    >
                      <Bookmark size={16} fill={inWishlist(artwork.id) ? "currentColor" : "none"} aria-hidden="true" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="text-xs">{t("artwork.tt.wishlist")}</TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      onClick={() => setInfoOpen(true)}
                      aria-label={t("artwork.tt.info")}
                      className="w-9 h-9 rounded-full border border-border/40 text-muted-foreground/80 hover:border-foreground/30 hover:text-foreground transition-all duration-300 flex items-center justify-center"
                    >
                      <Info size={16} aria-hidden="true" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="text-xs">{t("artwork.tt.info")}</TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      onClick={async () => {
                        try {
                          await generateArtworkPdf({
                            title: artwork.title,
                            year: artwork.year,
                            dimensions: displayDimensions,
                            technique: displayTechnique,
                            price: displayPrice,
                            discipline: discLabel,
                            imageUrl: currentImageUrl || undefined,
                          });
                        } catch { /* ignore */ }
                      }}
                      aria-label={t("artwork.tt.pdf")}
                      className="w-9 h-9 rounded-full border border-border/40 text-muted-foreground/80 hover:border-foreground/30 hover:text-foreground transition-all duration-300 flex items-center justify-center"
                    >
                      <Download size={16} aria-hidden="true" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="text-xs">{t("artwork.tt.pdf")}</TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="inline-flex">
                      <ShareMenu url={`/${discipline}/${artworkId}`} title={artwork.title} />
                    </span>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="text-xs">{t("artwork.tt.share")}</TooltipContent>
                </Tooltip>

              </div>
            </TooltipProvider>

            <div className="relative flex flex-col gap-5 pt-2" role="group" aria-label={isEn ? "Artwork images" : "Immagini dell'opera"}>
              <TooltipProvider delayDuration={200}>
                {allImages.length <= 1 ? (
                  <div className="flex justify-end">{renderZenButton(0)}</div>
                ) : (
                  allImages.map((img, idx) => (
                    <div key={idx} className="flex items-start justify-end gap-3">
                      {renderZenButton(idx)}
                      <button
                        onClick={() => setSelectedImage(idx)}
                        className={`w-36 h-36 rounded overflow-hidden border transition-all duration-500 ${
                          selectedImage === idx
                            ? "border-accent"
                            : "border-border/20 hover:border-accent/40"
                        }`}
                        style={{ boxShadow: "0 0 8px 2px rgba(255,255,255,0.35)" }}
                        onMouseEnter={(e) => e.currentTarget.style.boxShadow = "0 0 12px 3px rgba(255,255,255,0.55)"}
                        onMouseLeave={(e) => e.currentTarget.style.boxShadow = "0 0 8px 2px rgba(255,255,255,0.35)"}
                      >
                        <img
                          src={img.url}
                          alt={imgAltLabel(img.label)}
                          className="w-full h-full object-cover"
                          loading="lazy"
                          decoding="async"
                        />
                      </button>
                    </div>
                  ))
                )}
              </TooltipProvider>
            </div>
          </div>
        </div>
      </div>

      {/* ===== MOBILE LAYOUT (<md) ===== */}
      <div className="md:hidden flex-1 pt-16 overflow-y-auto">
        <div className="flex items-center px-4 py-3">
          <Link
            to={`/${discipline}`}
            className="w-9 h-9 rounded-full border border-white/60 bg-white/5 flex items-center justify-center text-white shadow-[0_0_10px_rgba(255,255,255,0.25)] hover:border-white hover:bg-white/15 hover:shadow-[0_0_18px_rgba(255,255,255,0.6)] transition-all duration-300"
            aria-label={isEn ? `Back to ${discLabel}` : `Torna a ${discLabel}`}
          >
            <ArrowLeft size={18} aria-hidden="true" />
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="px-4 pb-16"
        >
          {/* 1. FOTO GRANDE */}
          <div ref={mobilePhotoRef} className="relative w-full mb-4 group scroll-mt-20">
            <div className="absolute -inset-[3px] rounded opacity-30 group-hover:opacity-50 transition-opacity duration-700 blur-[6px] pointer-events-none bg-white/20" />
            <div className="relative w-full h-[62svh] bg-black rounded overflow-hidden">
              <div className="embla h-full overflow-hidden" ref={emblaRef}>
                <div className="flex h-full touch-pan-y">
                  {allImages.map((img, idx) => (
                    <div key={idx} className="flex-[0_0_100%] min-w-0 h-full">
                      <button
                        type="button"
                        onClick={() => setLightboxOpen(true)}
                        aria-label={isEn ? `Enlarge ${artwork.title}` : `Ingrandisci ${artwork.title}`}
                        className="w-full h-full cursor-zoom-in flex items-center justify-center overflow-hidden"
                      >
                        <img
                          src={img.url}
                          alt={`${artwork.title} ${isEn ? "by" : "di"} Massimo Di Stefano — ${imgAltLabel(img.label || (isEn ? "artwork" : "opera"))}`}
                          className="max-w-full max-h-full w-auto h-auto object-contain block"
                          loading={idx === 0 ? "eager" : "lazy"}
                          decoding="async"
                          draggable={false}
                        />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 2. TITOLO E ANNO */}
          <div className="mb-6">
            <h1
              className="text-2xl tracking-wide text-foreground leading-tight"
              style={{ fontFamily: "'Raleway', sans-serif", fontWeight: 300 }}
            >
              {artwork.title}
            </h1>
            <p className="text-[14px] tracking-[0.25em] uppercase mt-2 text-white font-normal">
              {artwork.year}
            </p>
          </div>

          {/* 3. MINIATURE */}
          {allImages.length > 1 && (
            <div className="flex gap-4 overflow-x-auto pb-4 mb-8 -mx-4 px-4" role="group" aria-label={isEn ? "Artwork images" : "Immagini dell'opera"}>
              {allImages.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => selectMobileImage(idx)}
                  className={`flex-shrink-0 w-24 h-24 rounded overflow-hidden border transition-all duration-500 ${
                    selectedImage === idx
                      ? "border-accent"
                      : "border-border/20 hover:border-accent/40"
                  }`}
                  style={{ boxShadow: "0 0 8px 2px rgba(255,255,255,0.35)" }}
                >
                  <img
                    src={img.url}
                    alt={imgAltLabel(img.label)}
                    className="w-full h-full object-cover"
                    loading="lazy"
                    decoding="async"
                  />
                </button>
              ))}
            </div>
          )}

          {/* 4. DATI TECNICI E AZIONI */}
          <div className="space-y-4 mb-6">
            <div className="space-y-3">
              {!isTshirt && (
                <div className="border-t border-border/30 pt-3">
                  <p className="text-[11px] tracking-[0.2em] uppercase text-white/90 mb-1 font-medium">
                    {t("artwork.dimensions")}
                  </p>
                  <p className="text-sm text-white font-normal">{displayDimensions}</p>
                </div>
              )}
              <div className="border-t border-border/30 pt-3">
                <p className="text-[11px] tracking-[0.2em] uppercase text-white/90 mb-1 font-medium">
                  {t("artwork.technique")}
                </p>
                <p className="text-sm text-white font-normal">{displayTechnique}</p>
              </div>
              {isTshirt && artwork.shopPlatform && artwork.shopUrl ? (
                <div className="border-t border-border/30 pt-4">
                  <a
                    href={artwork.shopUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="animate-shop-pulse inline-flex items-center justify-center gap-2 w-full px-5 py-3 rounded border border-border/40 hover:border-foreground/40 bg-white/5 hover:bg-white/10 text-foreground text-[10px] tracking-[0.25em] uppercase transition-colors"
                  >
                    <span>{t("artwork.buyOn")} {artwork.shopPlatform}</span>
                    <ExternalLink size={12} aria-hidden="true" />
                  </a>
                </div>
              ) : (
                <div className="border-t border-border/30 pt-3">
                  <p className="text-[11px] tracking-[0.2em] uppercase text-white/90 mb-1 font-medium">
                    {t("artwork.price")}
                  </p>
                  {isArchived ? (
                    <button
                      type="button"
                      onClick={() => setCertificateOpen(true)}
                      aria-label={isEn ? "Open Digital Certificate of Authenticity" : "Apri Certificato di Autenticità Digitale"}
                      title={t("artwork.tt.seal")}
                      className="w-full text-left text-sm font-normal flex items-center justify-between cursor-pointer transition-colors text-[#d4af7a] hover:text-[#e6c592]"
                    >
                      <span>{displayPrice}</span>
                      {sealIcon(20)}
                    </button>
                  ) : (
                    <p className="text-sm text-white font-normal">
                      <span>{displayPrice || "€ —"}</span>
                    </p>
                  )}
                </div>
              )}
              {hasMeaning && (
                <div className="border-t border-border/30 pt-3">
                  <button
                    type="button"
                    onClick={() => setMeaningOpen(true)}
                    className="text-[12px] tracking-[0.2em] uppercase text-white text-left leading-relaxed cursor-pointer hover:opacity-75 transition-opacity"
                  >
                    {t("artwork.meaning")}
                  </button>
                </div>
              )}
              {showPurchase && (
                <div className="border-t border-border/30 pt-3">
                  <button
                    type="button"
                    onClick={() => setPurchaseOpen(true)}
                    className="text-[12px] tracking-[0.2em] uppercase text-white text-left leading-relaxed cursor-pointer hover:opacity-75 transition-opacity seal-pulse"
                  >
                    <motion.span
                      className="inline-block"
                      whileHover={{ x: [-2, 2, -2, 0] }}
                      transition={{ duration: 0.4, type: "spring" }}
                    >
                      {purchaseLabel}
                    </motion.span>
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={toggleLike}
                aria-label={t("artwork.tt.like")}
                className={`h-9 px-3 rounded-full border flex items-center gap-1.5 transition-all duration-300 ${
                  liked
                    ? "text-red-500 border-red-500/40"
                    : "text-muted-foreground/80 border-border/40 hover:border-foreground/30 hover:text-foreground"
                }`}
              >
                <Heart size={16} fill={liked ? "currentColor" : "none"} aria-hidden="true" />
                <span className="text-xs tabular-nums">{likeCount}</span>
              </button>
              <button
                onClick={() => {
                  if (inWishlist(artwork.id)) removeWishlist(artwork.id);
                  else addWishlist({ id: artwork.id, title: artwork.title, thumbnailUrl: artwork.preview, discipline: discipline || "" });
                }}
                aria-label={t("artwork.tt.wishlist")}
                className={`w-9 h-9 rounded-full border flex items-center justify-center transition-all duration-300 ${
                  inWishlist(artwork.id)
                    ? "text-amber-500 border-amber-500/40"
                    : "text-muted-foreground/80 border-border/40 hover:border-foreground/30 hover:text-foreground"
                }`}
              >
                <Bookmark size={16} fill={inWishlist(artwork.id) ? "currentColor" : "none"} aria-hidden="true" />
              </button>
              <button
                onClick={() => setInfoOpen(true)}
                aria-label={t("artwork.tt.info")}
                className="w-9 h-9 rounded-full border border-border/40 text-muted-foreground/80 hover:border-foreground/30 hover:text-foreground transition-all duration-300 flex items-center justify-center"
              >
                <Info size={16} aria-hidden="true" />
              </button>
              <button
                onClick={async () => {
                  try {
                    await generateArtworkPdf({
                      title: artwork.title,
                      year: artwork.year,
                      dimensions: displayDimensions,
                      technique: displayTechnique,
                      price: displayPrice,
                      discipline: discLabel,
                      imageUrl: currentImageUrl || undefined,
                    });
                  } catch { /* ignore */ }
                }}
                aria-label={t("artwork.tt.pdf")}
                className="w-9 h-9 rounded-full border border-border/40 text-muted-foreground/80 hover:border-foreground/30 hover:text-foreground transition-all duration-300 flex items-center justify-center"
              >
                <Download size={16} aria-hidden="true" />
              </button>
              <ShareMenu url={`/${discipline}/${artworkId}`} title={artwork.title} />
            </div>
          </div>
        </motion.div>
      </div>
    </main>
  );
};

export default ArtworkDetail;