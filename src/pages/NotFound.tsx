import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import Navbar from "@/components/Navbar";
import ArchiveFooter from "@/components/archive/ArchiveFooter";
import SEOHead from "@/components/SEOHead";
import { useI18n } from "@/lib/i18n";

const NotFound = () => {
  const location = useLocation();
  const { lang } = useI18n();
  const en = lang === "en";

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background text-foreground px-4 pt-20">
      <SEOHead title={en ? "Page not found" : "Pagina non trovata"} description={en ? "This address is not available." : "Questo indirizzo non è disponibile."} canonicalPath={location.pathname} noIndex />
      <Navbar />
      <motion.div
        className="text-center space-y-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h1
          className="text-[8rem] md:text-[12rem] leading-none font-light tracking-tight text-muted-foreground/20"
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
        >
          404
        </h1>
        <p className="text-lg text-muted-foreground font-light tracking-wide">
          {en ? "Page not found" : "Pagina non trovata"}
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-accent transition-colors text-sm"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span>{en ? "Back to Home" : "Torna alla Home"}</span>
        </Link>
      </motion.div>
      <ArchiveFooter />
    </main>
  );
};

export default NotFound;
