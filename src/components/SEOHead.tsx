import { useEffect } from "react";
import { useI18n } from "@/lib/i18n";
import { localizePath } from "@/lib/localePath";

interface SEOHeadProps {
  title: string;
  description: string;
  canonicalPath?: string;
  jsonLd?: Record<string, unknown>;
  ogImage?: string;
  noIndex?: boolean;
}

const SITE_URL = "https://www.massimodistefano.com";
const DEFAULT_OG_IMAGE = `${SITE_URL}/images/og-image.jpg`;

const SEOHead = ({ title, description, canonicalPath, jsonLd, ogImage, noIndex = false }: SEOHeadProps) => {
  const { lang } = useI18n();
  useEffect(() => {
    // Non aggiungere suffix se il titolo contiene già "Massimo Di Stefano"
    const fullTitle = title.toLowerCase().includes("massimo di stefano")
      ? title
      : `${title} - Massimo Di Stefano`;
    document.title = fullTitle;

    const setMeta = (name: string, content: string, attr = "name") => {
      let el = document.querySelector(`meta[${attr}="${name}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, name);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };

    // Se ogImage è un path relativo, lo trasformo in URL assoluto (richiesto da OpenGraph)
    const resolvedOgImage = ogImage
      ? ogImage.startsWith("http")
        ? ogImage
        : `${SITE_URL}${ogImage}`
      : DEFAULT_OG_IMAGE;
    // Indirizzi delle due versioni della pagina: italiano senza prefisso, inglese sotto /en
    const basePath = canonicalPath || "/";
    const itUrl = canonicalPath ? `${SITE_URL}${canonicalPath}` : SITE_URL; // identico a prima
    const enUrl = `${SITE_URL}${localizePath(basePath, "en")}`;
    const resolvedUrl = lang === "en" ? enUrl : itUrl;

    // Basic meta
    setMeta("description", description);

    // Open Graph
    setMeta("og:title", fullTitle, "property");
    setMeta("og:description", description, "property");
    setMeta("og:type", "website", "property");
    setMeta("og:image", resolvedOgImage, "property");
    setMeta("og:url", resolvedUrl, "property");
    document.documentElement.lang = lang;
    setMeta("og:locale", lang === "en" ? "en_GB" : "it_IT", "property");
    setMeta("robots", noIndex ? "noindex, nofollow" : "index, follow");
    setMeta("og:site_name", "Massimo Di Stefano", "property");

    // Twitter Card
    setMeta("twitter:card", "summary_large_image");
    setMeta("twitter:title", fullTitle);
    setMeta("twitter:description", description);
    setMeta("twitter:image", resolvedOgImage);

    // Canonical — sempre iniettato
    let canonical = document.querySelector("link[rel='canonical']") as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = resolvedUrl;

    // hreflang: collega tra loro la versione italiana e quella inglese (non sulle pagine escluse dai motori)
    document.querySelectorAll("link[rel='alternate'][hreflang]").forEach((el) => el.remove());
    if (!noIndex) {
      ([["it", itUrl], ["en", enUrl], ["x-default", itUrl]] as const).forEach(([code, href]) => {
        const link = document.createElement("link");
        link.rel = "alternate";
        link.hreflang = code;
        link.href = href;
        document.head.appendChild(link);
      });
    }

    // JSON-LD
    const existingLd = document.querySelector("script[data-seo-ld]");
    if (existingLd) existingLd.remove();
    if (jsonLd) {
      const script = document.createElement("script");
      script.type = "application/ld+json";
      script.setAttribute("data-seo-ld", "true");
      script.textContent = JSON.stringify(jsonLd);
      document.head.appendChild(script);
    }

    return () => {
      const ld = document.querySelector("script[data-seo-ld]");
      if (ld) ld.remove();
      if (noIndex) document.querySelector('meta[name="robots"]')?.remove();
    };
  }, [title, description, canonicalPath, jsonLd, ogImage, lang, noIndex]);

  return null;
};

export default SEOHead;
