import { useState } from "react";
import { Music } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useI18n } from "@/lib/i18n";

export default function MusicCredits() {
  const [open, setOpen] = useState(false);
  const { lang } = useI18n();
  const en = lang === "en";

  return (
    <>
      <div className="mt-2.5 md:mt-3">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/40 bg-white/5 hover:bg-white/15 hover:border-white/75 text-white text-xs tracking-wide transition-all cursor-pointer"
        >
          <Music size={13} aria-hidden="true" />
          <span>
            {en ? "Music credits and licences" : "Crediti e licenze musicali"}
          </span>
        </button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          className="z-[100] max-w-xl w-[92vw] max-h-[80vh] overflow-y-auto overscroll-contain bg-background border border-white/25 text-foreground p-6 md:p-8 rounded-xl shadow-2xl"
          onWheel={(e) => e.stopPropagation()}
          onTouchStart={(e) => e.stopPropagation()}
          onTouchMove={(e) => e.stopPropagation()}
        >
          <DialogHeader>
            <DialogTitle
              className="text-2xl font-light text-white pr-8"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
            >
              {en ? "Music credits and licences" : "Crediti e licenze musicali"}
            </DialogTitle>
          </DialogHeader>

          <div className="mt-4 space-y-4 text-xs leading-relaxed text-white/85">
            <div className="border-t border-white/15 pt-3">
              <p className="font-medium text-white mb-1">Music (Home)</p>
              <p>
                &quot;Glimmer of hope&quot; by xkeril —{" "}
                <a
                  href="https://freesound.org/s/671962/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#d4af7a] underline underline-offset-2 break-all"
                >
                  https://freesound.org/s/671962/
                </a>{" "}
                — License: CC0 (Creative Commons 0) — Edited &amp; Loop version
                by Massimo Di Stefano
              </p>
            </div>

            <div className="border-t border-white/15 pt-3">
              <p className="font-medium text-white mb-1">Music (Digital Art)</p>
              <p>
                &quot;Ambient Celestial Divine Texture with Grains on Top&quot;
                by bassimat —{" "}
                <a
                  href="https://freesound.org/s/852823/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#d4af7a] underline underline-offset-2 break-all"
                >
                  https://freesound.org/s/852823/
                </a>{" "}
                — License: CC0 (Creative Commons 0)
              </p>
            </div>

            <div className="border-t border-white/15 pt-3">
              <p className="font-medium text-white mb-1">Music (Painting)</p>
              <p>
                {en
                  ? '"Cosmic Drift" (Unknown author, royalty-free track). If you are the rightful owner of this track, please contact me for attribution or removal.'
                  : '"Cosmic Drift" (Autore sconosciuto, traccia royalty-free). Se sei il legittimo proprietario di questo brano, contattami per l\'attribuzione o la rimozione.'}
              </p>
            </div>

            <div className="border-t border-white/15 pt-3">
              <p className="font-medium text-white mb-1">Music (T-shirt)</p>
              <p>
                &quot;3 guitars, uplifting buildup&quot; by RhysTemple54 —{" "}
                <a
                  href="https://freesound.org/s/846011/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#d4af7a] underline underline-offset-2 break-all"
                >
                  https://freesound.org/s/846011/
                </a>{" "}
                — License: CC0 (Creative Commons 0)
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}