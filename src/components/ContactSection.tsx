import CookiePreferencesButton from "@/components/CookiePreferencesButton";
import { useState } from "react";
import PaymentIcons from "@/components/PaymentIcons";
import MusicCredits from "@/components/MusicCreditsDialog";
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
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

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

  const socialLinks = [
    { name: "Linktree", url: "https://linktr.ee/radmax", icon: "🔗" },
    { name: "Facebook", url: "https://www.facebook.com/massimodistefanoarte", icon: Facebook },
    { name: "X", url: "https://x.com/disty65", icon: () => <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg> },
    { name: "Instagram", url: "https://www.instagram.com/massimodistefano65/", icon: Instagram },
  ];

  return (
    <section id="contacts" className="relative w-full bg-black/60 pt-16 pb-6 md:py-12" aria-label={lang === "en" ? "Contact section" : "Sezione contatti"}>
      <div className="max-w-3xl mx-auto px-6 md:px-10">
        <motion.div
          className="mb-4 md:mb-6 text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-3xl md:text-5xl text-foreground mb-1.5" style={{ fontFamily: "'Cormorant Garamond', serif", fontWeight: 300 }}>
            {t("contact.title")}
          </h2>
          <p className="text-muted-foreground text-sm">
            <a href="mailto:arte@massimodistefano.com" className="hover:text-accent transition-colors">
              arte@massimodistefano.com
            </a>
          </p>
        </motion.div>

        <div className="max-w-md mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            {sent ? (
              <div className="py-8 text-center">
                <p className="text-accent text-sm">{t("contact.sent")}</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-2.5 md:space-y-3">
                <input {...guard.trapProps} />
                <div><label htmlFor="home-contact-name" className="block text-xs text-foreground mb-1">{lang === "en" ? "Name" : "Nome"}</label>
<Input id="home-contact-name"
                  placeholder={t("contact.name")}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="bg-[#FDFCF0] text-[#1A1A1A] border-[#1A1A1A]/30 placeholder:text-[#1A1A1A]/50 focus-visible:ring-[#d4af7a] focus-visible:ring-offset-0 h-10"
                /></div>
                <div><label htmlFor="home-contact-email" className="block text-xs text-foreground mb-1">{lang === "en" ? "Email" : "Email"}</label>
<Input id="home-contact-email"
                  type="email"
                  placeholder={t("contact.email")}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="bg-[#FDFCF0] text-[#1A1A1A] border-[#1A1A1A]/30 placeholder:text-[#1A1A1A]/50 focus-visible:ring-[#d4af7a] focus-visible:ring-offset-0 h-10"
                /></div>
                <div><label htmlFor="home-contact-message" className="block text-xs text-foreground mb-1">{lang === "en" ? "Message" : "Messaggio"}</label>
<Textarea id="home-contact-message"
                  placeholder={t("contact.message")}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                  className="bg-[#FDFCF0] text-[#1A1A1A] border-[#1A1A1A]/30 placeholder:text-[#1A1A1A]/50 focus-visible:ring-[#d4af7a] focus-visible:ring-offset-0 resize-none md:min-h-[84px]"
                  rows={2}
                /></div>
                <p className="text-[10px] leading-snug text-muted-foreground">{lang === "en" ? "Your details are used to respond to your request. " : "I tuoi dati sono usati per rispondere alla richiesta. "}<Link to="/privacy-policy" className="text-accent underline">Privacy Policy</Link>.</p>
                  <Button type="submit" disabled={sending} className="w-full h-10 bg-[#FDFCF0] text-[#1A1A1A] border border-[#1A1A1A]/30 hover:bg-[#f3efdc] hover:scale-[1.02] transition-all">
                  {sending ? t("contact.sending") : t("contact.send")}
                </Button>
                {error && <p className="text-destructive text-xs text-center">{error}</p>}
              </form>
            )}
          </motion.div>

          {/* Social centrati subito sotto il modulo */}
          <div className="mt-4 md:mt-5 flex flex-row gap-3.5 justify-center">
            <TooltipProvider delayDuration={150}>
              {socialLinks.map((social) => (
                <Tooltip key={social.name}>
                  <TooltipTrigger asChild>
                    <a
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center w-10 h-10 rounded-lg bg-secondary/30 border border-border/40 text-foreground hover:border-accent hover:bg-secondary/50 transition-all hover:-translate-y-1"
                      aria-label={social.name}
                    >
                      {typeof social.icon === "string" ? social.icon : <social.icon size={18} />}
                    </a>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="text-xs">
                    {t(`social.${social.name.toLowerCase()}`)}
                  </TooltipContent>
                </Tooltip>
              ))}
            </TooltipProvider>
          </div>
        </div>

        {/* FOOTER SEMPRE VISIBILE E BIANCO */}
        <footer className="mt-6 pt-4 md:mt-8 md:pt-5 text-center text-white">
          <p className="text-xs font-light tracking-wide">
            © 2026 Massimo Di Stefano. {t("contact.rights")}
          </p>
          <MusicCredits />
          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[10px] opacity-70">
              <CookiePreferencesButton />
            <Link to="/privacy-policy" className="hover:text-accent transition-colors uppercase tracking-widest">Privacy Policy</Link>
            <Link to="/cookie-policy" className="hover:text-accent transition-colors uppercase tracking-widest">Cookie Policy</Link>
            <Link to="/condizioni-vendita" className="hover:text-accent transition-colors uppercase tracking-widest">{lang === "en" ? "Terms of Sale & Returns" : "Condizioni di vendita e recesso"}</Link>
          </div>
          <PaymentIcons className="mt-3 justify-center opacity-90" />
        </footer>
      </div>
    </section>
  );
};

export default ContactSection;
