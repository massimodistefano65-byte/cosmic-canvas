import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, ChevronDown, ChevronRight, Download, Send } from "lucide-react";
import { jsPDF } from "jspdf";
import { useI18n } from "@/lib/i18n";
import { useSpamGuard } from "@/hooks/useSpamGuard";
import PaymentIcons from "@/components/PaymentIcons";
import { formatPaperUnits } from "@/lib/paperUnits";
import {
  MASTER_ID,
  TEXTS,
  fmtCm,
  fmtNum,
  fmtSize,
  formatsForShapes,
  getSupports,
  glazingOf,
  isFramed,
  norm,
  num,
  parseColors,
  parseMat,
  parseShapes,
  priceFor,
  type Row,
} from "@/lib/purchaseConfig";

const FORMSPREE_URL = "https://formspree.io/f/xpqyapgb";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  artworkTitle: string;
  discipline: string;
  shape?: string;
  price?: string;
  slug?: string;
  isConfigurable?: boolean;
  preview?: string;
  squareImage?: string;
}

type Step = "home" | "format" | "form" | "summary";
interface Line {
  label: string;
  value: string;
}
interface Choice {
  title: string;
  lines: Line[];
  price: number | null;
  priceText: string;
  physical: boolean;
}

export default function PurchaseOptionsDialog({
  isOpen,
  onClose,
  artworkTitle,
  discipline,
  shape,
  price,
  isConfigurable,
  preview,
  squareImage,
}: Props) {
  const { lang } = useI18n();
  const en = lang === "en";
  const t = (it: string, e: string) => (en ? e : it);
  const isPainting = discipline === "painting";
  const configurable = !!isConfigurable && !isPainting;

  const shapes = useMemo(() => parseShapes(shape), [shape]);
  const [shapeSel, setShapeSel] = useState<string>("");
  const activeShapes = shapeSel ? [shapeSel] : shapes;
  const rows = useMemo(() => formatsForShapes(activeShapes), [activeShapes]);
  const allRows = useMemo(() => formatsForShapes(shapes), [shapes]);

  const supports = useMemo(
    () =>
      getSupports().filter((s) => {
        const id = s["ID SUPPORTO"];
        if (norm(id) === MASTER_ID) return discipline === "digital-art" && num(s["PREZZO"]) > 0;
        return allRows.some((r) => priceFor(r, id));
      }),
    [allRows, discipline]
  );

  const minFor = (id: string) => {
    if (norm(id) === MASTER_ID)
      return num(getSupports().find((s) => norm(s["ID SUPPORTO"]) === MASTER_ID)?.["PREZZO"]);
    const v = allRows.map((r) => priceFor(r, id)).filter(Boolean);
    return v.length ? Math.min(...v) : 0;
  };

  const [step, setStep] = useState<Step>("home");
  const [history, setHistory] = useState<Step[]>([]);
  const [supportId, setSupportId] = useState("");
  const [formatId, setFormatId] = useState("");
  const [colorIdx, setColorIdx] = useState(0);
  const [choice, setChoice] = useState<Choice | null>(null);

  const [f, setF] = useState({
    name: "",
    email: "",
    phone: "",
    country: "",
    city: "",
    zip: "",
    address: "",
    notes: "",
  });

  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [infoOpen, setInfoOpen] = useState(false);
  const guard = useSpamGuard();

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setStep("home");
    setHistory([]);
    setShapeSel("");
    setSent(false);
    setError("");
    setInfoOpen(false);
    guard.reset();
  }, [isOpen]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [step]);

  const go = (s: Step) => {
    setHistory((h) => [...h, step]);
    setStep(s);
  };
  const back = () =>
    setHistory((h) => {
      setStep(h[h.length - 1] ?? "home");
      return h.slice(0, -1);
    });

  const support = getSupports().find((s) => s["ID SUPPORTO"] === supportId);
  const isMaster = norm(supportId) === MASTER_ID;

  // ORDINAMENTO AUTOMATICO DAL PIÙ PICCOLO AL PIÙ GRANDE
  const sizeRows = useMemo(() => {
    return rows
      .filter((r) => priceFor(r, supportId))
      .sort((a, b) => {
        const areaA = num(a["LARGHEZZA"]) * num(a["ALTEZZA"]);
        const areaB = num(b["LARGHEZZA"]) * num(b["ALTEZZA"]);
        return areaA - areaB;
      });
  }, [rows, supportId]);

  const format: Row | undefined = sizeRows.find((r) => r["ID FORMATO"] === formatId) || sizeRows[0];
  const colors = format && isFramed(supportId) ? parseColors(format["COLORI CORNICE"]) : [];
  const color = colors[Math.min(colorIdx, Math.max(colors.length - 1, 0))];
  const basePrice = isMaster ? minFor(supportId) : format ? priceFor(format, supportId) : 0;
  const total = basePrice + (color?.extra || 0);
  const supName = (s?: Row) => (s ? formatPaperUnits(t(s["NOME IT"], s["NOME EN"] || s["NOME IT"])) : "");
  const eur = (n: number) => `€ ${fmtNum(n)}`;
  const shapeLabel = (s: string) =>
    s === "QUADRATO"
      ? t("Quadrata", "Square")
      : s === "RETTANGOLARE"
      ? t("Rettangolare", "Rectangular")
      : s === "PANORAMICO"
      ? t("Panoramica", "Panoramic")
      : s === "TONDO"
      ? t("Tonda", "Round")
      : s;
  const showSquare = (shapeSel || shapes[0]) === "QUADRATO" && !!squareImage;
  const thumb = showSquare ? squareImage : preview;

  const sampleFolder = (format?.["FOTO CAMPIONE"] || "").trim();
  const [availablePhotos, setAvailablePhotos] = useState<{ url: string; label: string }[]>([]);
  const [selectedPhotoIdx, setSelectedPhotoIdx] = useState(0);

  useEffect(() => {
    setSelectedPhotoIdx(0);
    if (step !== "format" || !isFramed(supportId) || !sampleFolder) {
      setAvailablePhotos([]);
      return;
    }

    const baseFolder = `/images/cornici/${encodeURIComponent(sampleFolder)}`;
    const colorSlug = color?.name ? color.name.toLowerCase().trim().replace(/\s+/g, "-") : "";

    const candidates: { url: string; label: string }[] = [];
    if (colorSlug) {
      for (let i = 1; i <= 4; i++) {
        candidates.push({ url: `${baseFolder}/${colorSlug}-${i}.webp`, label: `${color.name} (${i})` });
      }
    }
    candidates.push({ url: `${baseFolder}/retro.webp`, label: en ? "Frame back" : "Retro cornice" });
    candidates.push({ url: `${baseFolder}/spigolo.webp`, label: en ? "Corner" : "Spigolo" });
    candidates.push({ url: `${baseFolder}/profilo.webp`, label: en ? "Profile" : "Profilo" });
    candidates.push({ url: `${baseFolder}/dettaglio-1.webp`, label: en ? "Detail" : "Dettaglio" });

    let isMounted = true;
    const found: { url: string; label: string }[] = [];
    let remaining = candidates.length;

    candidates.forEach((cand) => {
      const img = new Image();
      img.onload = () => {
        if (!isMounted) return;
        found.push(cand);
        remaining--;
        if (remaining === 0) {
          const sorted = candidates.filter((c) => found.some((f) => f.url === c.url));
          setAvailablePhotos(sorted);
        }
      };
      img.onerror = () => {
        if (!isMounted) return;
        remaining--;
        if (remaining === 0) {
          const sorted = candidates.filter((c) => found.some((f) => f.url === c.url));
          setAvailablePhotos(sorted);
        }
      };
      img.src = cand.url;
    });

    return () => {
      isMounted = false;
    };
  }, [step, sampleFolder, supportId, color?.name, en]);

  const currentPhoto = availablePhotos[selectedPhotoIdx] || availablePhotos[0];

  const detailLines = (r: Row, sid: string): Line[] => {
    const L: Line[] = [];
    const framed = isFramed(sid);
    if (r["ID FORMATO"]) {
      L.push({ label: t("Codice modello", "Model code"), value: r["ID FORMATO"] });
    }
    L.push({
      label: framed ? t("Misura esterna del quadro", "Outer frame size") : t("Misura del foglio", "Sheet size"),
      value: `${fmtNum(num(r["LARGHEZZA"]))} × ${fmtNum(num(r["ALTEZZA"]))} cm`,
    });
    if (framed) {
      if (r["OPERA VISIBILE"])
        L.push({ label: t("Opera visibile (luce)", "Visible artwork (sight size)"), value: fmtSize(r["OPERA VISIBILE"]) });
      if (fmtCm(r["PROFONDITA CORNICE"]))
        L.push({ label: t("Profondità", "Depth"), value: fmtCm(r["PROFONDITA CORNICE"]) });
      if (fmtCm(r["PROFILO FRONTALE"]))
        L.push({ label: t("Profilo frontale", "Front profile"), value: fmtCm(r["PROFILO FRONTALE"]) });
      const g = glazingOf(r);
      if (g)
        L.push({
          label: t("Protezione", "Glazing"),
          value: g === "vetro" ? t("Vetro", "Glass") : t("Plexiglass di protezione", "Protective plexiglass"),
        });
      const m = parseMat(r["PASSEPARTOUT"]);
      if (m)
        L.push({
          label: "Passepartout",
          value: m.has ? `${t("Sì", "Yes")}${m.color ? ` · ${m.color}` : ""}` : t("No, a giorno", "No, float mounted"),
        });
    }
    return L;
  };

  const frameDescription = useMemo(() => {
    if (!format) return "";
    const itDesc = String(format["DESCRIZIONE CORNICE E STAMPA"] || "").trim();
    const enDesc = String(format["DESCRIZIONE CORNICE E STAMPA EN"] || format["DESCRIZIONE CORNICE E STAMPA INGLESE"] || "").trim();
    return formatPaperUnits(en && enDesc ? enDesc : itDesc);
  }, [format, en]);

  const openSupport = (id: string) => {
    setSupportId(id);
    setColorIdx(0);
    setSelectedPhotoIdx(0);
    if (norm(id) !== MASTER_ID) {
      const sorted = rows
        .filter((r) => priceFor(r, id))
        .sort((a, b) => num(a["LARGHEZZA"]) * num(a["ALTEZZA"]) - num(b["LARGHEZZA"]) * num(b["ALTEZZA"]));
      const match =
        sorted[0]?.["ID FORMATO"] ||
        allRows.find((r) => priceFor(r, id))?.["ID FORMATO"] ||
        "";
      setFormatId(match);
    }
    go("format");
  };

  const confirmFormat = () => {
    const lines: Line[] = isMaster ? [] : format ? detailLines(format, supportId) : [];
    if (color)
      lines.push({
        label: t("Colore cornice", "Frame colour"),
        value: `${color.name}${color.extra ? ` (+${eur(color.extra)})` : ""}`,
      });
    if (shapes.length > 1)
      lines.unshift({
        label: t("Forma", "Shape"),
        value: shapeLabel(shapeSel || shapes[0]),
      });
    setChoice({
      title: supName(support),
      lines,
      price: total,
      priceText: eur(total),
      physical: !isMaster,
    });
    go("form");
  };

  // VALIDAZIONE CONTATTI + FILTRO EURISTICO SUI CONTENUTI
  const toSummary = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) {
      setError(t("Inserire un indirizzo email valido.", "Please enter a valid email address."));
      return;
    }

    // 1. Controllo link multipli nelle note (antispam per elenchi siti malevoli)
    const urlMatches = f.notes.match(/(https?:\/\/|www\.)/gi) || [];
    if (urlMatches.length > 1) {
      setError(
        t(
          "Per motivi di sicurezza non è consentito inserire più di un link nelle note.",
          "For security reasons, multiple links are not allowed in the notes."
        )
      );
      return;
    }

    // 2. Controllo parole chiave spam commerciale/SEO/crypto
    const spamRegex = /\b(crypto|bitcoin|casino|viagra|backlink|seo\s+services?|guest\s+posts?)\b/i;
    if (spamRegex.test(f.notes)) {
      setError(
        t(
          "Il testo delle note contiene termini promozionali non consentiti.",
          "The notes text contains disallowed promotional terms."
        )
      );
      return;
    }

    setError("");
    go("summary");
  };

  const contactLines = (): Line[] =>
    [
      { label: "Email", value: f.email },
      { label: t("Nome e Cognome", "Name"), value: f.name },
      { label: t("Telefono", "Phone"), value: f.phone },
      { label: t("Nazione", "Country"), value: f.country },
      { label: t("Città", "City"), value: f.city },
      { label: t("CAP", "Postal code"), value: f.zip },
      { label: t("Indirizzo", "Address"), value: f.address },
      { label: t("Note", "Notes"), value: f.notes },
    ].filter((l) => l.value.trim());

  const downloadPdf = () => {
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    let y = 22;
    doc.setFont("times", "normal");
    doc.setFontSize(20);
    doc.text("Massimo Di Stefano", 20, y);
    y += 8;
    doc.setFontSize(10);
    doc.text(
      t("Riepilogo richiesta di preventivo", "Quote request summary") +
        " · " +
        new Date().toLocaleDateString(en ? "en-GB" : "it-IT"),
      20,
      y
    );
    y += 12;
    doc.setFontSize(15);
    doc.text(artworkTitle, 20, y);
    y += 8;
    doc.setFontSize(11);
    doc.text(choice?.title || "", 20, y);
    y += 8;
    doc.setFontSize(10);
    [
      ...(choice?.lines || []),
      {
        label: t("Prezzo indicato (spedizione esclusa)", "Listed price (shipping excluded)"),
        value: choice?.priceText || "",
      },
      ...contactLines(),
    ].forEach((l) => {
      doc.splitTextToSize(`${l.label}: ${l.value}`, 170).forEach((s: string) => {
        doc.text(s, 20, y);
        y += 5.5;
      });
    });
    y += 6;
    doc.setFontSize(9);
    [TEXTS.intro, ...TEXTS.infoBox[en ? "en" : "it"].map((x) => ({ it: x, en: x }))].forEach((p) => {
      doc.splitTextToSize(en ? p.en : p.it, 170).forEach((s: string) => {
        doc.text(s, 20, y);
        y += 4.6;
      });
      y += 2;
    });
    doc.text(
      t(
        "Condizioni di vendita e recesso: massimodistefano.com/condizioni-vendita",
        "Terms of Sale & Returns: massimodistefano.com/condizioni-vendita"
      ),
      20,
      y + 2
    );
    doc.text("arte@massimodistefano.com", 20, y + 7);
    doc.save(`richiesta-${artworkTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.pdf`);
  };

  const send = async () => {
    if (guard.isBot()) {
      setSent(true);
      return;
    }
    setSending(true);
    setError("");
    try {
      const res = await fetch(FORMSPREE_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          _subject: `Richiesta preventivo: ${artworkTitle}`,
          _replyto: f.email,
          opera: artworkTitle,
          disciplina: discipline,
          scelta: choice?.title,
          dettagli: choice?.lines.map((l) => `${l.label}: ${l.value}`).join(" | "),
          prezzo_indicato: choice?.priceText,
          email: f.email,
          nome: f.name,
          telefono: f.phone,
          nazione: f.country,
          citta: f.city,
          cap: f.zip,
          indirizzo: f.address,
          note: f.notes,
          lingua: lang,
        }),
      });
      if (!res.ok) throw new Error();
      setSent(true);
    } catch {
      setError(
        t(
          "Invio non riuscito. Riprovare oppure scrivere a arte@massimodistefano.com.",
          "Sending failed. Please try again or write to arte@massimodistefano.com."
        )
      );
    } finally {
      setSending(false);
    }
  };

  // TITOLI DI SEZIONE IN NERO ANTRACITE FORTE #18181B
  const sectionLabel = "text-[12px] font-extrabold uppercase tracking-[0.06em] text-[#18181B] mb-2.5 block";
  const input = "bg-white border-[#D4CEBF] text-[#18181B] font-medium rounded-[6px] focus:border-[#18181B] focus:ring-1 focus:ring-[#18181B]";
  const primaryBtn =
    "w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-[8px] border-2 border-[#D4BE96] bg-[#18181B] text-[#FDFCF0] hover:bg-black text-[12px] font-bold tracking-[0.06em] uppercase disabled:opacity-50 transition-colors shadow-md cursor-pointer";
  const secondaryBtn =
    "w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-[8px] border-2 border-[#18181B] text-[#18181B] hover:bg-[#18181B]/5 text-[12px] font-bold tracking-[0.06em] uppercase transition-colors cursor-pointer";

  const Block = ({ title, desc, from, onClick }: { title: string; desc?: string; from?: string; onClick: () => void }) => (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex items-center justify-between gap-4 p-4 rounded-[10px] border border-[#D4CEBF] hover:border-[#18181B] bg-white/75 hover:bg-white text-left transition-all duration-200 shadow-sm cursor-pointer group"
    >
      <div className="flex-1 pr-2">
        <p className="text-[16px] sm:text-[17px] text-[#18181B] font-bold tracking-tight leading-snug">
          {title}
        </p>
        {desc && (
          <p className="text-[13.5px] text-[#27272A] leading-relaxed mt-1 font-medium">
            {desc}
          </p>
        )}
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        {from && (
          <span className="text-[14.5px] font-bold text-[#18181B] whitespace-nowrap">
            {from}
          </span>
        )}
        <ChevronRight size={18} className="text-[#18181B] flex-shrink-0 group-hover:translate-x-1 transition-transform" />
      </div>
    </button>
  );

  const crumbs = [t("Supporto", "Support"), t("Formato", "Size"), t("Dati", "Details"), t("Riepilogo", "Summary")];
  const stepIdx = { home: 0, format: 1, form: 2, summary: 3 }[step];
  const Crumbs = () => (
    <div className="flex items-center justify-between gap-2 pb-1">
      <button
        type="button"
        onClick={back}
        className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.06em] font-bold uppercase text-[#18181B] hover:opacity-70 cursor-pointer transition-opacity"
      >
        <ArrowLeft size={14} /> {t("Indietro", "Back")}
      </button>
      <span className="text-[11px] tracking-[0.06em] uppercase text-[#18181B]/80 font-bold">
        {crumbs.slice(0, stepIdx + 1).join(" › ")}
      </span>
    </div>
  );

  // TABELLA SPECIFICHE TECNICHE
  const Lines = ({ lines }: { lines: Line[] }) => (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-[13.5px]">
      {lines.map((l) => (
        <div key={l.label} className="contents">
          <dt className="text-[#27272A] font-medium">{l.label}</dt>
          <dd className="text-[#18181B] font-bold">{formatPaperUnits(l.value)}</dd>
        </div>
      ))}
    </dl>
  );

  const InfoBox = () => (
    <div className="rounded-[10px] border border-[#D4CEBF] bg-white/75">
      <button
        type="button"
        onClick={() => setInfoOpen((o) => !o)}
        className="w-full flex items-center justify-between px-4 py-3.5 text-[12px] tracking-[0.06em] font-extrabold uppercase text-[#18181B] cursor-pointer hover:bg-white/50 transition-colors rounded-[10px]"
      >
        <span>{t("Tempi, spedizione e pagamento", "Timing, shipping and payment")}</span>
        <ChevronDown size={16} className={`transition-transform duration-200 text-[#18181B] ${infoOpen ? "rotate-180" : ""}`} />
      </button>
      {infoOpen && (
        <div className="px-4 pb-4 space-y-2.5 text-[13.5px] leading-relaxed text-[#18181B] font-medium border-t border-[#D4CEBF] pt-3">
          {TEXTS.infoBox[en ? "en" : "it"].map((p) => (
            <p key={p}>{p}</p>
          ))}
          <PaymentIcons className="pt-1.5" />
          <Link
            to="/condizioni-vendita"
            onClick={onClose}
            className="inline-block pt-1 text-[12px] underline underline-offset-2 font-bold text-[#18181B] hover:opacity-80"
          >
            {t("Condizioni di vendita e recesso", "Terms of Sale & Returns")}
          </Link>
        </div>
      )}
    </div>
  );

  const paintingDesc = t(
    "Venduta esattamente come appare nella prima foto della galleria: se è visibile una cornice di presentazione, è inclusa nel prezzo; se l'opera è presentata senza cornice (ad es. su tavola), viene venduta così.",
    "Sold exactly as shown in the first gallery photo: if a presentation frame is shown, it is included in the price; if shown without frame, it is sold as shown."
  );
  const fixedPrice = price && num(price) > 0 ? num(price) : null;

  return (
    <Dialog open={isOpen} onOpenChange={(o) => !o && onClose()}>
      {/* INIEZIONE GLOBALE DIRETTA FONT GOOGLE DM SANS CON NUMERI LINING TABULARI */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,100..1000;1,9..40,100..1000&display=swap');
        .dm-sans-dialog, .dm-sans-dialog * {
          font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
          font-variant-numeric: lining-nums tabular-nums !important;
        }
      `}</style>

      <DialogContent
        ref={scrollRef}
        className="dm-sans-dialog max-w-2xl md:max-w-4xl max-h-[90vh] overflow-y-auto border-[#D4CEBF] text-[#18181B] p-5 sm:p-7 shadow-2xl transition-all"
        style={{ background: "#FDFCF0" }}
      >
        <DialogHeader className="pr-6">
          <div className="flex items-center gap-3">
            {thumb && (
              <img
                src={thumb}
                alt={artworkTitle}
                className="w-14 h-14 object-cover rounded-[8px] border border-[#D4CEBF] flex-shrink-0"
              />
            )}
            <DialogTitle className="text-[20px] font-bold text-[#18181B] text-left leading-tight">
              {artworkTitle}
            </DialogTitle>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          {sent ? (
            <div className="py-8 space-y-4 text-center">
              <p className="text-[17px] text-[#18181B] font-bold leading-relaxed">{en ? TEXTS.sent.en : TEXTS.sent.it}</p>
              <button type="button" onClick={downloadPdf} className={secondaryBtn}>
                <Download size={15} /> {t("Scarica il riepilogo PDF", "Download PDF summary")}
              </button>
            </div>
          ) : step === "home" ? (
            <div className="space-y-4">
              <p className="text-[13.5px] leading-relaxed text-[#18181B] font-medium">{en ? TEXTS.intro.en : TEXTS.intro.it}</p>

              {/* 1. SCELTA DEL SUPPORTO */}
              <div className="space-y-2.5">
                <span className={sectionLabel}>{isPainting ? t("Opzioni disponibili", "Available options") : t("Scelta del supporto", "Choose the support")}</span>
                <div className="space-y-2.5">
                  {isPainting && (
                    <Block
                      title={t("Opera originale, così come appare", "Original artwork, as shown")}
                      desc={paintingDesc}
                      from={fixedPrice ? eur(fixedPrice) : undefined}
                      onClick={() => {
                        setChoice({
                          title: t("Opera originale, come nella prima foto", "Original artwork, as in the first photo"),
                          lines: [],
                          price: fixedPrice || null,
                          priceText: fixedPrice ? eur(fixedPrice) : t("Su preventivo", "On quote"),
                          physical: true,
                        });
                        go("form");
                      }}
                    />
                  )}
                  {isPainting && (
                    <Block
                      title={t("Cornice diversa", "Different frame")}
                      desc={t(
                        "Una cornice diversa da quella mostrata può essere richiesta separatamente: descriverla nelle note per ricevere un preventivo dedicato.",
                        "A frame other than the one shown can be requested separately: describe it in the notes to receive a dedicated quote."
                      )}
                      onClick={() => {
                        setChoice({
                          title: t("Opera originale + richiesta cornice diversa", "Original artwork + different frame request"),
                          lines: [],
                          price: null,
                          priceText: t("Su preventivo", "On quote"),
                          physical: true,
                        });
                        go("form");
                      }}
                    />
                  )}
                  {configurable &&
                    supports.map((s) => {
                      const min = minFor(s["ID SUPPORTO"]);
                      const desc = t(s["DESCRIZIONE IT"] || "", s["DESCRIZIONE EN"] || s["DESCRIZIONE IT"] || "");
                      return (
                        <Block
                          key={s["ID SUPPORTO"]}
                          title={supName(s)}
                          desc={desc ? desc.split(". ")[0].replace(/\.$/, "") + "." : undefined}
                          from={min ? `${norm(s["ID SUPPORTO"]) === MASTER_ID ? "" : t("da ", "from ")}${eur(min)}` : undefined}
                          onClick={() => openSupport(s["ID SUPPORTO"])}
                        />
                      );
                    })}
                  {!isPainting && !configurable && (
                    <Block
                      title={t("Richiesta informazioni", "Information request")}
                      desc={t("Richiesta di disponibilità e prezzo per quest'opera.", "Request availability and price for this work.")}
                      onClick={() => {
                        setChoice({
                          title: t("Richiesta informazioni", "Information request"),
                          lines: [],
                          price: null,
                          priceText: t("Su richiesta", "On request"),
                          physical: true,
                        });
                        go("form");
                      }}
                    />
                  )}
                </div>
              </div>

              {/* 2. TEMPI, SPEDIZIONE E PAGAMENTO */}
              <div className="pt-1.5">
                <InfoBox />
              </div>
            </div>
          ) : step === "format" ? (
            <div className="space-y-4">
              <Crumbs />
              <p className="text-[22px] font-bold tracking-[-0.02em] text-[#18181B]">
                {supName(support)}
              </p>

              {shapes.length > 1 && (
                <div>
                  <span className={sectionLabel}>{t("Forma", "Shape")}</span>
                  <div className="flex flex-wrap gap-2">
                    {shapes.map((s) => {
                      const active = (shapeSel || shapes[0]) === s;
                      return (
                        <button
                          key={s}
                          type="button"
                          onClick={() => {
                            setShapeSel(s);
                            setFormatId("");
                          }}
                          className={`px-3.5 py-2 rounded-[8px] text-[13px] font-bold transition-all cursor-pointer ${
                            active
                              ? "bg-white border-2 border-[#18181B] text-[#18181B] shadow-sm"
                              : "bg-white/70 border border-[#D4CEBF] text-[#18181B] hover:border-[#18181B]"
                          }`}
                        >
                          {shapeLabel(s)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {isMaster ? (
                <div className="rounded-[10px] border border-[#D4CEBF] p-4 bg-white/75 space-y-2">
                  <p className="text-[18px] font-bold text-[#18181B]">
                    {supName(support)}
                  </p>
                  <p className="text-[13.5px] text-[#18181B] font-medium leading-relaxed">
                    {t(support?.["DESCRIZIONE IT"], support?.["DESCRIZIONE EN"])}
                  </p>
                  <p className="text-[22px] font-bold text-[#18181B] pt-1">{eur(total)}</p>
                </div>
              ) : (
                /* LAYOUT A 2 COLONNE SECONDO SPECIFICHE */
                <div className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                    
                    {/* COLONNA SINISTRA: SCHEDE DEI FORMATI */}
                    <div className="space-y-4 md:col-span-7">
                      <div>
                        <span className={sectionLabel}>{t("Formati disponibili", "Available sizes")}</span>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                          {sizeRows.map((r) => {
                            const fid = r["ID FORMATO"];
                            const p = priceFor(r, supportId);
                            const active = (format?.["ID FORMATO"] || sizeRows[0]?.["ID FORMATO"]) === fid;
                            const w = fmtNum(num(r["LARGHEZZA"]));
                            const h = fmtNum(num(r["ALTEZZA"]));
                            return (
                              <button
                                key={fid}
                                type="button"
                                onClick={() => {
                                  setFormatId(fid);
                                  setColorIdx(0);
                                  setSelectedPhotoIdx(0);
                                }}
                                className={`rounded-[10px] p-3 text-left transition-all cursor-pointer flex flex-col justify-between ${
                                  active
                                    ? "bg-[#FFFFFF] border-2 border-[#18181B] shadow-sm"
                                    : "bg-white/75 border border-[#D4CEBF] hover:border-[#18181B]"
                                }`}
                              >
                                <div>
                                  {fid && (
                                    <span className="inline-block text-[11px] font-bold text-[#18181B] bg-[#EFECE6] px-[6px] py-[2px] rounded-[4px] mb-2 w-fit border border-[#D4CEBF]/60">
                                      {fid}
                                    </span>
                                  )}
                                  <span className="block text-[15px] font-bold text-[#18181B] leading-snug">
                                    {w && h ? `${w} × ${h} cm` : fid}
                                  </span>
                                </div>
                                <span className="block text-[14px] font-bold text-[#18181B] mt-2">
                                  {eur(p)}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* SELETTORE COLORE CORNICE */}
                      {colors.length > 0 && (
                        <div>
                          <span className={sectionLabel}>{t("Colore cornice", "Frame colour")}</span>
                          <div className="flex flex-wrap gap-2.5">
                            {colors.map((c, i) => {
                              const active = colorIdx === i;
                              return (
                                <button
                                  key={c.name}
                                  type="button"
                                  onClick={() => {
                                    setColorIdx(i);
                                    setSelectedPhotoIdx(0);
                                  }}
                                  className={`flex items-center gap-2 px-3 py-1.5 rounded-[8px] transition-all cursor-pointer ${
                                    active
                                      ? "bg-white border-2 border-[#18181B] shadow-sm"
                                      : "bg-white/75 border border-[#D4CEBF] hover:border-[#18181B]"
                                  }`}
                                >
                                  <span
                                    className="w-3.5 h-3.5 rounded-full border border-black/30 flex-shrink-0"
                                    style={{ background: c.hex }}
                                  />
                                  <span className="text-[13px] font-bold text-[#18181B]">{c.name}</span>
                                  {c.extra ? <span className="text-[12px] font-semibold text-[#18181B]">+{eur(c.extra)}</span> : null}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* COLONNA DESTRA: FOTO CAMPIONE + CARATTERISTICHE TECNICHE NITIDE */}
                    <div className="space-y-4 md:col-span-5">
                      {isFramed(supportId) && (
                        <div className="rounded-[10px] border border-[#D4CEBF] p-3.5 bg-white/75 space-y-2.5">
                          <span className={sectionLabel}>
                            {t("Campione fotografico cornice", "Frame sample photo")}
                          </span>

                          {availablePhotos.length > 0 ? (
                            <div className="space-y-2.5">
                              <div className="rounded-[8px] overflow-hidden border border-[#D4CEBF] bg-white p-2 flex items-center justify-center min-h-[220px] max-h-[300px]">
                                <img
                                  src={currentPhoto?.url}
                                  alt={currentPhoto?.label}
                                  className="max-h-[280px] w-auto max-w-full object-contain mx-auto"
                                />
                              </div>

                              {availablePhotos.length > 1 && (
                                <div className="flex gap-2 overflow-x-auto pb-1 pt-0.5">
                                  {availablePhotos.map((p, idx) => {
                                    const isSel = idx === selectedPhotoIdx;
                                    return (
                                      <button
                                        key={p.url}
                                        type="button"
                                        onClick={() => setSelectedPhotoIdx(idx)}
                                        className={`flex-shrink-0 w-16 h-14 rounded-[6px] overflow-hidden border-2 transition-all p-0.5 bg-white cursor-pointer ${
                                          isSel
                                            ? "border-[#18181B] ring-2 ring-[#18181B]/20 shadow-sm"
                                            : "border-[#D4CEBF] opacity-80 hover:opacity-100 hover:border-[#18181B]"
                                        }`}
                                        title={p.label}
                                      >
                                        <img src={p.url} alt={p.label} className="w-full h-full object-cover rounded-sm" />
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="flex items-center gap-3 p-3 rounded-[8px] border border-dashed border-[#D4CEBF] bg-white text-[12.5px] text-[#18181B]">
                              {thumb && (
                                <img
                                  src={thumb}
                                  alt={artworkTitle}
                                  className="w-12 h-12 object-cover rounded-[6px] border border-[#D4CEBF] flex-shrink-0"
                                />
                              )}
                              <p className="leading-relaxed font-medium">
                                {t(
                                  "Campione reale in allestimento fotografico.",
                                  "Real frame sample in photography setup."
                                )}
                              </p>
                            </div>
                          )}
                        </div>
                      )}

                      {/* TABELLA CARATTERISTICHE TECNICHE IN NERO SCURO NITIDO */}
                      <div className="rounded-[10px] border border-[#D4CEBF] p-3.5 bg-white/75 space-y-2">
                        <span className={sectionLabel}>
                          {t("Caratteristiche tecniche", "Technical specifications")}
                        </span>
                        {format && <Lines lines={detailLines(format, supportId)} />}
                      </div>

                      {/* BOX MATERIALE E FINITURA CORNICE BILINGUE (IT / EN) DALL'EXCEL */}
                      {frameDescription && (
                        <div className="rounded-[10px] border border-[#D4CEBF] p-3.5 bg-white space-y-1.5 shadow-sm">
                          <span className={sectionLabel}>
                            {t("Materiale e lavorazione cornice", "Frame material & craftsmanship")}
                          </span>
                          <p className="text-[13px] text-[#18181B] leading-relaxed font-medium">
                            {frameDescription}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* FASCIA INFERIORE: TOTALE INDICATO E PULSANTE AZIONE */}
                  <div className="border-t border-[#D4CEBF] pt-3.5 space-y-3">
                    <div className="flex items-baseline justify-between">
                      <span className="text-[12px] tracking-[0.06em] font-extrabold uppercase text-[#18181B]">
                        {t("Totale indicato (spedizione esclusa)", "Listed price (shipping excluded)")}
                      </span>
                      <span className="text-[26px] font-bold text-[#18181B]">
                        {eur(total)}
                      </span>
                    </div>

                    <button type="button" onClick={confirmFormat} className={primaryBtn}>
                      {t("Configura e richiedi preventivo", "Configure and request a quote")}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : step === "form" ? (
            /* MODULO DATI DI CONTATTO IN NERO SCURO NITIDO CON FILTRI ANTISPAM */
            <form onSubmit={toSummary} className="space-y-4">
              <input {...guard.trapProps} />

              <Crumbs />
              <div>
                <p className="text-[20px] font-bold text-[#18181B]">
                  {choice?.title}
                </p>
                <p className="text-[16px] font-bold text-[#18181B] mt-0.5">{choice?.priceText}</p>
              </div>

              {/* BOX RASSICURANTE IN NERO SCURO */}
              <div className="rounded-[10px] border border-[#D4CEBF] bg-white/75 p-3.5 space-y-1.5 shadow-sm">
                <p className="text-[13.5px] text-[#18181B] font-bold leading-snug">
                  {t(
                    "L'email è l'unico dato necessario per ricevere il preventivo. Nessun pagamento anticipato.",
                    "Your email is the only required detail to receive the quote. No advance payment."
                  )}
                </p>
                <p className="text-[12.5px] text-[#27272A] leading-relaxed font-medium">
                  {t(
                    "I dati di località (Nazione e CAP) sono del tutto facoltativi: compilarli ti permette di ricevere subito il costo esatto di spedizione nel preventivo.",
                    "Location details (Country and Postal Code) are completely optional: filling them in allows you to receive the exact shipping cost right away."
                  )}
                </p>
              </div>

              {/* RIGA 1: Email (Obbligatoria) e Nome */}
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] tracking-[0.06em] uppercase font-extrabold text-[#18181B] mb-1">
                    Email <span className="text-[#a62b2b] text-[13px] font-black">*</span>{" "}
                    <span className="text-[10px] text-[#a62b2b] font-bold normal-case tracking-normal">
                      ({t("Unico campo obbligatorio", "Required field")})
                    </span>
                  </label>
                  <Input
                    type="email"
                    required
                    value={f.email}
                    onChange={(e) => setF({ ...f, email: e.target.value })}
                    className={input}
                    placeholder="tua@email.com"
                  />
                </div>
                <div>
                  <label className="block text-[11px] tracking-[0.06em] uppercase font-bold text-[#18181B] mb-1">
                    {t("Nome e Cognome", "Full name")}{" "}
                    <span className="text-[10px] text-[#3F3F46] font-medium normal-case tracking-normal">
                      ({t("facoltativo", "optional")})
                    </span>
                  </label>
                  <Input
                    value={f.name}
                    onChange={(e) => setF({ ...f, name: e.target.value })}
                    className={input}
                    placeholder={t("Mario Rossi", "John Doe")}
                  />
                </div>
              </div>

              {/* RIGA 2: Telefono e Nazione */}
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] tracking-[0.06em] uppercase font-bold text-[#18181B] mb-1">
                    {t("Telefono", "Phone")}{" "}
                    <span className="text-[10px] text-[#3F3F46] font-medium normal-case tracking-normal">
                      ({t("facoltativo", "optional")})
                    </span>
                  </label>
                  <Input
                    value={f.phone}
                    onChange={(e) => setF({ ...f, phone: e.target.value })}
                    className={input}
                    placeholder="+39 …"
                  />
                </div>
                <div>
                  <label className="block text-[11px] tracking-[0.06em] uppercase font-bold text-[#18181B] mb-1">
                    {t("Nazione", "Country")}{" "}
                    <span className="text-[10px] text-[#18181B] font-bold normal-case tracking-normal">
                      ({t("consigliata per spedizione", "recommended for shipping")})
                    </span>
                  </label>
                  <Input
                    value={f.country}
                    onChange={(e) => setF({ ...f, country: e.target.value })}
                    className={input}
                    placeholder={t("Italia, Francia, Germania…", "Italy, France, Germany…")}
                  />
                </div>
              </div>

              {/* RIGA 3: Città, CAP e Indirizzo */}
              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] tracking-[0.06em] uppercase font-bold text-[#18181B] mb-1">
                    {t("Città", "City")}{" "}
                    <span className="text-[10px] text-[#3F3F46] font-medium normal-case tracking-normal">
                      ({t("facoltativa", "optional")})
                    </span>
                  </label>
                  <Input
                    value={f.city}
                    onChange={(e) => setF({ ...f, city: e.target.value })}
                    className={input}
                    placeholder={t("Roma", "Paris")}
                  />
                </div>
                <div>
                  <label className="block text-[11px] tracking-[0.06em] uppercase font-bold text-[#18181B] mb-1">
                    {t("CAP", "Postal code")}{" "}
                    <span className="text-[10px] text-[#18181B] font-bold normal-case tracking-normal">
                      ({t("consigliato per spedizione", "recommended for shipping")})
                    </span>
                  </label>
                  <Input
                    value={f.zip}
                    onChange={(e) => setF({ ...f, zip: e.target.value })}
                    className={input}
                    placeholder="00100"
                  />
                </div>
                <div>
                  <label className="block text-[11px] tracking-[0.06em] uppercase font-bold text-[#18181B] mb-1">
                    {t("Indirizzo (Via e n.)", "Street address")}{" "}
                    <span className="text-[10px] text-[#3F3F46] font-medium normal-case tracking-normal">
                      ({t("facoltativo", "optional")})
                    </span>
                  </label>
                  <Input
                    value={f.address}
                    onChange={(e) => setF({ ...f, address: e.target.value })}
                    className={input}
                    placeholder={t("Via Roma 10", "10 High Street")}
                  />
                </div>
              </div>

              {/* RIGA 4: Note */}
              <div>
                <label className="block text-[11px] tracking-[0.06em] uppercase font-bold text-[#18181B] mb-1">
                  {t("Note o richieste particolari", "Notes or special requests")}{" "}
                  <span className="text-[10px] text-[#3F3F46] font-medium normal-case tracking-normal">
                    ({t("facoltative", "optional")})
                  </span>
                </label>
                <Textarea
                  rows={3}
                  value={f.notes}
                  onChange={(e) => setF({ ...f, notes: e.target.value })}
                  className={input}
                  placeholder={t("Es. dedica, esigenze di consegna, richiesta cornice personalizzata…", "E.g. dedication, delivery timing, custom frame…")}
                />
              </div>

              {/* MESSAGGIO ERRORE IN EVIDENZA (SE SCATTA IL FILTRO EMAIL O SPAM NOTE) */}
              {error && (
                <div className="p-3 rounded-[6px] bg-red-50 border border-red-200">
                  <p className="text-[12.5px] font-bold text-[#a62b2b]">{error}</p>
                </div>
              )}

              <p className="text-[12px] text-[#18181B] font-medium">
                {t("Trattamento dati personali secondo la ", "Personal data processed according to ")}{" "}
                <Link to="/privacy-policy" onClick={onClose} className="underline underline-offset-2 font-bold text-[#18181B]">
                  Privacy Policy
                </Link>
                .
              </p>

              <button type="submit" className={primaryBtn}>
                {t("Verifica riepilogo", "Review summary")}
              </button>
            </form>
          ) : (
            /* STEP 4: RIEPILOGO AD ALTO CONTRASTO NERO PURO */
            <div className="space-y-4">
              <Crumbs />
              <p className="text-[22px] font-bold text-[#18181B]">
                {t("Riepilogo preventivo", "Quote summary")}
              </p>
              
              {/* SCHEDA DETTAGLI CONFIGURAZIONE */}
              <div className="rounded-[10px] border border-[#D4CEBF] p-4 bg-white/80 space-y-3 shadow-sm">
                <p className="text-[17px] font-bold text-[#18181B]">{choice?.title}</p>
                {choice?.lines && choice.lines.length > 0 && <Lines lines={choice.lines} />}
                
                <div className="flex items-baseline justify-between border-t border-[#D4CEBF] pt-3">
                  <span className="text-[12px] tracking-[0.08em] font-extrabold uppercase text-[#18181B]">
                    {t("Prezzo indicato", "Listed price")}
                  </span>
                  <span className="text-[26px] font-black text-[#18181B]">
                    {choice?.priceText}
                  </span>
                </div>
                {choice?.physical && (
                  <p className="text-[13px] text-[#18181B] font-semibold">{t("Spedizione esclusa.", "Shipping excluded.")}</p>
                )}
              </div>

              {/* SCHEDA DATI CONTATTO */}
              <div className="rounded-[10px] border border-[#D4CEBF] p-4 bg-white/80 shadow-sm">
                <Lines lines={contactLines()} />
              </div>

              {/* BOX LABORATORI ESTERNI */}
              <div className="rounded-[8px] border border-[#D4CEBF] bg-white/70 p-3.5">
                <p className="text-[13.5px] leading-relaxed text-[#18181B] font-medium">
                  {TEXTS.infoBox[en ? "en" : "it"][0]}
                </p>
                <p className="mt-2 text-[13.5px] leading-relaxed text-[#18181B] font-medium">
                  {TEXTS.infoBox[en ? "en" : "it"][1]}
                </p>
              </div>

              <PaymentIcons />

              <p className="text-[12px] text-[#18181B] font-medium">
                {t("L'invio non costituisce un acquisto. ", "Sending this is not a purchase. ")}
                <Link to="/condizioni-vendita" onClick={onClose} className="underline underline-offset-2 font-bold text-[#18181B]">
                  {t("Condizioni di vendita e recesso", "Terms of Sale & Returns")}
                </Link>
              </p>

              {error && (
                <div className="p-3 rounded-[6px] bg-red-50 border border-red-200">
                  <p className="text-[12.5px] font-bold text-[#a62b2b]">{error}</p>
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-2.5">
                <button type="button" onClick={downloadPdf} className={secondaryBtn}>
                  <Download size={15} /> PDF
                </button>
                <button type="button" disabled={sending} onClick={send} className={primaryBtn}>
                  <Send size={15} aria-hidden="true" /> {sending ? t("Invio…", "Sending…") : t("Invia richiesta", "Send request")}
                </button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}