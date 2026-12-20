import { Music } from "lucide-react";
import { useAudio } from "./AudioProvider";
import { useI18n } from "@/lib/i18n";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface Props {
  className?: string;
}

const AudioToggle = ({ className = "" }: Props) => {
  const { enabled, toggle } = useAudio();
  const { t } = useI18n();
  const label = enabled ? t("audio.mute") : t("audio.play");

  const button = (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      aria-pressed={enabled}
      className={`inline-flex items-center gap-2 whitespace-nowrap px-2 py-1 text-[0.95rem] lg:text-[1.05rem] text-white brightness-125 transition-all duration-300 hover:text-white/60 ${
        enabled ? "drop-shadow-[0_0_8px_rgba(255,255,255,0.45)]" : ""
      } ${className}`}
      style={{
        fontFamily: "'Raleway', sans-serif",
        fontWeight: 400,
        letterSpacing: "0.14em",
        textTransform: "uppercase",
      }}
    >
      <Music
        className="w-4 h-4 lg:w-[18px] lg:h-[18px] shrink-0"
        strokeWidth={2.2}
        aria-hidden="true"
      />
      {enabled && (
        <span className="inline-flex items-end gap-[2.5px] h-3.5" aria-hidden="true">
          <span className="w-[2px] h-2.5 bg-white rounded-full eq-bar eq-bar-1" />
          <span className="w-[2px] h-3.5 bg-white rounded-full eq-bar eq-bar-2" />
          <span className="w-[2px] h-3 bg-white rounded-full eq-bar eq-bar-3" />
        </span>
      )}
      <span>{t("audio.label")}</span>
    </button>
  );

  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent side="bottom" className="hidden md:block text-xs">
        {label}
      </TooltipContent>
    </Tooltip>
  );
};

export default AudioToggle;