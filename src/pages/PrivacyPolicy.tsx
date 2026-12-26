import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import SEOHead from "@/components/SEOHead";
import { useI18n } from "@/lib/i18n";

const PrivacyPolicy = () => {
  const { lang } = useI18n();
  const en = lang === "en";

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEOHead
        title="Privacy Policy"
        description={
          en
            ? "Privacy policy of massimodistefano.com"
            : "Informativa sulla privacy del sito massimodistefano.com"
        }
        canonicalPath="/privacy-policy"
      />
      <Navbar />
      <main className="max-w-3xl mx-auto px-6 pt-24 pb-16">
        <h1
          className="text-4xl md:text-5xl mb-8"
          style={{ fontFamily: "'Cormorant Garamond', serif", fontWeight: 300 }}
        >
          Privacy Policy
        </h1>

        {en ? (
          <div className="prose prose-invert prose-sm max-w-none space-y-6 text-muted-foreground leading-relaxed">
            <p className="text-foreground font-medium">
              Last updated: 26 December 2026
            </p>

            <section>
              <h2 className="text-xl text-foreground font-semibold mt-8 mb-3">1. Data Controller</h2>
              <p>
                The data controller is <strong className="text-foreground">Massimo Di Stefano</strong>,
                who can be contacted at{" "}
                <a href="mailto:arte@massimodistefano.com" className="text-[#D4BE96] hover:underline">
                  arte@massimodistefano.com
                </a>.
              </p>
            </section>

            <section>
              <h2 className="text-xl text-foreground font-semibold mt-8 mb-3">2. Data Collected</h2>
              <p>The following personal data is collected through this website:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li><strong className="text-foreground">Contact details:</strong> name, email address and message, voluntarily provided via the contact forms on the site.</li>
                <li><strong className="text-foreground">Browsing data:</strong> technical data collected automatically (IP address, browser type, pages visited) via server logs.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl text-foreground font-semibold mt-8 mb-3">3. Purpose of Processing</h2>
              <p>Data is processed for the following purposes:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Responding to requests for information sent via the contact forms.</li>
                <li>Handling enquiries relating to artworks.</li>
                <li>Ensuring the proper functioning and security of the website.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl text-foreground font-semibold mt-8 mb-3">4. Legal Basis</h2>
              <p>
                Data processing is based on the user&apos;s consent (Art. 6(1)(a) GDPR)
                and on the performance of pre-contractual measures (Art. 6(1)(b) GDPR).
              </p>
            </section>

            <section>
              <h2 className="text-xl text-foreground font-semibold mt-8 mb-3">5. Disclosure to Third Parties</h2>
              <p>
                Data entered in the contact forms is transmitted through the{" "}
                <strong className="text-foreground">Formspree</strong> service (Formspree Inc., USA) for email forwarding.
                Formspree acts as a data processor under the GDPR. For further information,
                please consult the{" "}
                <a href="https://formspree.io/legal/privacy-policy" target="_blank" rel="noopener noreferrer" className="text-[#D4BE96] hover:underline">
                  Formspree Privacy Policy
                </a>.
              </p>
              <p>
                The site uses Google Analytics 4 to analyse visits and page views. Analytics cookies depend on the choice made in the cookie banner. For details about the data collected, see the{" "}
                <a href="https://support.google.com/analytics/answer/11593727" target="_blank" rel="noopener noreferrer" className="text-[#D4BE96] hover:underline">Google Analytics documentation</a>{" "}
                and the{" "}
                <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-[#D4BE96] hover:underline">Google Privacy Policy</a>.
              </p>
              <p>YouTube/Google videos load only on request using privacy-enhanced mode. This mode limits personalization, but loading the player still connects to YouTube/Google. <a href="https://support.google.com/youtube/answer/171780" target="_blank" rel="noopener noreferrer" className="text-[#D4BE96] hover:underline">YouTube</a> · <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-[#D4BE96] hover:underline">Google Privacy Policy</a>.</p>
              <p>
                The site also uses the <strong className="text-foreground">ShinyStat</strong> service (ShinyStat™, Italy)
                for visit counting, independently of the analytics cookie choice. For further information, please consult the{" "}
                <a href="https://www.shinystat.com/it/informativa-privacy.html" target="_blank" rel="noopener noreferrer" className="text-[#D4BE96] hover:underline">
                  ShinyStat Privacy Policy
                </a>.
              </p>
            </section>

            <section>
              <h2 className="text-xl text-foreground font-semibold mt-8 mb-3">6. Data Retention</h2>
              <p>
                Personal data is kept for the time strictly necessary to fulfil
                the purposes for which it was collected and in any case for no longer than 24 months from the last contact.
              </p>
            </section>

            <section>
              <h2 className="text-xl text-foreground font-semibold mt-8 mb-3">7. Rights of the Data Subject</h2>
              <p>Under the GDPR, the user has the right to:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Access their personal data.</li>
                <li>Request rectification or erasure of their data.</li>
                <li>Restrict or object to processing.</li>
                <li>Request data portability.</li>
                <li>Withdraw consent at any time.</li>
                <li>Lodge a complaint with the supervisory authority (Garante per la Protezione dei Dati Personali).</li>
              </ul>
              <p className="mt-2">
                To exercise your rights, please write to{" "}
                <a href="mailto:arte@massimodistefano.com" className="text-[#D4BE96] hover:underline">
                  arte@massimodistefano.com
                </a>.
              </p>
            </section>

            <section>
              <h2 className="text-xl text-foreground font-semibold mt-8 mb-3">8. Cookies</h2>
              <p>
                For information on the use of cookies, please consult our{" "}
                <Link to="/cookie-policy" className="text-[#D4BE96] hover:underline">Cookie Policy</Link>.
              </p>
            </section>
          </div>
        ) : (
          <div className="prose prose-invert prose-sm max-w-none space-y-6 text-muted-foreground leading-relaxed">
            <p className="text-foreground font-medium">
              Ultimo aggiornamento: 26 dicembre 2026
            </p>

            <section>
              <h2 className="text-xl text-foreground font-semibold mt-8 mb-3">1. Titolare del trattamento</h2>
              <p>
                Il titolare del trattamento dei dati è <strong className="text-foreground">Massimo Di Stefano</strong>,
                raggiungibile all'indirizzo email{" "}
                <a href="mailto:arte@massimodistefano.com" className="text-[#D4BE96] hover:underline">
                  arte@massimodistefano.com
                </a>.
              </p>
            </section>

            <section>
              <h2 className="text-xl text-foreground font-semibold mt-8 mb-3">2. Dati raccolti</h2>
              <p>Attraverso questo sito vengono raccolti i seguenti dati personali:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li><strong className="text-foreground">Dati di contatto:</strong> nome, indirizzo email e messaggio, forniti volontariamente tramite i moduli di contatto presenti sul sito.</li>
                <li><strong className="text-foreground">Dati di navigazione:</strong> dati tecnici raccolti automaticamente (indirizzo IP, tipo di browser, pagine visitate) tramite i log del server.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl text-foreground font-semibold mt-8 mb-3">3. Finalità del trattamento</h2>
              <p>I dati vengono trattati per le seguenti finalità:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Rispondere alle richieste di informazioni inviate tramite i moduli di contatto.</li>
                <li>Gestire richieste relative alle opere d'arte.</li>
                <li>Garantire il corretto funzionamento e la sicurezza del sito.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl text-foreground font-semibold mt-8 mb-3">4. Base giuridica</h2>
              <p>
                Il trattamento dei dati si basa sul consenso dell'utente (art. 6, par. 1, lett. a del GDPR)
                e sull'esecuzione di misure precontrattuali (art. 6, par. 1, lett. b del GDPR).
              </p>
            </section>

            <section>
              <h2 className="text-xl text-foreground font-semibold mt-8 mb-3">5. Comunicazione a terzi</h2>
              <p>
                I dati inseriti nei moduli di contatto vengono trasmessi tramite il servizio{" "}
                <strong className="text-foreground">Formspree</strong> (Formspree Inc., USA) per l'inoltro delle email.
                Formspree agisce come responsabile del trattamento ai sensi del GDPR. Per ulteriori informazioni,
                consultare la{" "}
                <a href="https://formspree.io/legal/privacy-policy" target="_blank" rel="noopener noreferrer" className="text-[#D4BE96] hover:underline">
                  Privacy Policy di Formspree
                </a>.
              </p>
              <p>
                Il sito utilizza Google Analytics 4 per analizzare visite e pagine visualizzate. I cookie analitici dipendono dalla scelta effettuata nel banner dei cookie. Per i dettagli sui dati raccolti, consultare la{" "}
                <a href="https://support.google.com/analytics/answer/11593727" target="_blank" rel="noopener noreferrer" className="text-[#D4BE96] hover:underline">documentazione di Google Analytics</a>{" "}
                e la{" "}
                <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-[#D4BE96] hover:underline">Privacy Policy di Google</a>.
              </p>
              <p>I video YouTube/Google vengono caricati solo su richiesta in modalità privacy migliorata. Questa modalità limita la personalizzazione, ma caricare il player stabilisce comunque una connessione con YouTube/Google. <a href="https://support.google.com/youtube/answer/171780" target="_blank" rel="noopener noreferrer" className="text-[#D4BE96] hover:underline">YouTube</a> · <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-[#D4BE96] hover:underline">Google Privacy Policy</a>.</p>
              <p>
                Il sito utilizza inoltre il servizio <strong className="text-foreground">ShinyStat</strong> (ShinyStat™, Italia)
                per il conteggio delle visite, indipendentemente dalla scelta sui cookie analitici. Per ulteriori informazioni, consultare la{" "}
                <a href="https://www.shinystat.com/it/informativa-privacy.html" target="_blank" rel="noopener noreferrer" className="text-[#D4BE96] hover:underline">
                  Privacy Policy di ShinyStat
                </a>.
              </p>
            </section>

            <section>
              <h2 className="text-xl text-foreground font-semibold mt-8 mb-3">6. Conservazione dei dati</h2>
              <p>
                I dati personali vengono conservati per il tempo strettamente necessario a soddisfare
                le finalità per cui sono stati raccolti e comunque non oltre 24 mesi dall'ultimo contatto.
              </p>
            </section>

            <section>
              <h2 className="text-xl text-foreground font-semibold mt-8 mb-3">7. Diritti dell'interessato</h2>
              <p>Ai sensi del GDPR, l'utente ha il diritto di:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Accedere ai propri dati personali.</li>
                <li>Richiedere la rettifica o la cancellazione dei dati.</li>
                <li>Limitare o opporsi al trattamento.</li>
                <li>Richiedere la portabilità dei dati.</li>
                <li>Revocare il consenso in qualsiasi momento.</li>
                <li>Proporre reclamo all'autorità di controllo (Garante per la Protezione dei Dati Personali).</li>
              </ul>
              <p className="mt-2">
                Per esercitare i propri diritti, scrivere a{" "}
                <a href="mailto:arte@massimodistefano.com" className="text-[#D4BE96] hover:underline">
                  arte@massimodistefano.com
                </a>.
              </p>
            </section>

            <section>
              <h2 className="text-xl text-foreground font-semibold mt-8 mb-3">8. Cookie</h2>
              <p>
                Per informazioni sull'uso dei cookie, consultare la nostra{" "}
                <Link to="/cookie-policy" className="text-[#D4BE96] hover:underline">Cookie Policy</Link>.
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

export default PrivacyPolicy;