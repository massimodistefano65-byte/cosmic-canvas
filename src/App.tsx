import { useEffect, useRef, lazy, Suspense, type ReactNode } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { I18nProvider, useI18n } from "@/lib/i18n";
import { EN_PREFIX } from "@/lib/localePath";
import Index from "./pages/Index";
const Bio = lazy(() => import("./pages/Bio"));
const Archive = lazy(() => import("./pages/Archive"));
const MiaSelezione = lazy(() => import("./pages/MiaSelezione"));
const MostreIndex = lazy(() => import("./pages/archive/MostreIndex"));
const PercorsoEspositivo = lazy(() => import("./pages/archive/PercorsoEspositivo"));
const VideoIndex = lazy(() => import("./pages/archive/VideoIndex"));
const DownloadIndex = lazy(() => import("./pages/archive/DownloadIndex"));
const CritichePagina = lazy(() => import("./pages/archive/CritichePagina"));
const ProgettiIndex = lazy(() => import("./pages/archive/ProgettiIndex"));
const Painting = lazy(() => import("./pages/Painting"));
const Photography = lazy(() => import("./pages/Photography"));
const DigitalArt = lazy(() => import("./pages/DigitalArt"));
const TShirt = lazy(() => import("./pages/TShirt"));
const ArtworkDetail = lazy(() => import("./pages/ArtworkDetail"));
import NotFound from "./pages/NotFound";
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const CookiePolicy = lazy(() => import("./pages/CookiePolicy"));
const TermsOfSale = lazy(() => import("./pages/TermsOfSale"));
const Contact = lazy(() => import("./pages/Contact"));
const AdminArtworksStatus = lazy(() => import("./pages/AdminArtworksStatus"));
const AdminGestioneArchivio = lazy(() => import("./pages/AdminGestioneArchivio"));
const Classifica = lazy(() => import("./pages/Classifica"));
import CookieBanner from "./components/CookieBanner";
import BackToTop from "./components/BackToTop";
import { AudioProvider } from "./components/AudioProvider";
import PageFade from "./components/PageFade";

const queryClient = new QueryClient();

const AnalyticsTracker = () => {
  const location = useLocation();
  const lastTrackedRef = useRef<string>("");

  const sendPageView = () => {
    if (localStorage.getItem("cookie_consent") !== "accepted") return;
    const gtag = (window as any).gtag;
    if (!gtag) return;
    // Indirizzo reale (con /en per le pagine inglesi)
    const pagePath = window.location.pathname + location.search;
    if (lastTrackedRef.current === pagePath) return;
    lastTrackedRef.current = pagePath;
    gtag("event", "page_view", {
      page_path: pagePath,
      page_location: window.location.href,
      page_title: document.title,
    });
  };

  useEffect(() => {
    const timer = setTimeout(sendPageView, 80);
    return () => clearTimeout(timer);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onConsent = () => {
      lastTrackedRef.current = "";
      setTimeout(sendPageView, 80);
    };
    window.addEventListener("ga-consent-granted", onConsent);
    return () => window.removeEventListener("ga-consent-granted", onConsent);
  }, [location.pathname, location.search]);

  return null;
};

/**
 * Un solo router per entrambe le lingue: le pagine inglesi vivono sotto /en
 * (es. /en/bio) e riusano le stesse rotte italiane, che restano invariate.
 */
const LocalizedRouter = ({ children }: { children: ReactNode }) => {
  const { lang } = useI18n();
  return <BrowserRouter basename={lang === "en" ? EN_PREFIX : undefined}>{children}</BrowserRouter>;
};

const App = () => {
  // Block right-click on images globally
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if ((e.target as HTMLElement)?.tagName === "IMG") {
        e.preventDefault();
      }
    };
    document.addEventListener("contextmenu", handler);
    return () => document.removeEventListener("contextmenu", handler);
  }, []);

  return (
  <QueryClientProvider client={queryClient}>
    <I18nProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <AudioProvider>
       <LocalizedRouter>
          <CookieBanner />
          <AnalyticsTracker />
          <PageFade>
          <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/bio" element={<Bio />} />
            <Route path="/archive" element={<Archive />} />
            <Route path="/archive/mia-selezione" element={<MiaSelezione />} />
            <Route path="/archive/mostre" element={<MostreIndex />} />
            <Route path="/archive/mostre/percorso-espositivo" element={<PercorsoEspositivo />} />
            <Route path="/archive/video" element={<VideoIndex />} />
            <Route path="/archive/download" element={<DownloadIndex />} />
            <Route path="/archive/critiche" element={<CritichePagina />} />
            <Route path="/archive/critiche/:slug" element={<CritichePagina />} />
            <Route path="/archive/progetti" element={<ProgettiIndex />} />
            <Route path="/archive/progetti/:slug" element={<ProgettiIndex />} />
            <Route path="/painting" element={<Painting />} />
            <Route path="/photography" element={<Photography />} />
            <Route path="/digital-art" element={<DigitalArt />} />
            <Route path="/t-shirt" element={<TShirt />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/cookie-policy" element={<CookiePolicy />} />
            <Route path="/condizioni-vendita" element={<TermsOfSale />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/admin/artworks-status" element={<AdminArtworksStatus />} />
            <Route path="/admin/gestione-archivio-md" element={<AdminGestioneArchivio />} />
            <Route path="/classifica" element={<Classifica />} />
            <Route path="/:discipline/:artworkId" element={<ArtworkDetail />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
          </Suspense>
          </PageFade>
          <BackToTop />
        </LocalizedRouter>
        </AudioProvider>
      </TooltipProvider>
    </I18nProvider>
  </QueryClientProvider>
);
};

export default App;
