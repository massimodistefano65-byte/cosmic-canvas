import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { getSlugGradient } from "@/lib/slugGradient";

export interface ArtworkItem {
  id: string;
  title: string;
  thumbnailUrl: string;
}

interface GalleryGridProps {
  items: ArtworkItem[];
  discipline: string;
  gradientFrom: string;
  gradientTo: string;
}

const patternA = [
  { col: 2, row: 2 }, { col: 1, row: 1 }, { col: 1, row: 2 },
  { col: 1, row: 1 }, { col: 1, row: 1 }, { col: 2, row: 1 },
];
const patternB = [
  { col: 1, row: 1 }, { col: 1, row: 2 }, { col: 2, row: 2 },
  { col: 1, row: 1 }, { col: 2, row: 1 }, { col: 1, row: 1 },
];
const patternC = [
  { col: 1, row: 1 }, { col: 2, row: 2 }, { col: 1, row: 1 },
  { col: 1, row: 2 }, { col: 1, row: 1 }, { col: 2, row: 1 },
];
const patternD = [
  { col: 2, row: 1 }, { col: 1, row: 1 }, { col: 1, row: 1 },
  { col: 1, row: 1 }, { col: 1, row: 2 }, { col: 2, row: 2 },
];
const allPatterns = [patternA, patternB, patternC, patternD];

const getSizeForIndex = (idx: number) => {
  let cumulative = 0;
  let patternIdx = 0;
  while (true) {
    const pattern = allPatterns[patternIdx % allPatterns.length];
    if (idx < cumulative + pattern.length) {
      return pattern[idx - cumulative];
    }
    cumulative += pattern.length;
    patternIdx++;
  }
};

const GalleryGrid = ({ items, discipline }: GalleryGridProps) => {
  const navigate = useNavigate();
  const { lang } = useI18n();
  const [touchedId, setTouchedId] = useState<string | null>(null);

  const handleSelect = (id: string) => {
    sessionStorage.setItem(`scroll:${discipline}`, String(window.scrollY));
    navigate(`/${discipline}/${id}`);
  };

  return (
    <div
      className="grid grid-cols-3 md:grid-cols-5 lg:grid-cols-6 auto-rows-[180px] md:auto-rows-[220px] lg:auto-rows-[260px] gap-5 md:gap-16"
      role="list"
      aria-label={lang === "en" ? `${discipline} gallery` : `Galleria ${discipline}`}
    >
      {items.map((item, idx) => {
        const size = getSizeForIndex(idx);
        return (
          <div
            key={item.id}
            role="listitem"
            className="rounded-lg overflow-hidden cursor-pointer group relative shadow-[0_0_16px_2px_rgba(255,255,255,0.25)] hover:shadow-[0_0_24px_4px_rgba(255,255,255,0.45)] transition-shadow duration-700 border border-white/5"
            style={{
              gridColumn: `span ${size.col}`,
              gridRow: `span ${size.row}`,
              background: getSlugGradient(item.id),
            }}
            onClick={() => handleSelect(item.id)}
            onTouchStart={() => setTouchedId(item.id)}
            onTouchEnd={() => setTouchedId(null)}
            onTouchCancel={() => setTouchedId(null)}
            onTouchMove={() => setTouchedId(null)}
          >
            {item.thumbnailUrl ? (
              <img
                src={item.thumbnailUrl}
                alt={`${item.title} ${lang === "en" ? "by" : "di"} Massimo Di Stefano`}
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                loading={idx < 6 ? "eager" : "lazy"}
                decoding="async"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            ) : null}
            <div className={`absolute inset-0 ${touchedId === item.id ? "bg-black/50" : "bg-black/0"} group-hover:bg-black/50 transition-all duration-500 flex items-end`}>
              <p className={`text-white font-medium text-sm p-4 ${touchedId === item.id ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"} group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500 ease-out`}>
                {item.title}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default GalleryGrid;