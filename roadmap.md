# Revisione del 26 dicembre

## Correzioni prima del deploy di Massimo
- [x] Anteprime video reali locali con Play e avviso discreto sotto; player solo al clic.
- [x] Titoli delle miniature non fissi, visibili al passaggio/tocco nelle gallerie e nella selezione.
- [x] Verifica ShinyStat Free: articolo 9 richiede visibilità e codice invariato; nessuna autorizzazione al 35%, badge lasciato invariato.
- [x] Verifica video e titoli desktop/mobile IT/EN e test del player su richiesta.

## Primo passaggio approvato
- [x] Banner cookie IT/EN e Gestisci cookie nei footer e nella Cookie Policy.
- [x] YouTube privacy migliorata e informativa coerente.
- [x] Sitemap, indirizzi www, lingua/locale, sameAs, twitter:image, noindex e pagina 404.
- [x] Titoli mobili, etichette vocali, footer compatti, link legali, etichette contatti e pulsante acquisto.
- [x] Verifica desktop/mobile IT/EN.

## Secondo passaggio approvato
- [x] Alleggerire logo, firma e favicon preservando gli originali: copie PNG per il PDF, per mantenere trasparenza e compatibilità.

## Indirizzi inglesi /en (ramo feature/en-routes-27-dicembre)
- [x] Pagine inglesi sotto /en con le stesse rotte; indirizzi italiani invariati; web.config non toccato.
- [x] Lingua decisa dall'indirizzo; il tasto IT/EN porta alla stessa pagina nell'altra lingua.
- [x] canonical e hreflang (it, en, x-default) su ogni pagina indicizzabile; titoli inglesi per Home, gallerie, schede opera e Contatti.
- [x] Sitemap: righe italiane invariate, indirizzi /en aggiunti in coda; script di generazione allineato.
- [ ] Controllo di Massimo in locale sul ramo, poi unione a main e deploy manuale da Actions (a cura di Massimo).

## In attesa / esclusi
- Copertine Archive: Massimo deve scegliere le fotografie; indicare dove collegarle.
- Cache web.config: valutazione separata, nessuna modifica al file o al deploy.
- Appunti legali: revisione del commercialista/legale; lasciarli visibili.
- ShinyStat: mantenere caricamento e badge; conformità/opacità da verificare nelle condizioni ufficiali.
- Posta Aruba SPF/DKIM: rimandata; non cambiare Formspree.
- Caselle senza foto, Download blu, IN ARRIVO, Micro-Ecosistemi: invariati.

## Esito / limiti verificati
- Test automatici: consenso, video su richiesta/revoca, grammature; browser IT/EN desktop/mobile; PDF con logo, QR e firma.
- Metadati delle pagine aggiornati nell'app; il documento HTML iniziale è unico. Indirizzi /en/, hreflang e metadati specifici leggibili senza JavaScript restano da progettare separatamente.
- Avvisi preesistenti fullPage sulla licenza e fetchPriority rilevati nella Home; nessuna modifica non autorizzata.
- Fotografie mancanti in anteprima: fuori ambito, originali e dati Excel invariati.
- Nessun invio email reale o deploy Aruba eseguito.
- Copertine: salvare in public/images/archive/; aggiungere cover: "/images/archive/nome-file.webp" alla card corrispondente in src/pages/Archive.tsx. Collegamento cover già predisposto.
