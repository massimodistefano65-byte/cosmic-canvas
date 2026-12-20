import { Link } from "react-router-dom";
import { ArrowLeft, Download as DownloadIcon } from "lucide-react";
import Navbar from "@/components/Navbar";
import SEOHead from "@/components/SEOHead";
import ArchiveFooter from "@/components/archive/ArchiveFooter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useSectionAudio } from "@/hooks/useSectionAudio";
import { useI18n } from "@/lib/i18n";
import { downloads } from "@/lib/archiveData";

const DownloadIndex = () => {
  useSectionAudio("home");
  const { t, lang } = useI18n();
  const en = lang === "en";

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEOHead
        title={
          en
            ? "Catalogues & Downloads — Massimo Di Stefano visual artist"
            : "Cataloghi e download — Massimo Di Stefano artista"
        }
        description={
          en
            ? "Downloadable catalogues, portfolios and PDF materials by Italian visual artist Massimo Di Stefano."
            : "Cataloghi, portfolio e materiali PDF scaricabili dell'artista visivo Massimo Di Stefano."
        }
        canonicalPath="/archive/download"
      />
      <Navbar />

      <div className="pt-24 pb-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Link
            to="/archive"
            onClick={() => window.scrollTo(0, 0)}
            className="inline-flex items-center gap-2 text-white/85 hover:text-white transition-colors drop-shadow-[0_0_6px_rgba(255,255,255,0.2)] hover:drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]"
            style={{ fontFamily: "'Raleway', sans-serif", fontVariantNumeric: "lining-nums tabular-nums" }}
          >
            <ArrowLeft size={20} aria-hidden="true" />
            <span>{t("archive.backToArchive")}</span>
          </Link>

          <div className="my-12 text-center">
            <h1
              className="text-4xl font-light tracking-wider text-foreground md:text-6xl"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
            >
              {en ? "Downloads" : "Download"}
            </h1>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {downloads.map((d) => {
              const title = en ? d.titleEn || d.title : d.title;
              const description = en ? d.descriptionEn || d.description : d.description;
              const file = en ? d.fileEn || d.file : d.file;
              const size = en ? d.sizeEn || d.size : d.size;

              return (
                <Card key={d.id} className="border-border/50 bg-card/55 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle
                      className="text-xl font-normal tracking-wide"
                      style={{ fontFamily: "'Raleway', sans-serif", fontVariantNumeric: "lining-nums tabular-nums" }}
                    >
                      {title}
                    </CardTitle>
                    <CardDescription style={{ fontFamily: "'Raleway', sans-serif", fontVariantNumeric: "lining-nums tabular-nums" }}>
                      {d.type} · {size}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p
                      className="mb-4 text-sm text-muted-foreground"
                      style={{ fontFamily: "'Raleway', sans-serif", fontVariantNumeric: "lining-nums tabular-nums" }}
                    >
                      {description}
                    </p>
                    <Button
                      asChild
                      className="w-full"
                      style={{ fontFamily: "'Raleway', sans-serif", fontVariantNumeric: "lining-nums tabular-nums" }}
                    >
                      <a href={file} download>
                        <DownloadIcon size={16} className="mr-2" aria-hidden="true" />
                        {t("archive.downloadBtn")}
                      </a>
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <ArchiveFooter />
        </div>
      </div>
    </div>
  );
};

export default DownloadIndex;