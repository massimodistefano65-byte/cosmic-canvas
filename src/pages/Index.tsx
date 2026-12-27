import { useEffect, useLayoutEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import FullpagePkg from "@fullpage/react-fullpage";
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const ReactFullpage = ((FullpagePkg as any)?.default?.default || (FullpagePkg as any)?.default || FullpagePkg) as any;
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import StackedSection from "@/components/StackedSection";
import ContactSection from "@/components/ContactSection";
import SEOHead from "@/components/SEOHead";
import { useI18n } from "@/lib/i18n";
import { useSectionAudio } from "@/hooks/useSectionAudio";

const SECTION_INDEX: Record<string, number> = {
  hero: 1,
  painting: 2,
  photography: 3,
  "digital-art": 4,
  "t-shirt": 5,
  contacts: 6,
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Massimo Di Stefano — Artista Visivo e Pittore Cosmico Visionario",
  description: "Sito ufficiale di Massimo Di Stefano, Artista Visivo e Pittore Cosmico Visionario. Pittura contemporanea, fotografia artistica, arte digitale.",
  url: "https://www.massimodistefano.com",
  author: {
    "@type": "Person",
    name: "Massimo Di Stefano",
    jobTitle: "Artista Visivo e Pittore Cosmico Visionario",
    sameAs: ["https://www.instagram.com/massimodistefano65/", "https://www.facebook.com/massimodistefanoarte", "https://x.com/disty65", "https://linktr.ee/radmax"],
  },
};

const Index = () => {
  const location = useLocation();
  useSectionAudio("home");
  const { t, lang } = useI18n();

  const targetKey =
    (location.state as { section?: string } | null)?.section ||
    new URLSearchParams(location.search).get("scrollTo") ||
    "hero";
  const targetSection = SECTION_INDEX[targetKey] || 1;
  const targetRef = useRef<number>(targetSection);
  targetRef.current = targetSection;

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (location.search.includes("scrollTo=")) {
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, [location.search]);

  const sections = [
    {
      id: "painting",
      title: "Painting",
      subtitle: t("section.painting.subtitle"),
      gradient: "linear-gradient(135deg, rgb(30, 10, 80), rgb(60, 20, 100))",
      route: "/painting",
      coverImage: "/images/cover-home-painting.webp",
    },
    {
      id: "photography",
      title: "Photography",
      subtitle: t("section.photography.subtitle"),
      gradient: "linear-gradient(135deg, rgb(20, 60, 120), rgb(15, 40, 90))",
      route: "/photography",
      coverImage: "/images/cover-home-photography.webp",
    },
    {
      id: "digital-art",
      title: "Digital Art",
      subtitle: t("section.digital-art.subtitle"),
      gradient: "linear-gradient(135deg, rgb(60, 30, 100), rgb(40, 15, 70))",
      route: "/digital-art",
      coverImage: "/images/cover-home-digital-art.webp",
    },
    {
      id: "t-shirt",
      title: "T-Shirt",
      subtitle: t("section.t-shirt.subtitle"),
      gradient: "linear-gradient(135deg, rgb(80, 40, 120), rgb(50, 20, 80))",
      route: "/t-shirt",
      coverImage: "/images/cover-home-t-shirt.webp",
    },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEOHead
        title={lang === "en" ? "Massimo Di Stefano — Visual Artist | Painting, Photography, Digital Art" : "Massimo Di Stefano — Artista Visivo e Pittore Cosmico Visionario"}
        description={lang === "en" ? "Official website of Massimo Di Stefano, Italian visual artist. Contemporary painting, fine art photography, digital art and art projects." : "Sito ufficiale di Massimo Di Stefano, Artista Visivo e Pittore Cosmico Visionario. Pittura contemporanea, fotografia artistica, arte digitale e progetti d'autore."}
        canonicalPath="/"
        jsonLd={jsonLd}
      />
      <Navbar />
      <ReactFullpage
        scrollingSpeed={2000}
        easingcss3="cubic-bezier(0.36, 0, 0.64, 1)"
        fitToSectionDelay={600}
        scrollOverflow={false}
        loopHorizontal={false}
        keyboardScrolling={false}
        animateAnchor={false}
        css3={true}
        credits={{ enabled: false }}
        afterRender={() => {
          requestAnimationFrame(() => {
            const dest = targetRef.current;
            const fp = (window as unknown as {
              fullpage_api?: {
                silentMoveTo?: (s: number) => void;
                moveTo?: (s: number) => void;
                getActiveSection?: () => { index?: number };
              };
            }).fullpage_api;
            if (dest > 1) {
              if (fp?.silentMoveTo) fp.silentMoveTo(dest);
              else if (fp?.moveTo) fp.moveTo(dest);
              window.history.replaceState({}, "", window.location.pathname);
            } else if (fp?.getActiveSection?.()?.index && fp.getActiveSection()!.index! !== 0) {
              if (fp?.silentMoveTo) fp.silentMoveTo(1);
            }
          });
        }}
        onLeave={(_origin, destination) => {
          window.dispatchEvent(new CustomEvent("fullpage-section", { detail: destination.index }));
        }}
        render={() => (
          <ReactFullpage.Wrapper>
            {/* Hero Section */}
            <div className="section">
              <HeroSection />
            </div>

            {/* Art Discipline Sections */}
            {sections.map((section, index) => (
              <div className="section" key={section.id} id={section.id}>
                <StackedSection
                  id={section.id}
                  title={section.title}
                  subtitle={section.subtitle}
                  gradient={section.gradient}
                  route={section.route}
                  index={index}
                  total={sections.length}
                  coverImage={section.coverImage}
                />
              </div>
            ))}

            {/* Contact Section */}
            <div className="section fp-auto-height">
              <ContactSection />
            </div>
          </ReactFullpage.Wrapper>
        )}
      />
    </div>
  );
};

export default Index;
