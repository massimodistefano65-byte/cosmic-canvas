import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { motion } from "framer-motion";
import LanguageToggle from "@/components/LanguageToggle";
import AudioToggle from "@/components/AudioToggle";
import { useI18n } from "@/lib/i18n";

const HIDE_DELAY = 8000; // ms di inattività prima di nascondere (solo in Home)

interface NavItem {
  label: string;
  href: string;
}

const NavLink = ({ item, onClick, active }: { item: NavItem; onClick: (item: NavItem) => void; active: boolean }) => (
  <button
    onClick={() => onClick(item)}
    aria-current={active ? "page" : undefined}
    className="relative px-3 py-2 text-sm tracking-wider uppercase text-white brightness-125 transition-all duration-300 hover:text-white/50 group"
    style={{ fontFamily: "'Raleway', sans-serif", fontWeight: 400, letterSpacing: "0.14em", fontSize: "1.1rem" }}
  >
    <motion.span
      className={`inline-block ${active ? "underline underline-offset-8 decoration-[#D4BE96]" : ""}`}
      whileHover={{ y: [-2, 2, -2, 0] }}
      transition={{ duration: 0.4, type: "spring" }}
    >
      {item.label}
    </motion.span>
  </button>
);

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [visible, setVisible] = useState(true);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { t, lang } = useI18n();
  const isHome = location.pathname === "/";

  // Detect touch device — disable auto-hide on mobile
  const isTouchDevice = typeof window !== "undefined" && ("ontouchstart" in window || navigator.maxTouchPoints > 0);

  useEffect(() => {
    // Sulle pagine interne (e su mobile) il menu resta sempre fisso e visibile
    if (!isHome || isTouchDevice) {
      setVisible(true);
      if (hideTimer.current) clearTimeout(hideTimer.current);
      return;
    }

    const resetTimer = () => {
      setVisible(true);
      if (hideTimer.current) clearTimeout(hideTimer.current);
      hideTimer.current = setTimeout(() => setVisible(false), HIDE_DELAY);
    };

    setVisible(true);
    window.addEventListener("mousemove", resetTimer);
    window.addEventListener("mousedown", resetTimer);
    window.addEventListener("wheel", resetTimer, { passive: true });
    window.addEventListener("keydown", resetTimer);
    hideTimer.current = setTimeout(() => setVisible(false), HIDE_DELAY);

    return () => {
      window.removeEventListener("mousemove", resetTimer);
      window.removeEventListener("mousedown", resetTimer);
      window.removeEventListener("wheel", resetTimer);
      window.removeEventListener("keydown", resetTimer);
      if (hideTimer.current) clearTimeout(hideTimer.current);
    };
  }, [isHome, isTouchDevice]);

  const navItems: NavItem[] = [
    { label: t("nav.home"), href: "/" },
    { label: t("nav.bio"), href: "/bio" },
    { label: t("nav.painting"), href: "/painting" },
    { label: t("nav.photography"), href: "/photography" },
    { label: t("nav.digitalArt"), href: "/digital-art" },
    { label: t("nav.tshirt"), href: "/t-shirt" },
    { label: t("nav.archive"), href: "/archive" },
    { label: t("nav.contacts"), href: "/contact" },
  ];

  const handleNavClick = (item: NavItem) => {
    setIsOpen(false);

    if (item.href === "/") {
      if (location.pathname === "/") {
        const fp = (window as unknown as { fullpage_api?: { moveTo?: (s: number) => void } }).fullpage_api;
        if (fp?.moveTo) {
          fp.moveTo(1);
        } else {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      } else {
        window.scrollTo(0, 0);
        navigate("/");
      }
      return;
    }

    if (item.href === "/bio" || item.href === "/archive" || item.href === "/contact") {
      window.scrollTo(0, 0);
    }

    navigate(item.href);
  };

  return (
    <nav
      className={`fixed top-0 z-50 w-full border-0 transition-opacity duration-500 ${
        isOpen
          ? "bg-background"
          : isHome
          ? "bg-gradient-to-b from-black/45 to-transparent"
          : "bg-background"
      }`}
      style={{ opacity: visible || isOpen ? 1 : 0, pointerEvents: visible || isOpen ? "auto" : "none" }}
      role="navigation"
      aria-label={lang === "en" ? "Main menu" : "Menu principale"}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center justify-center w-full gap-1">
            {navItems.map((item) => (
              <NavLink key={item.label} item={item} onClick={handleNavClick} active={item.href === "/" ? isHome : location.pathname === item.href || location.pathname.startsWith(`${item.href}/`)} />
            ))}
            <div className="ml-2 flex items-center gap-2">
              <LanguageToggle />
              <AudioToggle />
            </div>
          </div>

          {/* Mobile Menu Button */}
          <div className="lg:hidden flex items-center gap-3">
            <LanguageToggle />
            <AudioToggle />
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 text-foreground hover:text-accent transition-colors"
              aria-label={lang === "en" ? (isOpen ? "Close menu" : "Open menu") : (isOpen ? "Chiudi menu" : "Apri menu")}
              aria-expanded={isOpen}
            >
              {isOpen ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="lg:hidden pb-4 space-y-2"
            role="menu"
          >
            {navItems.map((item) => (
              <div key={item.label} role="none">
                <button
                  onClick={() => handleNavClick(item)}
                  role="menuitem"
                  aria-current={(item.href === "/" ? isHome : location.pathname === item.href || location.pathname.startsWith(`${item.href}/`)) ? "page" : undefined}
                  className="w-full text-left px-4 py-2 text-white aria-[current=page]:text-[#D4BE96] hover:text-white/70 hover:bg-secondary/50 rounded transition-colors"
                  style={{ fontFamily: "'Raleway', sans-serif", fontWeight: 300, letterSpacing: "0.12em", fontSize: "0.75rem", textTransform: "uppercase" }}
                >
                  {item.label}
                </button>
              </div>
            ))}
          </motion.div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;