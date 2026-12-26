import CookiePreferencesButton from "@/components/CookiePreferencesButton";
import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import SEOHead from "@/components/SEOHead";
import { useI18n } from "@/lib/i18n";

const CookiePolicy = () => {
  const { lang } = useI18n();
  const en = lang === "en";

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEOHead
        title="Cookie Policy"
        description={
          en
            ? "Cookie policy of massimodistefano.com"
            : "Informativa sui cookie del sito massimodistefano.com"
        }
        canonicalPath="/cookie-policy"
      />
      <Navbar />
      <main className="max-w-3xl mx-auto px-6 pt-24 pb-16">
        <h1
          className="text-4xl md:text-5xl mb-8"
          style={{ fontFamily: "'Cormorant Garamond', serif", fontWeight: 300 }}
        >
          Cookie Policy
        </h1>

        {en ? (
          <div className="prose prose-invert prose-sm max-w-none space-y-6 text-muted-foreground leading-relaxed">
            <p className="text-foreground font-medium">
              Last updated: 26 December 2026
            </p>

            <section>
              <h2 className="text-xl text-foreground font-semibold mt-8 mb-3">1. What cookies are</h2>
              <p>
                Cookies are small text files stored on the user&apos;s device
                when visiting a website. They are used to improve the browsing experience and to provide
                information to the site owner.
              </p>
            </section>

            <section>
              <h2 className="text-xl text-foreground font-semibold mt-8 mb-3">2. Cookies used on this site</h2>

              <h3 className="text-lg text-foreground font-medium mt-6 mb-2">Technical cookies (necessary)</h3>
              <p>
                This site uses technical cookies strictly necessary for its proper operation:
              </p>
              <ul className="list-disc pl-6 space-y-2 mt-2">
                <li>
                  <strong className="text-foreground">cookie_consent</strong> — Stores the user&apos;s choice
                  regarding the acceptance of cookies. Stored in localStorage until cleared or changed.
                </li>
              </ul>

              <h3 className="text-lg text-foreground font-medium mt-6 mb-2">Profiling cookies</h3>
              <p>
                This site <strong className="text-foreground">does not use</strong> profiling cookies,
                advertising cookies or third-party cookies for marketing purposes.
              </p>

              <h3 className="text-lg text-foreground font-medium mt-6 mb-2">Third-party cookies</h3>
              <p>
                The site integrates the following third-party services which may set their own cookies:
              </p>
              <ul className="list-disc pl-6 space-y-2 mt-2">
                <li>
                  <strong className="text-foreground">Google Fonts</strong> — For loading fonts.
                  Google may collect anonymous usage data.{" "}
                  <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-[#D4BE96] hover:underline">
                    Google Privacy Policy
                  </a>.
                </li>
                <li>
                  <strong className="text-foreground">Formspree</strong> — For submitting contact forms.{" "}
                  <a href="https://formspree.io/legal/privacy-policy" target="_blank" rel="noopener noreferrer" className="text-[#D4BE96] hover:underline">
                    Formspree Privacy Policy
                  </a>.
                </li>
                <li>
                  <strong className="text-foreground">Google Analytics 4</strong> — For visit and page-view statistics. The first-party cookies _ga and _ga_* distinguish users and sessions; analytics cookie storage follows your choice in the cookie banner.{" "}
                  <a href="https://support.google.com/analytics/answer/11397207" target="_blank" rel="noopener noreferrer" className="text-[#D4BE96] hover:underline">Google Analytics cookie documentation</a>.
                </li>
                <li>YouTube/Google — The two videos in Archive load only after you press Play; preview images are hosted on this site. The player uses youtube-nocookie.com (privacy-enhanced mode), which limits personalization but does not guarantee absence of cookies or other data exchanges. Changing cookie preferences unloads the players; loading a video again is a separate request. <a href="https://support.google.com/youtube/answer/171780" target="_blank" rel="noopener noreferrer" className="text-[#D4BE96] hover:underline">YouTube</a> · <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-[#D4BE96] hover:underline">Google Privacy Policy</a>.</li>
                <li>
                  <strong className="text-foreground">ShinyStat</strong> — For visit counting.
                  ShinyStat loads independently of the analytics cookie choice; that choice does not disable this service.{" "}
                  <a href="https://www.shinystat.com/it/informativa-privacy.html" target="_blank" rel="noopener noreferrer" className="text-[#D4BE96] hover:underline">
                    ShinyStat Privacy Policy
                  </a>.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl text-foreground font-semibold mt-8 mb-3">3. How to manage cookies</h2>
              <CookiePreferencesButton />
              <p>
                Users can manage cookie preferences through their browser settings.
                Below are links to the guides for the main browsers:
              </p>
              <ul className="list-disc pl-6 space-y-1 mt-2">
                <li>
                  <a href="https://support.google.com/chrome/answer/95647" target="_blank" rel="noopener noreferrer" className="text-[#D4BE96] hover:underline">
                    Google Chrome
                  </a>
                </li>
                <li>
                  <a href="https://support.mozilla.org/it/kb/protezione-antitracciamento-avanzata-firefox-desktop" target="_blank" rel="noopener noreferrer" className="text-[#D4BE96] hover:underline">
                    Mozilla Firefox
                  </a>
                </li>
                <li>
                  <a href="https://support.apple.com/it-it/guide/safari/sfri11471/mac" target="_blank" rel="noopener noreferrer" className="text-[#D4BE96] hover:underline">
                    Safari
                  </a>
                </li>
                <li>
                  <a href="https://support.microsoft.com/it-it/microsoft-edge/eliminare-i-cookie-in-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09" target="_blank" rel="noopener noreferrer" className="text-[#D4BE96] hover:underline">
                    Microsoft Edge
                  </a>
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl text-foreground font-semibold mt-8 mb-3">4. Updates</h2>
              <p>
                This Cookie Policy may be updated periodically.
                You are advised to consult this page regularly for any changes.
              </p>
            </section>

            <section>
              <h2 className="text-xl text-foreground font-semibold mt-8 mb-3">5. Contacts</h2>
              <p>
                For any questions regarding this Cookie Policy, please contact:{" "}
                <a href="mailto:arte@massimodistefano.com" className="text-[#D4BE96] hover:underline">
                  arte@massimodistefano.com
                </a>
              </p>
            </section>
          </div>
        ) : (
          <div className="prose prose-invert prose-sm max-w-none space-y-6 text-muted-foreground leading-relaxed">
            <p className="text-foreground font-medium">
              Ultimo aggiornamento: 26 dicembre 2026
            </p>

            <section>
              <h2 className="text-xl text-foreground font-semibold mt-8 mb-3">1. Cosa sono i cookie</h2>
              <p>
                I cookie sono piccoli file di testo che vengono memorizzati sul dispositivo dell'utente
                quando visita un sito web. Servono a migliorare l'esperienza di navigazione e a fornire
                informazioni al proprietario del sito.
              </p>
            </section>

            <section>
              <h2 className="text-xl text-foreground font-semibold mt-8 mb-3">2. Cookie utilizzati su questo sito</h2>

              <h3 className="text-lg text-foreground font-medium mt-6 mb-2">Cookie tecnici (necessari)</h3>
              <p>
                Questo sito utilizza strumenti tecnici necessari al corretto funzionamento:
              </p>
              <ul className="list-disc pl-6 space-y-2 mt-2">
                <li>
                  <strong className="text-foreground">cookie_consent</strong> — Memorizza la scelta
                  dell'utente riguardo l'accettazione dei cookie. Conservata in localStorage finché non viene cancellata o modificata.
                </li>
              </ul>

              <h3 className="text-lg text-foreground font-medium mt-6 mb-2">Cookie di profilazione</h3>
              <p>
                Questo sito <strong className="text-foreground">non utilizza</strong> cookie di profilazione,
                cookie pubblicitari o cookie di terze parti per finalità di marketing.
              </p>

              <h3 className="text-lg text-foreground font-medium mt-6 mb-2">Cookie di terze parti</h3>
              <p>
                Il sito integra i seguenti servizi di terze parti che potrebbero impostare propri cookie:
              </p>
              <ul className="list-disc pl-6 space-y-2 mt-2">
                <li>
                  <strong className="text-foreground">Google Fonts</strong> — Per il caricamento dei font.
                  Google potrebbe raccogliere dati anonimi sull'utilizzo.{" "}
                  <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-[#D4BE96] hover:underline">
                    Privacy Policy di Google
                  </a>.
                </li>
                <li>
                  <strong className="text-foreground">Formspree</strong> — Per l'invio dei moduli di contatto.{" "}
                  <a href="https://formspree.io/legal/privacy-policy" target="_blank" rel="noopener noreferrer" className="text-[#D4BE96] hover:underline">
                    Privacy Policy di Formspree
                  </a>.
                </li>
                <li>
                  <strong className="text-foreground">Google Analytics 4</strong> — Per le statistiche su visite e pagine visualizzate. I cookie di prima parte _ga e _ga_* distinguono utenti e sessioni; la memorizzazione dei cookie analitici segue la scelta effettuata nel banner.{" "}
                  <a href="https://support.google.com/analytics/answer/11397207" target="_blank" rel="noopener noreferrer" className="text-[#D4BE96] hover:underline">Documentazione dei cookie di Google Analytics</a>.
                </li>
                <li>YouTube/Google — I due video in Archive si caricano solo premendo Play; le immagini di anteprima sono ospitate su questo sito. Il player usa youtube-nocookie.com (modalità privacy migliorata), che limita la personalizzazione ma non garantisce assenza di cookie o altri scambi di dati. Cambiare le preferenze cookie scarica i player; caricare nuovamente un video è una richiesta separata. <a href="https://support.google.com/youtube/answer/171780" target="_blank" rel="noopener noreferrer" className="text-[#D4BE96] hover:underline">YouTube</a> · <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-[#D4BE96] hover:underline">Google Privacy Policy</a>.</li>
                <li>
                  <strong className="text-foreground">ShinyStat</strong> — Per il conteggio delle visite.
                  ShinyStat viene caricato indipendentemente dalla scelta sui cookie analitici; tale scelta non disattiva questo servizio.{" "}
                  <a href="https://www.shinystat.com/it/informativa-privacy.html" target="_blank" rel="noopener noreferrer" className="text-[#D4BE96] hover:underline">
                    Privacy Policy di ShinyStat
                  </a>.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl text-foreground font-semibold mt-8 mb-3">3. Come gestire i cookie</h2>
              <CookiePreferencesButton />
              <p>
                L'utente può gestire le preferenze sui cookie tramite le impostazioni del proprio browser.
                Di seguito i link alle guide dei principali browser:
              </p>
              <ul className="list-disc pl-6 space-y-1 mt-2">
                <li>
                  <a href="https://support.google.com/chrome/answer/95647" target="_blank" rel="noopener noreferrer" className="text-[#D4BE96] hover:underline">
                    Google Chrome
                  </a>
                </li>
                <li>
                  <a href="https://support.mozilla.org/it/kb/protezione-antitracciamento-avanzata-firefox-desktop" target="_blank" rel="noopener noreferrer" className="text-[#D4BE96] hover:underline">
                    Mozilla Firefox
                  </a>
                </li>
                <li>
                  <a href="https://support.apple.com/it-it/guide/safari/sfri11471/mac" target="_blank" rel="noopener noreferrer" className="text-[#D4BE96] hover:underline">
                    Safari
                  </a>
                </li>
                <li>
                  <a href="https://support.microsoft.com/it-it/microsoft-edge/eliminare-i-cookie-in-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09" target="_blank" rel="noopener noreferrer" className="text-[#D4BE96] hover:underline">
                    Microsoft Edge
                  </a>
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl text-foreground font-semibold mt-8 mb-3">4. Aggiornamenti</h2>
              <p>
                La presente Cookie Policy può essere aggiornata periodicamente.
                Si consiglia di consultare questa pagina regolarmente per eventuali modifiche.
              </p>
            </section>

            <section>
              <h2 className="text-xl text-foreground font-semibold mt-8 mb-3">5. Contatti</h2>
              <p>
                Per qualsiasi domanda relativa a questa Cookie Policy, contattare:{" "}
                <a href="mailto:arte@massimodistefano.com" className="text-[#D4BE96] hover:underline">
                  arte@massimodistefano.com
                </a>
              </p>
            </section>
          </div>
        )}

        <div className="mt-12 pt-8 border-t border-border/50 text-center">
          <Link to="/" className="text-sm text-[#D4BE96] hover:text-foreground transition-colors">
            {en ? "← Back to home" : "← Torna alla home"}
          </Link>
        </div>
      </main>
    </div>
  );
};

export default CookiePolicy;