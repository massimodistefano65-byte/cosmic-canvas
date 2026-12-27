import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Share2, Copy, Check } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { localizePath } from "@/lib/localePath";

interface Props {
  url: string;
  title: string;
}

export default function ShareMenu({ url, title }: Props) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { lang } = useI18n();
  const en = lang === "en";

  useEffect(() => {
    const handleMouse = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleMouse);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleMouse);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  // In inglese si condivide l'indirizzo inglese della stessa pagina (/en/...)
  const localizedUrl = url.startsWith("/") ? localizePath(url, lang) : url;
  const fullUrl = typeof window !== "undefined" ? `${window.location.origin}${localizedUrl}` : localizedUrl;

  const shareOptions = [
    {
      name: "WhatsApp",
      href: `https://wa.me/?text=${encodeURIComponent(`${title}\n${fullUrl}`)}`,
    },
    {
      name: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(fullUrl)}`,
    },
    {
      name: "X",
      href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(fullUrl)}`,
    },
    {
      name: "Telegram",
      href: `https://t.me/share/url?url=${encodeURIComponent(fullUrl)}&text=${encodeURIComponent(title)}`,
    },
  ];

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        aria-label={en ? "Share" : "Condividi"}
        aria-expanded={open}
        className="w-9 h-9 rounded-full border border-border/40 text-muted-foreground/80 hover:border-foreground/30 hover:text-foreground transition-all duration-300 flex items-center justify-center"
      >
        <Share2 size={16} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute top-full right-0 mt-2 z-50 w-44 rounded-lg border border-[#D4BE96]/50 bg-[#FDFCF0] shadow-2xl p-2"
            style={{ fontFamily: "'Raleway', sans-serif" }}
          >
            {shareOptions.map((opt) => (
              <a
                key={opt.name}
                href={opt.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="block px-3 py-2 text-xs tracking-wider uppercase text-[#2b2820] hover:bg-[#D4BE96]/20 rounded transition-colors"
              >
                {opt.name}
              </a>
            ))}
            <button
              type="button"
              onClick={copyLink}
              className="w-full text-left px-3 py-2 text-xs tracking-wider uppercase text-[#2b2820] hover:bg-[#D4BE96]/20 rounded transition-colors flex items-center gap-2"
            >
              {copied ? <Check size={12} className="text-[#7a8a6a]" /> : <Copy size={12} className="text-[#b08d4f]" />}
              {copied ? (en ? "Copied" : "Copiato") : (en ? "Copy link" : "Copia link")}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}