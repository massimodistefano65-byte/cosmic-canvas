import { useState } from "react";
import PaymentIcons from "@/components/PaymentIcons";
import { useSpamGuard } from "@/hooks/useSpamGuard";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Facebook, Instagram } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useI18n } from "@/lib/i18n";

const FORMSPREE_URL = "https://formspree.io/f/xpqyapgb";

const ContactSection = () => {
  const { t, lang } = useI18n();
  const [name, setName] = useState("");
  const guard = useSpamGuard();
  const nlGuard = useSpamGuard();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [nlSending, setNlSending] = useState(false);
  const [nlSent, setNlSent] = useState(false);
  const [nlError, setNlError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (guard.isBot()) { setSent(true); return; }
    setSending(true);
    setError("");
    try {
      const res = await fetch(FORMSPREE_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ name, email, message, _subject: "Contatto dal sito" }),
      });
      if (!res.ok) throw new Error("fail");
      setSent(true);
      setName("");
      setEmail("");
      setMessage("");
    } catch {
      setError(t("contact.error"));
    } finally {
      setSending(false);
    }
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (nlGuard.isBot()) { setNlSent(true); return; }
    setNlSending(true);
    setNlError("");
    try {
      const res = await fetch(FORMSPREE_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          email: newsletterEmail,
          type: "newsletter",
          _subject: "Nuova iscrizione newsletter",
        }),
      });
      if (!res.ok) throw new Error("fail");
      setNlSent(true);
      setNewsletterEmail("");
    } catch {
      setNlError(t("nl.error"));
    } finally {
      setNlSending(false);
    }
  };

  const socialLinks = [
    { name: "Linktree", url: "https://linktr.ee/radmax", icon: "🔗" },
    { name: "Facebook", url: "https://www.facebook.com/massimodistefanoarte", icon: Facebook },
    { name: "X", url: "https://x.com/disty65", icon: () => <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg> },
    { name: "Instagram", url: "https://www.instagram.com/massimodistefano65/", icon: Instagram },
  ];

  return (
    <section id="contacts" className="relative w-full bg-black/60 pt-16 pb-10 md:py-12" aria-label="Sezione contatti">
      <div className="max-w-5xl mx-auto px-6 md:px-12">
        <motion.div
          className="mb-6 md:mb-10"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-3xl md:text-5xl text-foreground mb-2" style={{ fontFamily: "'Cormorant Garamond', serif", fontWeight: 300 }}>{t("contact.title")}</h2>
          <p className="text-muted-foreground">
            <a href="mailto:arte@massimodistefano.com" className="hover:text-accent transition-colors">
              arte@massimodistefano.com
            </a>
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8 md:gap-16 items-start">
          {/* COLONNA SINISTRA: MODULO */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            {sent ? (
              <div className="py-8 text-center">
                <p className="text-accent text-sm">{t("contact.sent")}</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
<input {...guard.trapProps} />
                <Input
                  placeholder={t("contact.name")}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="bg-[#FDFCF0] text-[#1A1A1A] border-[#1A1A1A]/30 placeholder:text-[#1A1A1A]/50 focus-visible:ring-[#d4af7a] focus-visible:ring-offset-0 h-10"
                />
                <Input
                  type="email"
                  placeholder={t("contact.email")}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="bg-[#FDFCF0] text-[#1A1A1A] border-[#1A1A1A]/30 placeholder:text-[#1A1A1A]/50 focus-visible:ring-[#d4af7a] focus-visible:ring-offset-0 h-10"
                />
                <Textarea
                  placeholder={t("contact.message")}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                  className="bg-[#FDFCF0] text-[#1A1A1A] border-[#1A1A1A]/30 placeholder:text-[#1A1A1A]/50 focus-visible:ring-[#d4af7a] focus-visible:ring-offset-0 resize-none"
                  rows={3}
                />
                <Button type="submit" disabled={sending} className="w-full h-10 bg-[#FDFCF0] text-[#1A1A1A] border border-[#1A1A1A]/30 hover:bg-[#f3efdc] hover:scale-[1.02] transition-all">
                  {sending ? t("contact.sending") : t("contact.send")}
                </Button>
              </form>
            )}
          </motion.div>

          {/* COLONNA DESTRA: SOCIAL + NEWSLETTER COMPATTA */}
          <div className="flex flex-col gap-8">
            {/* Social in riga orizzontale */}
            <div className="flex flex-row gap-4 justify-center md:justify-start">
              <TooltipProvider delayDuration={150}>
                {socialLinks.map((social) => (
                  <Tooltip key={social.name}>
                    <TooltipTrigger asChild>
                      <a
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center w-12 h-12 rounded-lg bg-secondary/30 border border-border/40 text-foreground hover:border-accent hover:bg-secondary/50 transition-all hover:-translate-y-1"
                        aria-label={social.name}
                      >
                        {typeof social.icon === "string" ? social.icon : <social.icon size={20} />}
                      </a>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="text-xs">
                      {t(`social.${social.name.toLowerCase()}`)}
                    </TooltipContent>
                  </Tooltip>
                ))}
              </TooltipProvider>
            </div>

            {/* Newsletter compatta */}
            <div className="bg-secondary/20 p-5 rounded-lg border border-border/30">
              <p className="text-[10px] uppercase tracking-[0.2em] mb-3 text-foreground/70 text-center md:text-left">{t("nl.label")}</p>
              {nlSent ? (
                <p className="text-accent text-xs text-center py-2">{t("nl.thanks")}</p>
              ) : (
                <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-2">
<input {...nlGuard.trapProps} />
                  <Input
                    type="email"
                    placeholder={t("nl.emailPh")}
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    required
                    maxLength={255}
                    className="bg-[#FDFCF0] text-[#1A1A1A] border-[#1A1A1A]/30 placeholder:text-[#1A1A1A]/50 focus-visible:ring-[#d4af7a] focus-visible:ring-offset-0 flex-1 h-10"
                  />
                  <Button type="submit" disabled={nlSending} className="bg-[#FDFCF0] text-[#1A1A1A] border border-[#1A1A1A]/30 hover:bg-[#f3efdc] transition-all hover:scale-105 px-6 h-10 text-xs font-bold whitespace-nowrap">
                    {nlSending ? "..." : t("nl.cta")}
                  </Button>
                </form>
              )}
              {nlError && <p className="text-destructive text-xs mt-2">{nlError}</p>}
            </div>
          </div>
        </div>

        {/* FOOTER SEMPRE VISIBILE E BIANCO */}
        <footer className="mt-10 pt-6 text-center text-white">
          <p className="text-xs font-light tracking-wide">
            © 2026 Massimo Di Stefano. {t("contact.rights")}
          </p>
          <p className="text-xs font-light tracking-wide mt-2">
  Music (Home): "Glimmer of hope" by xkeril -- https://freesound.org/s/671962/ -- License: CC0 -- Edited & Loop version by Massimo Di Stefano
</p>
<p className="text-xs font-light tracking-wide mt-1">
  Music (Digital Art): "Ambient Celestial Divine Texture with Grains on Top" by bassimat -- https://freesound.org/s/852823/ -- License: CC0
</p>
<p className="text-xs font-light tracking-wide mt-1">
  {lang === "en"
    ? 'Music (Painting): "Cosmic Drift" (Unknown author, royalty-free track). If you are the rightful owner of this track, please contact me for attribution or removal'
    : 'Music (Painting): "Cosmic Drift" (Autore sconosciuto, traccia royalty-free). Se sei il legittimo proprietario di questo brano, contattami per l\'attribuzione o la rimozione'}
</p>
<p className="text-xs font-light tracking-wide mt-1">
  Music (T-shirt): "3 guitars, uplifting buildup" by RhysTemple54 -- https://freesound.org/s/846011/ -- License: CC0
</p>
          <div className="mt-4 flex items-center justify-center gap-6 text-[10px] opacity-70">
            <Link to="/privacy-policy" className="hover:text-accent transition-colors uppercase tracking-widest">Privacy Policy</Link>
            <Link to="/cookie-policy" className="hover:text-accent transition-colors uppercase tracking-widest">Cookie Policy</Link>
            <Link to="/condizioni-vendita" className="hover:text-accent transition-colors uppercase tracking-widest">{lang === "en" ? "Terms of Sale & Returns" : "Condizioni di vendita e recesso"}</Link>
          </div>
          <PaymentIcons className="mt-4 justify-center opacity-90" />
        </footer>
      </div>
    </section>
  );
};

export default ContactSection;
