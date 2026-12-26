import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { useI18n } from "@/lib/i18n";

interface StackedSectionProps {
  id: string;
  title: string;
  subtitle: string;
  gradient: string;
  route: string;
  index: number;
  total: number;
  coverImage?: string;
}

const StackedSection = ({
  id,
  title,
  subtitle,
  gradient,
  route,
  coverImage,
}: StackedSectionProps) => {
  const navigate = useNavigate();
  const { t, lang } = useI18n();
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className="relative w-full h-full flex items-center justify-center overflow-hidden"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Fallback Gradient */}
      <div className="absolute inset-0" style={{ background: gradient }} />

      {/* Cover image (native <img> for maximum Safari/iPad reliability),
          oversized for the parallax effect + hover zoom */}
      {coverImage && (
        <div className="absolute inset-0 overflow-hidden">
          <img
            src={coverImage}
            alt={`${title} — ${lang === "en" ? "artwork by" : "opera di"} Massimo Di Stefano`}
            className="absolute left-0 w-full object-cover"
            style={{
              top: "-25%",
              height: "150%",
              transform: hovered ? "scale(1.04)" : "scale(1)",
              transition: "transform 1.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
            }}
            loading="eager"
            decoding="async"
          />
        </div>
      )}


      {/* Gradient overlay – softer, with side vignette */}
      <div
        className="absolute inset-0"
        style={{
          background: `
            linear-gradient(to bottom, transparent 30%, rgba(0,0,0,0.55) 65%, rgba(0,0,0,0.75) 100%),
            linear-gradient(to right, rgba(0,0,0,0.2) 0%, transparent 15%, transparent 85%, rgba(0,0,0,0.2) 100%)
          `,
        }}
      />

      {/* Content */}
      <motion.div
        className="relative z-10 flex flex-col items-center justify-center text-center px-6"
        initial={{ opacity: 0, y: 60 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        viewport={{ once: false, amount: 0.3 }}
      >
        <motion.button
          onClick={() => navigate(route)}
          className="group cursor-pointer"
          whileTap={{ scale: 0.98 }}
        >
          <h2
            className="text-6xl md:text-8xl mb-4 transition-opacity duration-[400ms] ease-in-out group-hover:opacity-70"
            style={{
              textShadow: "0 2px 12px rgba(0,0,0,0.5)",
              fontFamily: "'Cormorant Garamond', serif",
              fontWeight: 300,
              color: "white",
            }}
          >
            {title}
          </h2>
          <div className="hidden md:block mt-6">
          <p
            className="text-lg font-normal tracking-wide text-white/95 hover:text-white transition-all duration-300 relative inline-block drop-shadow-[0_0_8px_rgba(255,255,255,0.45)] hover:drop-shadow-[0_0_12px_rgba(255,255,255,0.75)]
              after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-px after:bg-white after:transition-all after:duration-300 hover:after:w-full"
          >
            {t("section.enter")}
          </p>
        </div>
        </motion.button>

        <motion.p
          className="text-lg md:text-xl mt-6 max-w-md"
          style={{ color: "rgba(255,255,255,0.85)" }}
          initial={{ opacity: 0, y: 60 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
          viewport={{ once: false }}
        >
          {subtitle}
        </motion.p>

        <motion.button
        onClick={() => navigate(route)}
        className="md:hidden mt-8 px-4 py-1.5 border border-white/85 rounded-lg text-white text-base font-medium shadow-[0_0_10px_rgba(255,255,255,0.25)]"
        whileTap={{ scale: 0.95 }}
      >
        {t("section.enter")}
      </motion.button>
      </motion.div>

      {/* Scroll Indicator (same as Hero). Anchored from the top using the smaller
          of section height and visible viewport height, so it stays visible on
          tablets even when fullPage sizes the section taller than the screen. */}
      <div
        className="absolute inset-x-0 z-20 flex justify-center pointer-events-none"
        style={{ top: "min(calc(100% - 5.5rem), calc(100svh - 5.5rem))" }}
      >

        <motion.button
          onClick={() => {
            const api = (window as unknown as { fullpage_api?: { moveSectionDown: () => void } }).fullpage_api;
            api?.moveSectionDown();
          }}
          className="pointer-events-auto w-12 h-12 flex items-center justify-center hover:text-accent transition-colors text-white/70"
          animate={{ y: [0, 12, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          aria-label={lang === "en" ? "Scroll to next section" : "Vai alla sezione successiva"}
        >
          <ChevronDown size={32} />
        </motion.button>
      </div>
    </div>
  );
};

export default StackedSection;
