import { jsPDF } from "jspdf";
import QRCode from "qrcode";

export interface CertificatePdfData {
  title: string;
  year: string;
  technique: string;
  dimensions?: string;
  archiveId: string;
  imageUrl?: string;
  meaning?: string;
  dedication?: string;
  artworkUrl: string;
  lang: "it" | "en";
}

const IVORY: [number, number, number] = [253, 252, 240];
const INK: [number, number, number] = [26, 26, 26];
const MUTED: [number, number, number] = [78, 72, 64];
const GOLD: [number, number, number] = [212, 175, 122];

const L = {
  it: {
    header: "Archivio Storico Massimo Di Stefano",
    title: "Certificato di Autenticità Digitale",
    guarantee:
      "Si certifica che l'opera qui descritta è registrata ufficialmente nell'Archivio Storico Massimo Di Stefano. L'autenticità e la provenienza dell'originale sono garantite dall'artista.",
    year: "Anno",
    technique: "Tecnica",
    dimensions: "Dimensioni",
    meaning: "Significato dell'opera",
    techniqueSection: "Tecnica e materia",
    dedication: "Dedica privata dell'artista",
    archiveCode: "Codice Archivio",
    scan: "Scansiona per verificare l'opera online",
    signature: "Massimo Di Stefano · Artista Visivo",
    issued: "Documento generato il",
    file: "certificato",
  },
  en: {
    header: "Massimo Di Stefano Historical Archive",
    title: "Digital Certificate of Authenticity",
    guarantee:
      "This document certifies that the artwork described herein is officially registered in the Massimo Di Stefano Historical Archive. The authenticity and provenance of the original are guaranteed by the artist.",
    year: "Year",
    technique: "Technique",
    dimensions: "Dimensions",
    meaning: "Meaning of the work",
    techniqueSection: "Technique and matter",
    dedication: "Private dedication from the artist",
    archiveCode: "Archive Code",
    scan: "Scan to verify this artwork online",
    signature: "Massimo Di Stefano · Visual Artist",
    issued: "Document generated on",
    file: "certificate",
  },
};

type FontStyle = "normal" | "bold" | "italic" | "bolditalic";

interface TextRun {
  text: string;
  bold: boolean;
  italic: boolean;
}

interface WrappedSegment {
  text: string;
  style: FontStyle;
  width: number;
}

interface ParsedMeaning {
  cappello: string[];
  meaning: string[];
  technique: string[];
}

interface SignatureAsset {
  src: string | HTMLImageElement;
  width: number;
  height: number;
}

function clean(text: string): string {
  return text
    .replace(/\r\n?/g, "\n")
    .replace(/[\u2018\u2019\u201B]/g, "'")
    .replace(/[\u201C\u201D\u201E]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/\u00A0/g, " ");
}

function normHeading(line: string): string {
  return clean(line)
    .trim()
    .replace(/^#{1,6}\s*/, "")
    .replace(/[*_`~]/g, "")
    .replace(/[:.\s]+$/, "")
    .replace(/\s+/g, " ")
    .toLowerCase();
}

const MEANING_HEADINGS = new Set([
  "significato dell'opera",
  "significato dell opera",
  "significato",
  "meaning of the work",
  "the meaning of the work",
  "meaning of the artwork",
  "meaning",
]);

const TECHNIQUE_HEADINGS = new Set([
  "tecnica e materia",
  "tecnica e materiali",
  "materiali e tecnica",
  "materia e tecnica",
  "tecnica",
  "technique and matter",
  "technique & matter",
  "technique and materials",
  "technique & materials",
  "materials and technique",
  "matter and technique",
  "technique",
]);

function blockToParagraphs(lines: string[]): string[] {
  const joined = lines.join("\n").trim();
  if (!joined) return [];
  return joined
    .split(/\n\s*\n+/)
    .map((block) => {
      const cleanedLines = block
        .split("\n")
        .map((l) => l.trim().replace(/^#{1,6}\s+/, "").replace(/^\s*[-*]\s+/, "\u2022 "))
        .filter((l) => l && !/^---+$/.test(l));
      return cleanedLines.join(" ").replace(/\s{2,}/g, " ").trim();
    })
    .filter(Boolean);
}

function parseMeaningSections(raw: string): ParsedMeaning {
  const lines = clean(raw)
    .replace(/\\([*_`~])/g, "$1")
    .split("\n");

  const preLines: string[] = [];
  const meaningLines: string[] = [];
  const techniqueLines: string[] = [];

  let stage: "pre" | "meaning" | "technique" = "pre";
  let sawMeaningHeading = false;

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (/^---+$/.test(trimmed)) continue;

    const key = normHeading(trimmed);
    if (key && MEANING_HEADINGS.has(key)) {
      sawMeaningHeading = true;
      stage = "meaning";
      continue;
    }
    if (key && TECHNIQUE_HEADINGS.has(key)) {
      stage = "technique";
      continue;
    }

    if (stage === "pre") preLines.push(rawLine);
    else if (stage === "meaning") meaningLines.push(rawLine);
    else techniqueLines.push(rawLine);
  }

  if (!sawMeaningHeading) {
    return {
      cappello: [],
      meaning: blockToParagraphs(preLines),
      technique: blockToParagraphs(techniqueLines),
    };
  }

  return {
    cappello: blockToParagraphs(preLines),
    meaning: blockToParagraphs(meaningLines),
    technique: blockToParagraphs(techniqueLines),
  };
}

function parseInlineMarkdown(
  raw: string,
  baseBold = false,
  baseItalic = false
): TextRun[] {
  const s = clean(raw)
    .replace(/\\([*_`~])/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/!?\[(.*?)\]\((.*?)\)/g, "$1")
    .replace(/`(.+?)`/g, "$1")
    .replace(/(^|[\s"'(\[])_([^_\n]+?)_(?=[\s"'.,;:!?)\]]|$)/g, "$1$2");

  const runs: TextRun[] = [];
  let mdBold = false;
  let italicDepth = 0;
  let buf = "";

  const flush = () => {
    if (!buf) return;
    runs.push({
      text: buf,
      bold: baseBold || mdBold,
      italic: baseItalic || italicDepth > 0,
    });
    buf = "";
  };

  let i = 0;
  while (i < s.length) {
    if (s.startsWith("**", i)) {
      if (mdBold) {
        flush();
        mdBold = false;
      } else if (s.indexOf("**", i + 2) !== -1) {
        flush();
        mdBold = true;
      }
      i += 2;
      continue;
    }

    if (s[i] === "*") {
      const prev = i > 0 ? s[i - 1] : " ";
      const next = i + 1 < s.length ? s[i + 1] : " ";
      const canClose =
        italicDepth > 0 &&
        !/\s/.test(prev) &&
        (i + 1 === s.length || /[\s.,;:!?"')\]]/.test(next));
      const canOpen =
        !/\s/.test(next) &&
        (italicDepth === 0 || /[\s"'([]/.test(prev)) &&
        s.indexOf("*", i + 1) !== -1;

      if (canClose) {
        flush();
        italicDepth--;
      } else if (canOpen) {
        flush();
        italicDepth++;
      }
      i += 1;
      continue;
    }

    buf += s[i];
    i += 1;
  }

  flush();
  return runs;
}

function getFontStyle(bold: boolean, italic: boolean): FontStyle {
  if (bold && italic) return "bolditalic";
  if (bold) return "bold";
  if (italic) return "italic";
  return "normal";
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

async function tryLoad(src: string): Promise<HTMLImageElement | null> {
  try {
    return await loadImage(src);
  } catch {
    return null;
  }
}

function prepareSignatureAsset(img: HTMLImageElement | null): SignatureAsset | null {
  if (!img) return null;
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  if (!w || !h) return null;

  try {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return { src: img, width: w, height: h };

    ctx.drawImage(img, 0, 0);
    const { data } = ctx.getImageData(0, 0, w, h);

    let minX = w;
    let minY = h;
    let maxX = -1;
    let maxY = -1;

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const a = data[idx + 3];
        if (a > 15 && !(r > 246 && g > 246 && b > 246)) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    if (maxX < minX || maxY < minY) {
      return { src: img, width: w, height: h };
    }

    const pad = 2;
    const sx = Math.max(0, minX - pad);
    const sy = Math.max(0, minY - pad);
    const sw = Math.min(w - sx, maxX - minX + 1 + pad * 2);
    const sh = Math.min(h - sy, maxY - minY + 1 + pad * 2);

    const out = document.createElement("canvas");
    out.width = sw;
    out.height = sh;
    const outCtx = out.getContext("2d");
    if (!outCtx) return { src: img, width: w, height: h };

    outCtx.drawImage(canvas, sx, sy, sw, sh, 0, 0, sw, sh);
    return { src: out.toDataURL("image/png"), width: sw, height: sh };
  } catch {
    return { src: img, width: w, height: h };
  }
}

interface LayoutPreset {
  headerSize: number;
  titleSize: number;
  artTitleSize: number;
  factsSize: number;
  guaranteeSize: number;
  cappelloSize: number;
  sectionTitleSize: number;
  bodySize: number;
  bodyLineH: number;
  paraGap: number;
  dedSize: number;
  dedLineH: number;
  dedParaGap: number;
  imgMaxH: number;
  logoH: number;
}

const PRESETS: LayoutPreset[] = [
  {
    headerSize: 8.8,
    titleSize: 23,
    artTitleSize: 20,
    factsSize: 10.8,
    guaranteeSize: 11.6,
    cappelloSize: 11.6,
    sectionTitleSize: 9.6,
    bodySize: 11.8,
    bodyLineH: 5.75,
    paraGap: 4.4,
    dedSize: 11.4,
    dedLineH: 5.5,
    dedParaGap: 3.8,
    imgMaxH: 55,
    logoH: 13.5,
  },
  {
    headerSize: 8.5,
    titleSize: 22.5,
    artTitleSize: 19.5,
    factsSize: 10.5,
    guaranteeSize: 11.3,
    cappelloSize: 11.3,
    sectionTitleSize: 9.3,
    bodySize: 11.3,
    bodyLineH: 5.45,
    paraGap: 4.0,
    dedSize: 11.1,
    dedLineH: 5.3,
    dedParaGap: 3.5,
    imgMaxH: 52,
    logoH: 13,
  },
  {
    headerSize: 8.3,
    titleSize: 21.8,
    artTitleSize: 18.8,
    factsSize: 10.3,
    guaranteeSize: 10.9,
    cappelloSize: 10.9,
    sectionTitleSize: 9.1,
    bodySize: 10.8,
    bodyLineH: 5.15,
    paraGap: 3.5,
    dedSize: 10.6,
    dedLineH: 5.05,
    dedParaGap: 3.2,
    imgMaxH: 48,
    logoH: 12.5,
  },
  {
    headerSize: 8.1,
    titleSize: 21.2,
    artTitleSize: 18,
    factsSize: 10,
    guaranteeSize: 10.5,
    cappelloSize: 10.5,
    sectionTitleSize: 8.9,
    bodySize: 10.3,
    bodyLineH: 4.85,
    paraGap: 3.1,
    dedSize: 10.2,
    dedLineH: 4.8,
    dedParaGap: 2.9,
    imgMaxH: 44,
    logoH: 12,
  },
  {
    headerSize: 7.9,
    titleSize: 20.5,
    artTitleSize: 17.5,
    factsSize: 9.8,
    guaranteeSize: 10.1,
    cappelloSize: 10.1,
    sectionTitleSize: 8.7,
    bodySize: 9.9,
    bodyLineH: 4.6,
    paraGap: 2.7,
    dedSize: 9.9,
    dedLineH: 4.6,
    dedParaGap: 2.6,
    imgMaxH: 41,
    logoH: 11.5,
  },
];

interface Adjustments {
  page1Extra: number;
  lastPageExtra: number;
  targetLastPage: number;
}

export async function generateCertificatePdf(data: CertificatePdfData): Promise<void> {
  const t = L[data.lang] ?? L.it;
  const PW = 210;
  const PH = 297;
  const M = 19;
  const CW = PW - M * 2;
  const PAGE_TOP_NEXT = 22;
  const PAGE_BOTTOM_SAFE = PH - 22; // 275mm: 10mm sopra la cornice interna
  const FOOTER_START_Y = PH - 82; // 215mm: spazio comodo per firma grande centrata

  const [logo, artworkImg, rawSignatureImg, qrDataUrl] = await Promise.all([
    tryLoad("/images/logo-archivio-pdf.png"),
    data.imageUrl ? tryLoad(data.imageUrl) : Promise.resolve(null),
    tryLoad("/images/firma-massimo-pdf.png"),
    QRCode.toDataURL(data.artworkUrl, {
      margin: 0,
      width: 400,
      color: { dark: "#1A1A1AFF", light: "#FDFCF0FF" },
    }).catch(() => null),
  ]);

  const signatureAsset = prepareSignatureAsset(rawSignatureImg);

  const parsedMeaning = data.meaning
    ? parseMeaningSections(data.meaning)
    : { cappello: [], meaning: [], technique: [] };

  const dedicationParas = data.dedication?.trim()
    ? clean(data.dedication.trim())
        .split(/\n\s*\n+/)
        .map((p) => p.trim())
        .filter(Boolean)
    : [];

  const calcImgSize = (maxH: number) => {
    if (!artworkImg) return { w: 0, h: 0 };
    const maxW = CW - 26;
    const aspect = artworkImg.width / artworkImg.height;
    let w = maxW;
    let h = w / aspect;
    if (h > maxH) {
      h = maxH;
      w = h * aspect;
    }
    return { w, h };
  };

  const renderWithPreset = (
    preset: LayoutPreset,
    dryRun: boolean,
    adj: Adjustments = { page1Extra: 0, lastPageExtra: 0, targetLastPage: 1 }
  ) => {
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    let pageCount = 1;
    let y = 17.5;
    let midParagraphSplits = 0;
    const pageContentEndY: number[] = [];

    const markEndY = () => {
      pageContentEndY[pageCount - 1] = y;
    };

    const lastExtra = adj.lastPageExtra;

    let p1GapExtra = 0;
    let p1ImgH = preset.imgMaxH;
    if (adj.page1Extra > 0) {
      const imgBoostTry = artworkImg ? Math.min(adj.page1Extra * 0.36, 9) : 0;
      const baseImg = calcImgSize(preset.imgMaxH);
      const boostImg = calcImgSize(preset.imgMaxH + imgBoostTry);
      const actualImgGain = boostImg.h - baseImg.h;
      p1ImgH = preset.imgMaxH + imgBoostTry;
      const remaining = Math.max(0, adj.page1Extra - actualImgGain);
      p1GapExtra = remaining / 5;
    }

    const paintBackground = () => {
      if (dryRun) return;
      doc.setFillColor(...IVORY);
      doc.rect(0, 0, PW, PH, "F");
      doc.setDrawColor(...GOLD);
      doc.setLineWidth(0.5);
      doc.rect(10, 10, PW - 20, PH - 20);
      doc.setLineWidth(0.15);
      doc.rect(12, 12, PW - 24, PH - 24);
    };

    const addPage = () => {
      doc.addPage();
      pageCount++;
      paintBackground();
      const willBeLast = adj.targetLastPage >= 2 && pageCount === adj.targetLastPage;
      const topBoost = willBeLast && lastExtra > 0 ? Math.min(lastExtra * 0.18, 9) : 0;
      y = PAGE_TOP_NEXT + topBoost;
    };

    const rule = (yPos: number, width = CW) => {
      if (dryRun) return;
      doc.setDrawColor(...GOLD);
      doc.setLineWidth(0.35);
      doc.line((PW - width) / 2, yPos, (PW + width) / 2, yPos);
    };

    const drawCenteredTracked = (text: string, yPos: number, spacingMm: number) => {
      const chars = Array.from(text);
      const widths = chars.map((ch) => doc.getTextWidth(ch));
      const totalW =
        widths.reduce((sum, w) => sum + w, 0) +
        Math.max(0, chars.length - 1) * spacingMm;
      let x = (PW - totalW) / 2;
      if (!dryRun) {
        for (let i = 0; i < chars.length; i++) {
          doc.text(chars[i], x, yPos);
          x += widths[i] + spacingMm;
        }
      }
    };

    const wrapRuns = (
      runs: TextRun[],
      fontSize: number,
      maxWidth: number
    ): WrappedSegment[][] => {
      const lines: WrappedSegment[][] = [];
      let current: WrappedSegment[] = [];
      let currentW = 0;

      const pushLine = () => {
        while (current.length > 0 && /^\s+$/.test(current[current.length - 1].text)) {
          current.pop();
        }
        lines.push(current);
        current = [];
        currentW = 0;
      };

      doc.setFontSize(fontSize);

      for (const run of runs) {
        const style = getFontStyle(run.bold, run.italic);
        doc.setFont("times", style);
        const parts = run.text.split(/(\s+)/);

        for (const part of parts) {
          if (!part) continue;
          const isSpace = /^\s+$/.test(part);
          if (isSpace && current.length === 0) continue;

          const w = doc.getTextWidth(part);
          if (!isSpace && current.length > 0 && currentW + w > maxWidth) {
            pushLine();
            doc.setFont("times", style);
          }

          current.push({ text: part, style, width: w });
          currentW += w;
        }
      }

      if (current.length > 0) pushLine();
      return lines;
    };

    const drawWrappedLines = (
      lines: WrappedSegment[][],
      x: number,
      startY: number,
      lineH: number,
      fontSize: number,
      align: "left" | "center",
      color: [number, number, number]
    ) => {
      if (dryRun) return;
      doc.setFontSize(fontSize);
      doc.setTextColor(...color);
      lines.forEach((segs, idx) => {
        const lineW = segs.reduce((s, seg) => s + seg.width, 0);
        let cx = align === "center" ? x - lineW / 2 : x;
        const cy = startY + idx * lineH;
        for (const seg of segs) {
          doc.setFont("times", seg.style);
          doc.text(seg.text, cx, cy);
          cx += seg.width;
        }
      });
    };

    const drawSectionHeading = (label: string) => {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(preset.sectionTitleSize);
      doc.setTextColor(...INK);
      drawCenteredTracked(clean(label).toUpperCase(), y, 0.9);
      y += 7.5;
    };

    const buildWrappedParagraphs = (
      paragraphs: string[],
      fontSize: number,
      maxWidth: number,
      baseItalic: boolean
    ) =>
      paragraphs.map((p) => {
        const subLines = p.split("\n");
        const out: WrappedSegment[][] = [];
        for (const sub of subLines) {
          out.push(...wrapRuns(parseInlineMarkdown(sub, false, baseItalic), fontSize, maxWidth));
        }
        return out;
      });

    const flowSection = (
      paragraphs: string[],
      headingLabel: string | null,
      fontSize: number,
      lineH: number,
      paraGap: number,
      keepWholeSection: boolean
    ) => {
      if (paragraphs.length === 0) return;

      const wrappedList = buildWrappedParagraphs(paragraphs, fontSize, CW, false);
      const headingH = headingLabel ? 7.5 : 0;
      const totalSectionH =
        headingH +
        wrappedList.reduce(
          (sum, pLines, idx) => sum + pLines.length * lineH + (idx > 0 ? paraGap : 0),
          0
        );

      const singlePageCapacity = PAGE_BOTTOM_SAFE - PAGE_TOP_NEXT;

      if (
        keepWholeSection &&
        totalSectionH <= singlePageCapacity &&
        y + totalSectionH > PAGE_BOTTOM_SAFE
      ) {
        addPage();
      } else if (headingLabel) {
        const firstP = wrappedList[0] || [];
        const minFirstLines = firstP.length < 6 ? firstP.length : 3;
        if (y + headingH + minFirstLines * lineH > PAGE_BOTTOM_SAFE) {
          addPage();
        }
      }

      if (headingLabel) {
        drawSectionHeading(headingLabel);
      }

      const activeParaGap =
        adj.targetLastPage >= 2 && pageCount === adj.targetLastPage && lastExtra > 0
          ? paraGap + Math.min(lastExtra * 0.06, 2.5)
          : paraGap;

      wrappedList.forEach((pLines, pIdx) => {
        const paraH = pLines.length * lineH;
        const availLines = Math.floor((PAGE_BOTTOM_SAFE - y) / lineH);

        if (y + paraH <= PAGE_BOTTOM_SAFE) {
          drawWrappedLines(pLines, M, y, lineH, fontSize, "left", INK);
          y += paraH;
          markEndY();
        } else if (
          pLines.length >= 6 &&
          availLines >= 3 &&
          pLines.length - availLines >= 3
        ) {
          midParagraphSplits++;
          const firstSlice = pLines.slice(0, availLines);
          drawWrappedLines(firstSlice, M, y, lineH, fontSize, "left", INK);
          y += firstSlice.length * lineH;
          markEndY();
          addPage();

          const restSlice = pLines.slice(availLines);
          let rIdx = 0;
          while (rIdx < restSlice.length) {
            const capLines = Math.floor((PAGE_BOTTOM_SAFE - y) / lineH);
            const take = Math.min(capLines, restSlice.length - rIdx);
            const chunk = restSlice.slice(rIdx, rIdx + take);
            drawWrappedLines(chunk, M, y, lineH, fontSize, "left", INK);
            y += chunk.length * lineH;
            markEndY();
            rIdx += take;
            if (rIdx < restSlice.length) addPage();
          }
        } else {
          addPage();
          let rIdx = 0;
          while (rIdx < pLines.length) {
            const capLines = Math.floor((PAGE_BOTTOM_SAFE - y) / lineH);
            const take = Math.min(capLines, pLines.length - rIdx);
            const chunk = pLines.slice(rIdx, rIdx + take);
            drawWrappedLines(chunk, M, y, lineH, fontSize, "left", INK);
            y += chunk.length * lineH;
            markEndY();
            rIdx += take;
            if (rIdx < pLines.length) addPage();
          }
        }

        if (pIdx < wrappedList.length - 1) {
          y += activeParaGap;
        }
      });
    };

    paintBackground();

    // ---- Logo -------------------------------------------------------------
    if (logo) {
      const h = preset.logoH;
      const w = (logo.width / logo.height) * h;
      if (!dryRun) doc.addImage(logo, "PNG", (PW - w) / 2, y, w, h);
      y += h + 5;
    } else {
      y += 2;
    }

    // ---- Header & Title ---------------------------------------------------
    doc.setFont("helvetica", "normal");
    doc.setFontSize(preset.headerSize);
    doc.setTextColor(...MUTED);
    drawCenteredTracked(clean(t.header).toUpperCase(), y, 0.55);
    y += 8;

    doc.setFont("times", "normal");
    doc.setFontSize(preset.titleSize);
    doc.setTextColor(...INK);
    if (!dryRun) doc.text(clean(t.title), PW / 2, y, { align: "center" });
    y += 4;
    rule(y, 62);
    y += 6.5;

    // ---- Artwork Image ----------------------------------------------------
    if (artworkImg) {
      const { w, h } = calcImgSize(p1ImgH);
      const x = (PW - w) / 2;
      if (!dryRun) {
        doc.setDrawColor(...GOLD);
        doc.setLineWidth(0.3);
        doc.rect(x - 1.4, y - 1.4, w + 2.8, h + 2.8);
        doc.addImage(artworkImg, "JPEG", x, y, w, h);
      }
      y += h + 8 + p1GapExtra;
    }

    // ---- Artwork Title & Metadata ----------------------------------------
    doc.setFont("times", "italic");
    doc.setFontSize(preset.artTitleSize);
    doc.setTextColor(...INK);
    if (!dryRun) doc.text(`\u00AB ${clean(data.title)} \u00BB`, PW / 2, y, { align: "center" });
    y += 7;

    const facts = [
      `${t.year}: ${clean(data.year)}`,
      `${t.technique}: ${clean(data.technique)}`,
      data.dimensions ? `${t.dimensions}: ${clean(data.dimensions)}` : "",
    ].filter(Boolean);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(preset.factsSize);
    doc.setTextColor(...INK);
    if (!dryRun) doc.text(facts.join("   \u00B7   "), PW / 2, y, { align: "center" });
    y += 6.5 + p1GapExtra;

    rule(y);
    y += 7 + p1GapExtra;

    // ---- Guarantee --------------------------------------------------------
    doc.setFont("times", "normal");
    doc.setFontSize(preset.guaranteeSize);
    doc.setTextColor(...INK);
    const guaranteeLines = doc.splitTextToSize(clean(t.guarantee), CW - 10);
    if (!dryRun) {
      doc.text(guaranteeLines, PW / 2, y, { align: "center", lineHeightFactor: 1.42 });
    }
    y += guaranteeLines.length * (preset.guaranteeSize * 0.48) + 6 + p1GapExtra;
    markEndY();

    // ---- Cappello ---------------------------------------------------------
    if (parsedMeaning.cappello.length > 0) {
      const capWrapped = buildWrappedParagraphs(
        parsedMeaning.cappello,
        preset.cappelloSize,
        CW - 12,
        true
      );
      capWrapped.forEach((lines, idx) => {
        const needed = lines.length * preset.bodyLineH;
        if (y + needed > PAGE_BOTTOM_SAFE) addPage();
        drawWrappedLines(lines, PW / 2, y, preset.bodyLineH, preset.cappelloSize, "center", INK);
        y += needed;
        markEndY();
        y += idx < capWrapped.length - 1 ? 3.5 : 8 + (pageCount === 1 ? p1GapExtra : 0);
      });
    }

    // ---- Meaning Body -----------------------------------------------------
    if (parsedMeaning.meaning.length > 0) {
      flowSection(
        parsedMeaning.meaning,
        t.meaning,
        preset.bodySize,
        preset.bodyLineH,
        preset.paraGap,
        false
      );
      const isNowLast = adj.targetLastPage >= 2 && pageCount === adj.targetLastPage;
      const secGap = isNowLast && lastExtra > 0 ? 8 + Math.min(lastExtra * 0.2, 8) : 8;
      y += secGap;
    }

    // ---- Technique Body ---------------------------------------------------
    if (parsedMeaning.technique.length > 0) {
      flowSection(
        parsedMeaning.technique,
        t.techniqueSection,
        preset.bodySize,
        preset.bodyLineH,
        preset.paraGap,
        true
      );
      const isNowLast = adj.targetLastPage >= 2 && pageCount === adj.targetLastPage;
      const secGap =
        isNowLast && lastExtra > 0
          ? 8 + Math.min(lastExtra * 0.34, 16)
          : adj.targetLastPage === 1 && lastExtra > 0
          ? 8 + Math.min(lastExtra * 0.3, 12)
          : 8;
      y += secGap;
    }

    // ---- Dedication Box ---------------------------------------------------
    if (dedicationParas.length > 0) {
      const boxPadX = 14;
      const boxTextW = CW - boxPadX * 2;
      const dedWrapped = buildWrappedParagraphs(dedicationParas, preset.dedSize, boxTextW, true);

      const willFitSameLast =
        (adj.targetLastPage === 1 && pageCount === 1) ||
        (adj.targetLastPage >= 2 && pageCount === adj.targetLastPage);
      const extraBoxPad = willFitSameLast && lastExtra > 0 ? Math.min(lastExtra * 0.14, 5.5) : 0;

      const titleH = 9;
      const topPad = 9 + extraBoxPad;
      const afterTitleGap = 4.5 + (extraBoxPad > 0 ? 1.5 : 0);
      const bottomPad = 7 + extraBoxPad;

      const textHeight = dedWrapped.reduce((sum, lines, i) => {
        const isLastSig =
          i === dedWrapped.length - 1 && dedWrapped.length > 1 && lines.length === 1;
        const gap = i === 0 ? 0 : isLastSig ? preset.dedParaGap + 1.5 : preset.dedParaGap;
        return sum + gap + lines.length * preset.dedLineH;
      }, 0);

      const boxH = topPad + titleH + afterTitleGap + textHeight + bottomPad;

      if (y + boxH > PAGE_BOTTOM_SAFE) {
        addPage();
      }

      const boxTop = y;
      if (!dryRun) {
        doc.setDrawColor(...GOLD);
        doc.setLineWidth(0.35);
        doc.rect(M, boxTop, CW, boxH);
      }

      let dy = boxTop + topPad;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(preset.sectionTitleSize);
      doc.setTextColor(...INK);
      drawCenteredTracked(clean(t.dedication).toUpperCase(), dy, 0.9);
      dy += titleH + afterTitleGap - 2;

      dedWrapped.forEach((lines, i) => {
        const isLastSig =
          i === dedWrapped.length - 1 && dedWrapped.length > 1 && lines.length === 1;
        if (i > 0) dy += isLastSig ? preset.dedParaGap + 1.5 : preset.dedParaGap;
        const segSize = isLastSig ? preset.dedSize + 0.8 : preset.dedSize;
        drawWrappedLines(lines, M + boxPadX, dy, preset.dedLineH, segSize, "left", INK);
        dy += lines.length * preset.dedLineH;
      });

      y = boxTop + boxH + 7;
      markEndY();
    }

    // ---- Footer (ancorato in fondo all'ultima pagina) ---------------------
    if (y > FOOTER_START_Y - 5) {
      addPage();
    }

    const footerY = FOOTER_START_Y;
    rule(footerY - 5);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(...MUTED);
    if (!dryRun) {
      doc.text(clean(t.archiveCode).toUpperCase(), M, footerY + 3.5, { charSpace: 1.0 });
    }

    doc.setFont("times", "normal");
    doc.setFontSize(17);
    doc.setTextColor(...INK);
    if (!dryRun) {
      doc.text(clean(data.archiveId || ""), M, footerY + 12.5, { charSpace: 0.9 });
    }

    if (qrDataUrl) {
      const qrSize = 23;
      if (!dryRun) {
        doc.addImage(qrDataUrl, "PNG", PW - M - qrSize, footerY - 1, qrSize, qrSize);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(6.5);
        doc.setTextColor(...MUTED);
        doc.text(clean(t.scan), PW - M, footerY + 25.5, { align: "right" });
      }
    }

    if (signatureAsset) {
      const maxSigH = 24;
      const maxSigW = 90;
      let h = maxSigH;
      let w = (signatureAsset.width / signatureAsset.height) * h;
      if (w > maxSigW) {
        w = maxSigW;
        h = w * (signatureAsset.height / signatureAsset.width);
      }
      const sigImgY = PH - 29.5 - h;
      if (!dryRun) {
        doc.addImage(signatureAsset.src, "PNG", (PW - w) / 2, sigImgY, w, h);
      }
    }

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.2);
    doc.setTextColor(...MUTED);
    drawCenteredTracked(clean(t.signature), PH - 26.5, 0.3);

    doc.setFontSize(6.8);
    doc.setTextColor(135, 128, 118);
    const issued = new Date().toLocaleDateString(data.lang === "en" ? "en-GB" : "it-IT");
    if (!dryRun) {
      doc.text(`${clean(t.issued)} ${issued} \u2014 ${data.artworkUrl}`, PW / 2, PH - 20.5, {
        align: "center",
        maxWidth: CW,
      });
    }

    const page1EndY = pageContentEndY[0] ?? y;
    const lastPageEndY = pageContentEndY[pageCount - 1] ?? PAGE_TOP_NEXT;
    const lastPageContentH =
      pageCount === 1
        ? lastPageEndY - 17.5
        : (pageContentEndY[pageCount - 1] ?? PAGE_TOP_NEXT) - PAGE_TOP_NEXT;

    return {
      doc,
      pageCount,
      midParagraphSplits,
      page1EndY,
      lastPageEndY,
      lastPageContentH,
    };
  };

  const probes = PRESETS.map((preset) => ({
    preset,
    res: renderWithPreset(preset, true),
  }));

  const chosen =
    probes.find((p) => p.res.pageCount === 1) ||
    probes.find((p) => p.res.pageCount === 2 && p.res.midParagraphSplits === 0) ||
    probes.find((p) => p.res.pageCount === 2) ||
    probes.find((p) => p.res.lastPageContentH >= 45) ||
    probes[probes.length - 1];

  const { res: probeRes } = chosen;
  const targetLastPage = probeRes.pageCount;

  const spare1 =
    targetLastPage >= 2 ? Math.max(0, PAGE_BOTTOM_SAFE - probeRes.page1EndY) : 0;
  const page1Extra = spare1 > 8 ? Math.min(spare1 * 0.72, 26) : 0;

  const spareLast = Math.max(0, FOOTER_START_Y - 10 - probeRes.lastPageEndY);
  const lastPageExtra = spareLast > 8 ? Math.min(spareLast * 0.75, 42) : 0;

  const { doc } = renderWithPreset(chosen.preset, false, {
    page1Extra,
    lastPageExtra,
    targetLastPage,
  });

  const slug = data.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  doc.save(`${t.file}-${data.archiveId}-${slug}.pdf`);
}