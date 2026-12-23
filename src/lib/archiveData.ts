/**
 * ============================================================
 *  ARCHIVIO – Dati centralizzati
 * ============================================================
 *  Questo è l'UNICO file da modificare per gestire i contenuti
 *  della sezione Archive del sito.
 *
 *  Struttura cartelle immagini consigliata:
 *    public/archive/exhibitions/{id}/
 *    public/archive/projects/{id}/
 *    public/archive/materials/
 *    public/archive/texts/
 *
 *  Video: basta l'ID di YouTube (es. "x9ZMeR7e4MU")
 *
 *  Regola d'oro: campi vuoti = niente puntino / niente card.
 *  Il sito si adatta automaticamente ai contenuti presenti.
 * ============================================================
 */

// ─── Tipi ────────────────────────────────────────────────────

/** Contenuto multimediale generico usato in popup editoriali e materiali timeline. */
export interface MediaItem {
  type: "image" | "video" | "youtube" | "pdf" | "doc" | "link" | "text";
  src?: string;
  youtubeId?: string;
  title?: string;
  description?: string;
  /** Testo lungo (per type "text"). Supporta markdown semplice. */
  content?: string;
  thumbnail?: string;
  fileSize?: string;
}

export interface Exhibition {
  id: string;
  title: string;
  year: string;
  location: string;
  description: string;
  images: string[];
  catalogPdf?: string;
  published?: boolean;
}

export interface ArchiveVideo {
  id: string;
  title: string;
  titleEn?: string;
  category: string;
  categoryEn?: string;
  description: string;
  descriptionEn?: string;
  youtubeId: string;
  published?: boolean;
}

export interface DownloadMaterial {
  id: string;
  title: string;
  titleEn?: string;
  description: string;
  descriptionEn?: string;
  /** Percorso file in public/, es. "/downloads/catalogo.pdf" */
  file: string;
  fileEn?: string;
  size: string;
  sizeEn?: string;
  type: string;
}

/**
 * Critica editoriale.
 * - `body` è il testo lungo (markdown semplice: paragrafi separati da riga vuota,
 *   *corsivo* con asterischi, **grassetto** con doppi asterischi).
 * - `materials` è opzionale: se contiene almeno 1 elemento, vengono mostrati
 *   nel popup sotto al testo.
 */
export interface Criticism {
  id: string;
  slug: string;
  title: string;
  titleEn?: string;
  author: string;
  authorEn?: string;
  year?: string;
  excerpt: string;
  excerptEn?: string;
  body: string;
  bodyEn?: string;
  coverImage?: string;
  materials?: MediaItem[];
  published?: boolean;
}

/** Voce della timeline "Percorso Espositivo". */
export interface TimelineEntry {
  /** ID stabile univoco usato per ancora/popup. */
  id: string;
  /** Testo della voce (singola riga, può contenere virgola, virgolette). */
  text: string;
  textEn?: string;
  /** Nota in seconda riga (es. curatori, dettagli). */
  note?: string;
  noteEn?: string;
  /** Materiali extra: se presenti, mostra il puntino pulsante. */
  materials?: MediaItem[];
}

export interface TimelineYear {
  year: string;
  entries: TimelineEntry[];
}

export interface OtherProject {
  id: string;
  slug: string;
  title: string;
  titleEn?: string;
  category: string;
  categoryEn?: string;
  description: string;
  descriptionEn?: string;
  media: MediaItem[];
  longDescription?: string;
  tags: string[];
  layout?: "grid" | "masonry" | "list";
  published?: boolean;
}

// ─── Dati ────────────────────────────────────────────────────

/**
 * MOSTRE — griglia interna /archive/mostre.
 * Card iniziale: "Percorso Espositivo" (timeline).
 * Aggiungi qui future card mostra (cataloghi singoli, eventi dedicati, ecc.).
 */
export const exhibitions: Exhibition[] = [];

/**
 * VIDEO
 */
export const videos: ArchiveVideo[] = [
  {
    id: "1",
    title: "Massimo Di Stefano, Viaggio nell'inconscio 1",
    titleEn: 'Massimo Di Stefano, "Journey into the Unconscious 1"',
    category: "Arte",
    categoryEn: "Art",
    description: "Esplorazione artistica del subconscio attraverso la pittura",
    descriptionEn: "Artistic exploration of the subconscious through painting",
    youtubeId: "x9ZMeR7e4MU",
    published: true,
  },
  {
    id: "2",
    title: "Massimo Di Stefano, Viaggio nell'inconscio 2",
    titleEn: 'Massimo Di Stefano, "Journey into the Unconscious 2"',
    category: "Arte",
    categoryEn: "Art",
    description: "Seconda parte del viaggio nell'arte interiore",
    descriptionEn: "Second part of the journey into inner art",
    youtubeId: "_T-mymcG4sw",
    published: true,
  },
];

/**
 * MATERIALI SCARICABILI
 * Carica i file in public/downloads/
 */
export const downloads: DownloadMaterial[] = [
  {
    id: "1",
    title: "Catalogo Opere HD",
    titleEn: "Artworks Catalogue HD",
    description: "Catalogo completo in alta risoluzione",
    descriptionEn: "Complete high-resolution catalogue",
    file: "/downloads/catalogo-massimo-di-stefano-hd.pdf",
    fileEn: "/downloads/catalogo-massimo-di-stefano-hd-en.pdf",
    size: "15,8 MB",
    sizeEn: "15.8 MB",
    type: "PDF",
  },
  {
    id: "2",
    title: "Catalogo Opere Light",
    titleEn: "Artworks Catalogue Light",
    description: "Versione leggera per navigazione veloce",
    descriptionEn: "Lightweight version for fast browsing",
    file: "/downloads/catalogo-massimo-di-stefano-light.pdf",
    fileEn: "/downloads/catalogo-massimo-di-stefano-light-en.pdf",
    size: "3,64 MB",
    sizeEn: "3.63 MB",
    type: "PDF",
  },
];

/**
 * CRITICHE — griglia /archive/critiche, espandibile.
 * Per aggiungere una nuova critica, basta aggiungere un oggetto a questo array.
 * Il sistema crea automaticamente card + rotta /archive/critiche/{slug}.
 */
export const criticisms: Criticism[] = [
  {
    id: "1",
    slug: "critica-andrea-domenico-taricco",
    title: "Critica dott. Andrea Domenico Taricco",
    titleEn: "Critical text by Dr Andrea Domenico Taricco",
    author: "dott. Andrea Domenico Taricco",
    authorEn: "Dr Andrea Domenico Taricco",
    excerpt:
      "Psicocreativismo siderale: Di Stefano attraversa il creato e lo congela matericamente, traducendo la materia in spirito.",
    excerptEn:
      "Sidereal psycho-creativism: Di Stefano crosses creation and freezes it materially, translating matter into spirit.",
    published: true,
    body: `## Psicocreativismo siderale

*Massimo Di Stefano*

> "Angelo Nithael: Signore dell'equilibrio perfetto. Bellezza abbagliante. Armonia che si riversa sul Creato. Tocca, o Eterno, il mio corpo malato e fa di Me l'ago fedele della tua bilancia"
>
> *Tratto da: Preghiere agli Angeli. Haziel con Anna Alba*

Quando pensiamo ad un artista della contemporaneità immaginiamo sicuramente ad un intellettuale insofferente chiuso nel proprio studio ad affogare le proprie frustrazioni in proiezioni pittoriche dettate dal caso. Macchie di colore sul pavimento, sugli abiti e sul supporto ridotto a contenitore razionale di tutto ciò che è stato dettato dall'impeto involontario di una ferocia latente. I figli del secolo breve hanno ereditato questa rabbia. Hanno assorbito l'incubo della devastazione nucleare in cui le differenze razziali hanno imploso lo spirito del mondo riducendolo a vittima sacrificale sugli altari dell'anima.

Non è il caso di Massimo Di Stefano. Artista eclettico, intenso, profondo. Lui attraversa il creato e lo congela matericamente dilatandolo sul supporto. Figlio della tradizione creativa novecentesca ha ampliato ed approfondito mediante la propria esperienza il suo gusto estetico sino ad approdare in una sorta di terra di nessuno ove la logica e la fantasia convivono in un unicum indefinito in cui solo lo spirito trova rifugio.

Guarda, osserva, vede. Si cala nelle atmosfere dettate dal mondo circostante e le traduce in arte restituendocele dilatate mediante una sensibilità fuori dal comune. Di Stefano è un artista *sui generis*. Possiede un grado di umanità dettata da una sensibilità finissima. Mediante la materia e l'assidua ricerca tecnica congela gli elementi ed in essi, infatti, ritrova l'anima del mondo: il cuore profondo delle cose.

Mentre il mondo è in lotta ed i popoli scatenano inferni di potere, Di Stefano elabora viaggi siderali atti a purificare la vanità d'un mondo globalizzato che gradualmente sta perdendo il senso profondo delle cose, dei sentimenti reciproci e della bellezza.

In Lui vive questa gioia o speranza, anche se implode a tratti in sé stessa sino a perdere il nesso con le aspettative.

Questo non deve scoraggiarlo, anzi, deve spronarlo a cercare ancora e farci viaggiare nei suoi mondi sommersi. Sommersi perché decantano scientificamente la Natura circostante sondandola in particelle strutturali sino all'origine archetipica ed a sub-unità che ricercano la grandezza di un Dio lontano perché sconosciuto a noi tutti ma presente in essenza. "Dentro…." dice l'artista: "…dentro le cose è contenuta una presenza universale che guida il corso degli eventi.". Ed aggiunge mentre gli occhi brillano di un candore disarmante: "…una forza misteriosa che ha donato al Cosmo la vita e continuerà a trasmetterla attraverso le cose, oltre qualsiasi superstizione".

Lui stesso è l'angelo che dona al mondo la sua purezza e la immola in opere senza tempo. Opere che sicuramente sopravvivranno alle leggi estetiche della contemporaneità e che verranno lette attraverso codici culturali delle epoche di riferimento. Ma i gradi di ricezione sono fugaci. Queste opere sono eterne e manterranno sempre le matrici ideali che l'artista ha infuso cromaticamente sui supporti derivando formulazioni archetipiche universali.

Pensiamo a *"Pensieri in evoluzione"* (2014), una tecnica mista su polistirene in cui sembra dilatare le possibilità neuronali in slanci passionali di colore che diviene via via in forme direzionali. Stesse considerazioni valide per *"Tempesta emotiva"* (2013) o *"Nelle profondità del subconscio"* (2014), opere in cui i pensieri prendono forma ed i colori indagano simbolicamente la natura di queste proiezioni interiori.

È da qui che tutto parte. La mente diviene la sede entropica di una forza smisurata ed incommensurabile. *"Ancient traces"* (2014) così come *"Dancing in the limbic world"* (2012), costituiscono uno slancio verso il mondo superiore, quasi come se la mente fosse interconnessa ad una rete cosmica di energia pura. La ratio si eleva ad un grado di spiritualità cosmica ed il viaggio ha inizio.

Pensiamo a *"Dentro il tempo"* (2011) una tecnica mista realizzata su pannello di legno, in cui interconnette i pensieri al tempo esteriore, generatore dello spazio e delle forme circoscritte da uno stato momentaneo della materia. Discorso comparabile ad un'altra opera metafisica come *"Le pieghe dell'anima"* (2011), una tecnica mista su tavola in cui il tempo si congela ed il corpo diviene sintesi perfetta d'un discorso superiore. *"Before the creation"* (2014) così come *"Inside the heart"* (2012), guarda in superficie con gli occhi interiori di un viaggiatore siderale ed attraversa il macrocosmo in *"Unforgettable dream"* (2014) così come in *"Bassa marea"* (2012) fino a capolavori indiscussi come *"Before the creation"* (2014), quando il miracolo della vita così come noi la concepiamo in questo stadio, non era ancora stata concepita.

*"Cosmic skin"* (2010) attraversa oramai le galassie uniformate ad un manto antropomorfico in cui vita e morte, superficie e profondità, luce e tenebra, si amalgamano concettualmente in un divenire assoluto.

La sintesi perfetta di questo viaggio sinaptico tra il micro ed il macro, tra lo spirito e la materia è rappresentato dal capolavoro intitolato *"Geoembrione"* (2011), anche questo realizzato a tecnica mista su polistirene. Un semplice corpuscolo sub-atomico viene isolato pittoricamente in una provetta espressiva, ma sondandolo con lo sguardo possiamo verificarne la potenza evocativa sino a comprenderne l'unicità compositiva. All'interno dell'agglomerato cromatico possiamo distinguere pianeti, stelle, galassie strutturate in formazioni materiche quasi indistinte dall'uniformità denotativa. Il mondo, l'universo intero e la vastità di cui facciamo parte vengono così racchiusi in un micro-organismo. Il miracolo della forma, della mente e delle cose esistenti convertono la materia in spirito. Ed è questo il processo che contraddistingue Di Stefano dagli altri artisti. È proprio attraverso la sua capacità di descriverci la materia che ci consente di attraversare lo spirito e di vederlo mediante il flusso cromatico organizzato sui supporti che utilizza.

Caratteristiche non solo evidenti mediante la pittura ma anche mediante l'ausilio della Grafica Digitale. Se la pittura è lo strumento ideale per solcare lo spazio siderale sino a scovarne le pieghe effimere, la grafica digitale ne impressiona l'essenza sublimata. Pensiamo a *"Fragment of tears"* od ai caleidoscopici universi di *"La vita…come un sogno"* od alle mirabolanti astrazioni intitolate *"La fine e l'inizio sono la stessa cosa"* sino a *"Costruttivismo decostruttivo"*. *"Soul's explosion"* ci racconta delle meraviglie del cosmo che irradiano le galassie esattamente come i sentimenti vivono nel nostro cuore. *"Your eye"* è l'immagine dilatata di un occhio umano che, come un mondo lontano agisce seguendo gli impulsi della natura. Ed il viaggio continua attraverso mondi sconosciuti come *"From a different space"* così come *"L'anima in tumulto"* sino a *"Creation"*.

E potremmo continuare con centinaia e centinaia di opere che per una via o per l'altra, per un'emozione o per un semplice slancio d'una mente ricercatrice, trasforma la materia manipolandola in un'opera senza tempo. Massimo Di Stefano è un artista psicocreativista figlio del virtualesimo per il fatto di convertire i gradi del realismo astratto precedente ad una ricerca interiore non mirata alla descrizione di ciò che è fuori di noi ma di ciò che è dentro. La sua analisi introspettiva si interconnette al tutto ritrovando nella ragione i misteri dello spirito, nei paradossi della materia la totalità dell'anima e nel cosmo infinito la grandezza dell'Ego. Parliamo di un ego smisurato capace di recepire in una foglia la vastità di Dio.

In questo senso la sua è un'arte siderale che attraversa la vastità dell'Ente di riferimento, attraversando sé stesso mediante una sensibilità fuori dal comune.

Queste le premesse per un'arte cosciente, matura ed indirizzata a tutti coloro che oltre agli occhi sono in grado di vedere con il loro cuore.`,
    bodyEn: `## Sidereal psycho-creativism

*Massimo Di Stefano*

> "Angel Nithael: Lord of perfect balance. Dazzling beauty. Harmony that pours over Creation. Touch, O Eternal One, my ailing body and make of Me the faithful needle of your scales"
>
> *From: Preghiere agli Angeli. Haziel with Anna Alba*

When we think of a contemporary artist, we surely picture a restless intellectual shut away in his studio, drowning his frustrations in pictorial projections dictated by chance. Stains of colour on the floor, on his clothes and on the support, reduced to a rational container for everything dictated by the involuntary impetus of a latent ferocity. The children of the short century have inherited this anger. They have absorbed the nightmare of nuclear devastation, in which racial differences imploded the spirit of the world, reducing it to a sacrificial victim on the altars of the soul.

That is not the case with Massimo Di Stefano. An eclectic, intense, profound artist. He crosses creation and freezes it materially, dilating it upon the support. A son of the twentieth-century creative tradition, through his own experience he has broadened and deepened his aesthetic taste until arriving at a sort of no man's land where logic and fantasy coexist in an undefined *unicum* in which only the spirit finds refuge.

He looks, observes, sees. He immerses himself in the atmospheres dictated by the surrounding world and translates them into art, giving them back to us dilated through a sensitivity out of the ordinary. Di Stefano is an artist *sui generis*. He possesses a degree of humanity dictated by an extremely fine sensitivity. Through matter and assiduous technical research he freezes the elements and in them, indeed, he rediscovers the soul of the world: the deep heart of things.

While the world is in struggle and peoples unleash infernos of power, Di Stefano elaborates sidereal journeys meant to purify the vanity of a globalised world that is gradually losing the deep sense of things, of reciprocal feelings and of beauty.

In Him lives this joy, or hope, even if at times it implodes within itself to the point of losing its connection with expectations.

This must not discourage him; on the contrary, it must spur him to keep searching and to make us travel through his submerged worlds. Submerged because they scientifically decant surrounding Nature, probing it in structural particles down to its archetypal origin and to sub-units that seek the greatness of a distant God, distant because unknown to us all yet present in essence. "Inside…." says the artist: "…inside things there is contained a universal presence that guides the course of events." And he adds, while his eyes shine with a disarming candour: "…a mysterious force that has given life to the Cosmos and will continue to transmit it through things, beyond any superstition".

He himself is the angel who gives the world his purity and immolates it in timeless works. Works that will surely survive the aesthetic laws of contemporaneity and will be read through the cultural codes of their respective epochs. But the degrees of reception are fleeting. These works are eternal and will always preserve the ideal matrices that the artist has infused chromatically upon his supports, deriving universal archetypal formulations.

Let us think of *"Pensieri in evoluzione"* (2014), a mixed media on polystyrene in which he seems to dilate neuronal possibilities in passionate outbursts of colour that gradually become directional forms. The same considerations hold for *"Tempesta emotiva"* (2013) or *"Nelle profondità del subconscio"* (2014), works in which thoughts take shape and colours symbolically investigate the nature of these inner projections.

It is from here that everything begins. The mind becomes the entropic seat of an immeasurable, incommensurable force. *"Ancient traces"* (2014), like *"Dancing in the limbic world"* (2012), constitute a thrust towards the higher world, almost as if the mind were interconnected with a cosmic network of pure energy. Reason rises to a degree of cosmic spirituality and the journey begins.

Let us think of *"Dentro il tempo"* (2011), a mixed media made on a wooden panel, in which he interconnects thoughts with external time, generator of space and of forms circumscribed by a momentary state of matter. A comparable discourse applies to another metaphysical work such as *"Le pieghe dell'anima"* (2011), a mixed media on board in which time freezes and the body becomes the perfect synthesis of a higher discourse. *"Before the creation"* (2014), like *"Inside the heart"* (2012), looks at the surface with the inner eyes of a sidereal traveller and crosses the macrocosm in *"Unforgettable dream"* (2014) as in *"Bassa marea"* (2012), up to undisputed masterpieces such as *"Before the creation"* (2014), when the miracle of life as we conceive it at this stage had not yet been conceived.

*"Cosmic skin"* (2010) by now crosses galaxies made uniform into an anthropomorphic mantle in which life and death, surface and depth, light and darkness, blend conceptually in an absolute becoming.

The perfect synthesis of this synaptic journey between the micro and the macro, between spirit and matter, is represented by the masterpiece entitled *"Geoembrione"* (2011), also made in mixed media on polystyrene. A simple sub-atomic corpuscle is pictorially isolated in an expressive test tube, but probing it with our gaze we can verify its evocative power until we grasp its compositional uniqueness. Within the chromatic agglomerate we can distinguish planets, stars, galaxies structured in material formations almost indistinct from denotative uniformity. The world, the entire universe and the vastness of which we are part are thus enclosed in a micro-organism. The miracle of form, of mind and of existing things converts matter into spirit. And this is the process that distinguishes Di Stefano from other artists. It is precisely through his capacity to describe matter to us that he allows us to cross spirit and to see it through the chromatic flow organised on the supports he uses.

Characteristics evident not only through painting but also through the aid of Digital Graphics. If painting is the ideal instrument for ploughing sidereal space until uncovering its ephemeral folds, digital graphics impresses its sublimated essence. Let us think of *"Fragment of tears"* or the kaleidoscopic universes of *"La vita…come un sogno"*, or the wondrous abstractions entitled *"La fine e l'inizio sono la stessa cosa"* through to *"Costruttivismo decostruttivo"*. *"Soul's explosion"* tells us of the wonders of the cosmos that irradiate the galaxies exactly as feelings live in our heart. *"Your eye"* is the dilated image of a human eye which, like a distant world, acts following the impulses of nature. And the journey continues through unknown worlds such as *"From a different space"* and *"L'anima in tumulto"* through to *"Creation"*.

And we could go on with hundreds and hundreds of works which, by one path or another, through an emotion or through the simple thrust of a searching mind, transform matter, manipulating it into a timeless work. Massimo Di Stefano is a psycho-creativist artist, a son of virtualism, in that he converts the degrees of earlier abstract realism into an inner research aimed not at describing what is outside us but what is inside. His introspective analysis interconnects with the whole, rediscovering in reason the mysteries of the spirit, in the paradoxes of matter the totality of the soul, and in the infinite cosmos the greatness of the Ego. We speak of an immeasurable ego capable of receiving in a leaf the vastness of God.

In this sense his is a sidereal art that crosses the vastness of the reference Entity, crossing itself through a sensitivity out of the ordinary.

These are the premises for a conscious, mature art, addressed to all those who, beyond their eyes, are able to see with their heart.`,
  },
  {
    id: "2",
    slug: "critica-oxan-clounout",
    title: "Critica Oxan Clounout",
    titleEn: "Critical text by Oxan Clounout",
    author: "dott. Carmine Ciccarini — artista e critico d'arte su ArteIn, con lo pseudonimo di Oxan Clounout",
    authorEn: "Dr Carmine Ciccarini — artist and art critic for ArteIn, under the pseudonym Oxan Clounout",
    excerpt:
      "Il sentimento umano può essere rappresentato senza necessariamente ricorrere ad immagini o composizioni strutturate…",
    excerptEn:
      "Human feeling can be represented without necessarily resorting to images or structured compositions…",
    published: true,
    body: `## Testo critico

*a cura del dott. Carmine Ciccarini — artista e critico d'arte su ArteIn, con lo pseudonimo di Oxan Clounout*

Il sentimento umano può essere rappresentato senza necessariamente ricorrere ad immagini o composizioni strutturate e può fare a meno di una manifestazione palese, immediata che spesso solo i critici meno provetti pretendono di trovare.

Massimo Di Stefano, che all'approccio sembra un artista astratto, in realtà esprime molto più di quanto l'occhio al primo impatto riesca a cogliere.

Se osserviamo in "toto" la sua produzione artistica, dalla pittura all'arte digitale ed alla fotografia, ci accorgiamo che molte espressioni che Di Stefano veicola anche attraverso l'uso duttile di materiali poveri, di primo acchito refrattari al lirismo, hanno una poeticità estrema anche se richiede all'osservatore di muoversi al di fuori dei normali schemi critici.

Così si percepisce il cordone ombelicale che lega l'artista abruzzese alle avanguardie italiane ed europee: evidente il senso di concetto spaziale di Fontana, ma anche una certa affinità con il gruppo Cobra, in particolare con Karel Appel e Jorn, specie nei suoi lavori più materici in cui l'uso della vernice si lega agli smalti e, spesso, a toni forti ipercromatici; la terza dimensione che talora si apprezza in certe sue opere evoca i lavori del gruppo Azimuth, quelli creati con smalti e gesso diversamente dosati a formare un reale concetto spaziale, molto vicini anche alle espressioni tanto care ad un altro grandissimo artista di nome Anselm Kiefer; nelle sue opere digitali, concepite nel binomio espressione visiva ed espressione musicale ossessiva e ripetitiva, si intuiscono i concetti elaborati da un giovane e talentuoso artista americano, Cory Arcangel, seppure rielaborati in modo assolutamente personale.

Non è certo intenzione di Di Stefano citare tali autori: egli possiede una tecnica spesso intuitiva ed a volte selvaggia, una insita capacità di essere medium di profondi e nascosti sentimenti dell'uomo, attinti negli archetipi dell'inconscio collettivo che travalica e supera l'estetica fine a se stessa.

Di Stefano si muove in un campo sottile, sospeso in una forma di dicotomia psicologica, un efficace incontro tra razionalità e "follia".

Le opere pittoriche e fotografiche di Di Stefano manifestano una urgenza spasmodica e feroce di trasmettere sentimenti sofferti, propria di colui che si muove in una sorta di trance ispirata; egli è alchimista e demiurgo di verità talvolta solo intuite dallo stesso autore.

Da questo intimo contrasto nascono le sue creazioni, senza dubbio originali in certi aspetti, le quali, ancorché vi si rinvenga un comune denominatore artistico, lasciano prefigurare una personalissima evoluzione che si sintetizzerà in pura innovazione.

Ci colpisce profondamente questo artista che nei suoi lavori esprime un senso di libertà raro ed una spiccata, istintiva capacità elaborativa.

Il cinetismo, il concetto spaziale, il monocromatismo di certe opere e il policromatismo di altre, coniugate al senso cinetico, non rappresentano la citazione estetica di correnti artistiche ma sono proprie dell'artista, espressione inconscia di una sua intelligente e personale ricerca di un'arte nuova nei meandri di uno spirito colto ed irrequieto.

*Oxan Clounout — critico d'arte su ArteIn*`,
    bodyEn: `## Critical text

*by Dr Carmine Ciccarini — artist and art critic for ArteIn, under the pseudonym Oxan Clounout*

Human feeling can be represented without necessarily resorting to images or structured compositions, and can do without a manifest, immediate expression that often only the least experienced critics demand to find.

Massimo Di Stefano, who at first approach seems an abstract artist, in reality expresses far more than the eye at first impact manages to grasp.

If we observe his artistic production as a whole, from painting to digital art and photography, we realise that many expressions Di Stefano conveys, also through the ductile use of poor materials, at first sight refractory to lyricism, possess an extreme poetic quality, even if they require the observer to move outside normal critical schemes.

Thus one perceives the umbilical cord linking the Abruzzese artist to the Italian and European avant-gardes: evident is the sense of Fontana's spatial concept, but also a certain affinity with the Cobra group, in particular with Karel Appel and Jorn, especially in his more material works in which the use of paint is bound to enamels and, often, to strong hyperchromatic tones; the third dimension sometimes appreciated in certain of his works evokes the works of the Azimuth group, those created with enamels and plaster variously dosed to form a real spatial concept, very close also to the expressions so dear to another very great artist by the name of Anselm Kiefer; in his digital works, conceived in the pairing of visual expression and obsessive, repetitive musical expression, one intuits the concepts elaborated by a young and talented American artist, Cory Arcangel, albeit reworked in an absolutely personal way.

It is certainly not Di Stefano's intention to cite such authors: he possesses a technique that is often intuitive and at times wild, an innate capacity to be a medium of profound, hidden human feelings, drawn from the archetypes of the collective unconscious, which transcends and surpasses aesthetics as an end in itself.

Di Stefano moves in a subtle field, suspended in a form of psychological dichotomy, an effective encounter between rationality and "madness".

Di Stefano's pictorial and photographic works manifest a spasmodic, ferocious urgency to transmit suffered feelings, proper to one who moves in a sort of inspired trance; he is an alchemist and demiurge of truths at times only intuited by the author himself.

From this intimate contrast his creations are born, undoubtedly original in certain aspects, which, although a common artistic denominator can be found in them, let us foresee a highly personal evolution that will be synthesised in pure innovation.

This artist strikes us deeply, expressing in his works a rare sense of freedom and a marked, instinctive elaborative capacity.

Kinetism, the spatial concept, the monochromatism of certain works and the polychromatism of others, combined with the kinetic sense, do not represent the aesthetic citation of artistic currents but belong to the artist himself, the unconscious expression of his intelligent, personal search for a new art in the meanders of a cultured, restless spirit.

*Oxan Clounout — art critic for ArteIn*`,
  },
  {
    id: "3",
    slug: "critica-luciano-lepri",
    title: "Critica dott. Luciano Lepri",
    titleEn: "Critical text by Dr Luciano Lepri",
    author: "dott. Luciano Lepri — critico d'arte e giornalista",
    authorEn: "Dr Luciano Lepri — art critic and journalist",
    excerpt:
      "Una pittura di sperimentazione nei materiali, nelle tecniche, nei supporti: immersioni in mondi scomparsi o futuristiche visioni di mondi lontani.",
    excerptEn:
      "A painting of experimentation in materials, techniques and supports: immersions in vanished worlds or futuristic visions of distant worlds.",
    published: true,
    body: `## Massimo Di Stefano

*a cura del dott. Luciano Lepri — critico d'arte e giornalista*

La sua è una pittura di sperimentazione sia nei materiali, che nelle tecniche, che nei supporti; sperimentazione che porta a risultati di interessante livello formale e contenutistico, dove nella ricerca ispirata a suggestioni astratto-informali è dato cogliere una particolare attenzione per i materiali che vanno a determinare le immagini ed il loro collocarsi nella spazialità del quadro con soggetti che diventano simboliche presenze di sicura presa ed effetto, al punto che la felice vena creativa ed immaginifica ed il misterioso formarsi dell'immagine costituisce l'effetto più rilevante delle composizioni che appaiono come immersioni in mondi scomparsi o futuristiche visioni di mondi lontani e ignoti.

*Luciano Lepri — critico d'arte e giornalista*`,
    bodyEn: `## Massimo Di Stefano

*by Dr Luciano Lepri — art critic and journalist*

His is a painting of experimentation in materials, in techniques and in supports alike; experimentation that leads to results of an interesting formal and content level, where in research inspired by abstract-informal suggestions one can grasp a particular attention to the materials that determine the images and their placement in the spatiality of the picture, with subjects that become symbolic presences of sure grip and effect, to the point that the felicitous creative and imaginative vein and the mysterious forming of the image constitute the most relevant effect of compositions that appear as immersions in vanished worlds or futuristic visions of distant, unknown worlds.

*Luciano Lepri — art critic and journalist*`,
  },
  {
    id: "4",
    slug: "dicono-di-me",
    title: "Dicono di me",
    titleEn: "What they say about me",
    author: "Voci, lettere, testimonianze",
    authorEn: "Voices, letters and testimonials",
    excerpt:
      "Raccolta di pensieri, lettere e testimonianze di critici, artisti, collezionisti, follower e amici.",
    excerptEn:
      "A collection of thoughts, letters and testimonials from critics, artists, collectors, followers and friends.",
    published: true,
    body: `## Dicono di me

> "La grandezza estetica di questo Genio Visionario è dettata dalla capacità di vedere oltre il velo delle apparenze, riscoprendo ciò che è celato dietro la fitta coltre della materia. Attraverso l'atto di vedere, fissare e congelare l'esistente lo purifica riportando in superficie l'anima."
>
> — **Dott. Andrea Domenico Taricco** — critico d'arte

> "Grande artista!! Poesia e luce insieme… passione e inconscio si incrociano in immagini rapide e concrete… Raccontano di te e del tuo intimo… Congratulazioni!!"
>
> — **Nino Sanna** — follower, Roma

> "Le opere di Massimo Di Stefano non solo denotano la padronanza del mezzo espressivo, ma suscitano emozioni a livello quasi subliminale."
>
> — **Michele Spirito** — Università di Napoli "Federico II"

> "Le sue opere sono estremamente belle e interessanti. Ci fanno vedere un aspetto diverso di questa realtà. Ci portano in una diversa dimensione."
>
> — **Marisa Maffei** — Accademia di Belle Arti di Ferrara

> "Exquisite works. Inspiring and inspired, soulful art."
>
> — **Liz Crock** — follower, Melbourne

> "Artista poliedrico e vulcano di idee. Dai quadri al digitale alle foto. Sensazionali! Grandissimo!"
>
> — **Valterio Crecchia** — follower, Pescara

> "Bellissime opere, sono rimasto meravigliato delle emozioni che hanno trasmesso!!!"
>
> — **Nik Deli** — follower, Roma

> "Lavori incredibili, da cui traspare tecnica e passione. E quando riescono a viaggiare insieme, il connubio è perfetto!!!"
>
> — **Michele Berlot** — artista, Firenze

> "I quadri di Massimo Di Stefano sono molto significativi, perché ci mette la propria anima. Respirano la spiritualità, l'Universo verso di noi…"
>
> — **Dominika Suchá Matano** — cliente, Perugia

> "Foto che sembrano dipinti e dipinti che sembrano foto! L'arte non ha limiti e la bellezza si può esprimere in infiniti modi. Complimenti."
>
> — **Vincenzo Basile** — follower

> "Bello stile, originale evocativo… a volte onirico. Tra sogno e realtà. Bravo, non c'è che dire…"
>
> — **Laura Lauretta** — follower

> "Le foto sono fantastiche tra il sogno e il futuro. Anche nei quadri si vede connubio fra sogno e realtà. L'opera d'arte come la intende Nietzsche."
>
> — **Carmine Ciccarini** — artista e critico d'arte

> "Massimo, your works go in the depth of the soul. You really are able to seize the transient moment!"
>
> — **Dott. Franco Bascietto** — La Sapienza

> "A marvelous compromise among modern graphics and expressionism. I like it so much."
>
> — **Pietro Piezaroth** — follower

> "Massimo Di Stefano creates works that capture the feeling at that moment in time — emotional."
>
> — **Bylocalartist.com**

> "Massimo Di Stefano gives voice to the need of nature of human beings, his camera looks for elements of life: fire, water, air, earth and represents them with pictures full of deep realism."
>
> — **Mauro Di Carlo** — cliente e collezionista d'arte

> "Sono Anna Soricaro, direttrice della Fondazione Giuseppe De Nittis di Barletta. Ho avuto modo di visionare alcuni suoi lavori su internet, studiare il suo sito e apprezzare la sua ricerca. Mi permetto di scriverle per complimentarmi per quella verve che ho letto in tutta la sua produzione così poliedrica, intrisa di pittura, fotografia, digital art. Ho studiato a lungo la produzione pittorica e sono colpita dalla gran classe che riesce ad affidare ad ogni opera. L'apporto della materia, sperimentazione e ricerca insieme, contribuisce ad una resa finale ricolma di carattere e determinazione, come ben si nota in opere 'Balance', 'Addensamento anima ore 4.00', 'Coscienza', 'Gesù', 'Ghosts', in cui colore e materia ben si combinano per soluzioni di grande spessore. Non sono riuscita a vedere le sue t-shirt, mentre ritengo intrigante la sua digital art. La sua arte è pregevole; mi piacerebbe per questo parlarle e proporle una collaborazione con il nostro staff."
>
> — **Anna Soricaro** — direttrice, Fondazione Giuseppe De Nittis, Barletta

> "I quadri tuoi papà sono fatti con tanta passione."
>
> — **Francy Disty**

> "Buongiorno Massimo, piacere di conoscerla! Sono Miriam Aquino, una sua concittadina. Mi sono imbattuta casualmente nei suoi lavori e ci tenevo a farle tanti complimenti, sono splendidi! Sono una fan (assolutamente amatoriale) dei quadri astratti e nei suoi ho trovato la giusta misura. Stupende le tecniche con le quali 'esce' dalla tela lasciando agli elementi vita propria… ho un debole per due in particolare, ma sono meravigliosi tutti! Business plan familiare permettendo, spero di diventare presto sua acquirente! Grazie per il suo gusto artistico nel quale mi sono totalmente rispecchiata! Un saluto, a presto!"
>
> — **Miriam Aquino** — follower`,
    bodyEn: `## What they say about me

> "The aesthetic greatness of this Visionary Genius is dictated by the capacity to see beyond the veil of appearances, rediscovering what is hidden behind the dense shroud of matter. Through the act of seeing, fixing and freezing what exists, he purifies it, bringing the soul back to the surface."
>
> — **Dr Andrea Domenico Taricco** — art critic

> "Great artist!! Poetry and light together… passion and the unconscious intersect in rapid, concrete images… They tell of you and of your inner self… Congratulations!!"
>
> — **Nino Sanna** — follower, Rome

> "The works of Massimo Di Stefano not only denote mastery of the expressive medium, but arouse emotions at an almost subliminal level."
>
> — **Michele Spirito** — University of Naples "Federico II"

> "His works are extremely beautiful and interesting. They show us a different aspect of this reality. They take us into a different dimension."
>
> — **Marisa Maffei** — Academy of Fine Arts of Ferrara

> "Exquisite works. Inspiring and inspired, soulful art."
>
> — **Liz Crock** — follower, Melbourne

> "A multifaceted artist and a volcano of ideas. From paintings to digital to photos. Sensational! Truly great!"
>
> — **Valterio Crecchia** — follower, Pescara

> "Beautiful works, I was amazed by the emotions they conveyed!!!"
>
> — **Nik Deli** — follower, Rome

> "Incredible works, from which technique and passion shine through. And when they manage to travel together, the union is perfect!!!"
>
> — **Michele Berlot** — artist, Florence

> "The paintings of Massimo Di Stefano are very meaningful, because he puts his own soul into them. They breathe spirituality, the Universe towards us…"
>
> — **Dominika Suchá Matano** — client, Perugia

> "Photos that look like paintings and paintings that look like photos! Art has no limits and beauty can be expressed in infinite ways. Congratulations."
>
> — **Vincenzo Basile** — follower

> "Beautiful style, original, evocative… at times dreamlike. Between dream and reality. Well done, there's no denying it…"
>
> — **Laura Lauretta** — follower

> "The photos are fantastic, between dream and future. In the paintings too one sees a union of dream and reality. The work of art as Nietzsche understood it."
>
> — **Carmine Ciccarini** — artist and art critic

> "Massimo, your works go in the depth of the soul. You really are able to seize the transient moment!"
>
> — **Dr Franco Bascietto** — La Sapienza

> "A marvelous compromise among modern graphics and expressionism. I like it so much."
>
> — **Pietro Piezaroth** — follower

> "Massimo Di Stefano creates works that capture the feeling at that moment in time — emotional."
>
> — **Bylocalartist.com**

> "Massimo Di Stefano gives voice to the need of nature of human beings, his camera looks for elements of life: fire, water, air, earth and represents them with pictures full of deep realism."
>
> — **Mauro Di Carlo** — client and art collector

> "I am Anna Soricaro, director of the Fondazione Giuseppe De Nittis in Barletta. I have had the opportunity to view some of your works on the internet, study your website and appreciate your research. I take the liberty of writing to compliment you on that verve I have read throughout your production, so multifaceted, imbued with painting, photography, digital art. I have studied your pictorial production at length and I am struck by the great class you manage to entrust to every work. The contribution of matter, experimentation and research together, contributes to a final result filled with character and determination, as can clearly be seen in works such as 'Balance', 'Addensamento anima ore 4.00', 'Coscienza', 'Gesù', 'Ghosts', in which colour and matter combine well for solutions of great depth. I have not been able to see your t-shirts, while I find your digital art intriguing. Your art is valuable; I would therefore like to speak with you and propose a collaboration with our staff."
>
> — **Anna Soricaro** — director, Fondazione Giuseppe De Nittis, Barletta

> "Your paintings, Dad, are made with so much passion."
>
> — **Francy Disty**

> "Good morning Massimo, a pleasure to meet you! I am Miriam Aquino, a fellow citizen of yours. I came across your works by chance and I wanted to pay you many compliments, they are splendid! I am a fan (absolutely amateur) of abstract paintings and in yours I found the right measure. Wonderful are the techniques with which you 'step out' of the canvas, leaving the elements a life of their own… I have a weakness for two in particular, but they are all marvellous! Family business plan permitting, I hope to become your buyer soon! Thank you for your artistic taste, in which I have totally recognised myself! Best wishes, see you soon!"
>
> — **Miriam Aquino** — follower`,
  },
];

/**
 * TIMELINE — "Percorso Espositivo"
 * Raggruppata per anno. Per attivare il puntino pulsante su una voce,
 * basta aggiungere il campo `materials: [...]` con almeno 1 MediaItem.
 * Voci senza `materials` non mostrano alcun puntino (comportamento automatico).
 */
export const timeline: TimelineYear[] = [
  {
    year: "2010",
    entries: [
      {
        id: "2010-01",
        text: "Mostra Personale, Caffè Letterario, Foligno (PG)",
        textEn: "Solo Exhibition, Caffè Letterario, Foligno (PG)",
      },
      {
        id: "2010-02",
        text: "Mostra Collettiva 'Immagini, parole, suoni di Primavera', IPSO Art Gallery, Perugia",
        textEn: "Group Exhibition 'Immagini, parole, suoni di Primavera', IPSO Art Gallery, Perugia",
      },
      {
        id: "2010-03",
        text: "Mostra Collettiva 'Music is Art', Villa Perusia, Perugia",
        textEn: "Group Exhibition 'Music is Art', Villa Perusia, Perugia",
      },
      {
        id: "2010-04",
        text: "Mostra Personale 'Terra Cosmo Anima', Galleria Porto Franco, Perugia",
        textEn: "Solo Exhibition 'Terra Cosmo Anima', Galleria Porto Franco, Perugia",
      },
      {
        id: "2010-05",
        text: "Mostra Collettiva 'Viaggi per immagini', Galleria Vista, Roma",
        textEn: "Group Exhibition 'Viaggi per immagini', Galleria Vista, Rome",
      },
      {
        id: "2010-06",
        text: "Mostra Collettiva Internazionale 'L'equilibrio degli zingari', Galleria degli Zingari, Roma",
        textEn: "International Group Exhibition 'L'equilibrio degli zingari', Galleria degli Zingari, Rome",
      },
      {
        id: "2010-07",
        text: "Mostra Collettiva 'Forma di espressione' (Evento 'Corto circuito'), Galleria IROKO, Milano",
        textEn: "Group Exhibition 'Forma di espressione' ('Corto circuito' event), Galleria IROKO, Milan",
      },
      {
        id: "2010-08",
        text: "Mostra Collettiva 'Red Art', Villa Perusia, Perugia",
        textEn: "Group Exhibition 'Red Art', Villa Perusia, Perugia",
      },
    ],
  },
  {
    year: "2011",
    entries: [
      {
        id: "2011-01",
        text: "Mostra Collettiva Internazionale 'Sight: Il Senso della Vista', Galleria degli Zingari, Roma",
        textEn: "International Group Exhibition 'Sight: Il Senso della Vista', Galleria degli Zingari, Rome",
      },
      {
        id: "2011-02",
        text: "Mostra Collettiva 'La Voce dell'Arte', Galleria IROKO, Milano",
        textEn: "Group Exhibition 'La Voce dell'Arte', Galleria IROKO, Milan",
      },
      {
        id: "2011-03",
        text: "Mostra Collettiva 'Psiche & Amore', Galleria Serenarte, Bologna",
        textEn: "Group Exhibition 'Psiche & Amore', Galleria Serenarte, Bologna",
      },
      {
        id: "2011-04",
        text: "Mostra Collettiva Internazionale 'Taste: Il Senso del Gusto', Galleria degli Zingari, Roma",
        textEn: "International Group Exhibition 'Taste: Il Senso del Gusto', Galleria degli Zingari, Rome",
      },
      {
        id: "2011-05",
        text: "Mostra Collettiva '80.000 cm² in volto, in cielo, in terra', Studio Gabelli, Milano",
        textEn: "Group Exhibition '80.000 cm² in volto, in cielo, in terra', Studio Gabelli, Milan",
      },
      {
        id: "2011-06",
        text: "Mostra Collettiva 'Immagini, Suoni, Parole', IPSO Art Gallery, Perugia",
        textEn: "Group Exhibition 'Immagini, Suoni, Parole', IPSO Art Gallery, Perugia",
      },
    ],
  },
  {
    year: "2012",
    entries: [
      {
        id: "2012-01",
        text: "Mostra Collettiva 'Masquerade', Galleria Saman, Roma",
        textEn: "Group Exhibition 'Masquerade', Galleria Saman, Rome",
      },
      {
        id: "2012-02",
        text: "Mostra Collettiva 'Immagini, Suoni, Parole d'Estate', IPSO Art Gallery, Perugia",
        textEn: "Group Exhibition 'Immagini, Suoni, Parole d'Estate', IPSO Art Gallery, Perugia",
      },
    ],
  },
  {
    year: "2013",
    entries: [
      {
        id: "2013-01",
        text: "Partecipazione alla Biennale d'Arte di Brescia, Brescia",
        textEn: "Participation in the Brescia Art Biennale, Brescia",
      },
    ],
  },
  {
    year: "2014",
    entries: [
      {
        id: "2014-01",
        text: "1° Simposio Internazionale di Arte Digitale, Museo Barbella, Chieti",
        textEn: "1st International Symposium of Digital Art, Museo Barbella, Chieti",
        note: "a cura del Prof. Massimo Pasqualone",
        noteEn: "curated by Prof. Massimo Pasqualone",
      },
      {
        id: "2014-02",
        text: "Premio Primavera, Galleria Lagostiniana, Roma",
        textEn: "Premio Primavera, Galleria Lagostiniana, Rome",
      },
      {
        id: "2014-03",
        text: "Mostra Personale, Caffè Nanni, Piombino (LI)",
        textEn: "Solo Exhibition, Caffè Nanni, Piombino (LI)",
      },
      {
        id: "2014-04",
        text: "Mostra Collettiva Digital Art 'Unpainted', Art Meet Gallery, Milano",
        textEn: "Digital Art Group Exhibition 'Unpainted', Art Meet Gallery, Milan",
      },
      {
        id: "2014-05",
        text: "Mostra Collettiva di Arte Digitale 'Stabiae: Arte senza ostacoli', Reggia di Quisisana, Castellammare di Stabia (NA)",
        textEn: "Digital Art Group Exhibition 'Stabiae: Arte senza ostacoli', Reggia di Quisisana, Castellammare di Stabia (NA)",
      },
      {
        id: "2014-06",
        text: "Premio Arte d'Autunno, Sala Protomoteca del Campidoglio, Roma",
        textEn: "Premio Arte d'Autunno, Sala Protomoteca del Campidoglio, Rome",
      },
      {
        id: "2014-07",
        text: "Mostra Personale, Galleria 'Rinascenza Contemporanea', Pescara",
        textEn: "Solo Exhibition, Galleria 'Rinascenza Contemporanea', Pescara",
        note: "a cura del Dott. Andrea Domenico Taricco",
        noteEn: "curated by Dr. Andrea Domenico Taricco",
      },
    ],
  },
  {
    year: "2015",
    entries: [
      {
        id: "2015-01",
        text: "Mostra Collettiva, Spazio espositivo Aurum, Pescara",
        textEn: "Group Exhibition, Spazio espositivo Aurum, Pescara",
        note: "a cura del Prof. Massimo Pasqualone",
        noteEn: "curated by Prof. Massimo Pasqualone",
      },
      {
        id: "2015-02",
        text: "Mostra Personale, Galleria 'Città del futuro', Mandarini, Perugia",
        textEn: "Solo Exhibition, Galleria 'Città del futuro', Mandarini, Perugia",
      },
      {
        id: "2015-03",
        text: "Selezionato come Artista Permanente, Associazione 'Ventitrezerouno' (Catalogo dedicato)",
        textEn: "Selected as Permanent Artist, Associazione 'Ventitrezerouno' (Dedicated catalogue)",
      },
      {
        id: "2015-04",
        text: "Mostra Collettiva, Spazio espositivo Altresì, Nepi (VT)",
        textEn: "Group Exhibition, Spazio espositivo Altresì, Nepi (VT)",
      },
      {
        id: "2015-05",
        text: "Fifth Annual Exposure Award (See Me): Selezionato per esporre un'opera di microfotografia al Museo del Louvre, Parigi",
        textEn: "Fifth Annual Exposure Award (See Me): Selected to exhibit a microphotography artwork at the Louvre Museum, Paris",
      },
      {
        id: "2015-06",
        text: "Mostra Collettiva Itinerante 'Arte nei borghi', Associazione Lejo",
        textEn: "Travelling Group Exhibition 'Arte nei borghi', Associazione Lejo",
        note: "a cura del Prof. Massimo Pasqualone",
        noteEn: "curated by Prof. Massimo Pasqualone",
      },
      {
        id: "2015-07",
        text: "Mostra Collettiva 'Quando l'arte incontra il Jazz', Hotel Giò, Perugia",
        textEn: "Group Exhibition 'Quando l'arte incontra il Jazz', Hotel Giò, Perugia",
        note: "a cura di Ass. Oxygene, con il Prof. Giorgio Gregorio Grasso",
        noteEn: "curated by Ass. Oxygene, with Prof. Giorgio Gregorio Grasso",
      },
      {
        id: "2015-08",
        text: "Simposio Internazionale 'Il silenzio dell'anima', Galleria Serafini, Montesilvano (PE)",
        textEn: "International Symposium 'Il silenzio dell'anima', Galleria Serafini, Montesilvano (PE)",
        note: "a cura del Prof. Massimo Pasqualone",
        noteEn: "curated by Prof. Massimo Pasqualone",
      },
      {
        id: "2015-09",
        text: "Mostra Collettiva 'Anima in cornice 2', Museo di Arte Moderna 'Vittoria Colonna', Pescara",
        textEn: "Group Exhibition 'Anima in cornice 2', Museo di Arte Moderna 'Vittoria Colonna', Pescara",
        note: "a cura del Prof. Duccio Trombadori",
        noteEn: "curated by Prof. Duccio Trombadori",
      },
      {
        id: "2015-10",
        text: "XXIII Concorso Internazionale di Pittura e Scultura 'Premio G. D'Annunzio', Aurum, Pescara",
        textEn: "23rd International Painting and Sculpture Competition 'Premio G. D'Annunzio', Aurum, Pescara",
      },
    ],
  },
  {
    year: "2016",
    entries: [
      {
        id: "2016-01",
        text: "Mostra Collettiva 'Variatio delectat', Galleria Federico Barocci, Collegio Raffaello, Urbino",
        textEn: "Group Exhibition 'Variatio delectat', Galleria Federico Barocci, Collegio Raffaello, Urbino",
        note: "a cura del Prof. Zazzeroni",
        noteEn: "curated by Prof. Zazzeroni",
      },
      {
        id: "2016-02",
        text: "Quotazione Artistica: Partecipazione all'asta curata da 'Picenum Arte' e inserimento come artista quotato su Ars Value, Art Price e Saleroom",
        textEn: "Artistic Valuation: Participation in the auction curated by 'Picenum Arte' and listing as a quoted artist on Ars Value, Art Price and Saleroom",
      },
      {
        id: "2016-03",
        text: "Mostra Collettiva 'Radici (Terra)', Castello Orsini, Avezzano (AQ)",
        textEn: "Group Exhibition 'Radici (Terra)', Castello Orsini, Avezzano (AQ)",
      },
      {
        id: "2016-04",
        text: "Mostra Collettiva, Fortezza di Civitella del Tronto (TE)",
        textEn: "Group Exhibition, Fortezza di Civitella del Tronto (TE)",
        note: "Organizzata dal Prof. Massimo Pasqualone con la presenza di Vittorio Sgarbi",
        noteEn: "Organised by Prof. Massimo Pasqualone with the participation of Vittorio Sgarbi",
      },
    ],
  },
];

/**
 * ALTRI PROGETTI — sezioni espandibili (UFO, Bonsai, Micro-ecosistemi, ecc.)
 */
export const otherProjects: OtherProject[] = [
  {
    id: "micro-ecosistemi",
    slug: "micro-ecosistemi",
    title: "Micro-Ecosistemi in Bottiglia",
    titleEn: "Micro-Ecosystems in a Bottle",
    category: "Installazioni",
    categoryEn: "Installations",
    description: "Creazione di ecosistemi autosufficienti in contenitori di vetro",
    descriptionEn: "Creation of self-sufficient ecosystems in glass containers",
    tags: ["natura", "sostenibilità", "arte ambientale"],
    layout: "grid",
    published: false,
    media: [],
  },
];

// ─── Helper ──────────────────────────────────────────────────

export const getExhibitions = () => exhibitions;
export const getVideos = () => videos;
export const getDownloads = () => downloads;
export const getCriticisms = () => criticisms;
export const getOtherProjects = () => otherProjects;
export const getTimeline = () => timeline;
export const getCriticismBySlug = (slug: string) => criticisms.find((c) => c.slug === slug);
export const getOtherProjectBySlug = (slug: string) => otherProjects.find((p) => p.slug === slug);
