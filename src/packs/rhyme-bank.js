// Native-language rhyme families. No automatic translation: a translated word
// need not rhyme. Each starting word has at least twenty distinct alternatives.
// Inflections and established compounds are real words and are allowed.
// This checked bank is deliberately finite; gameplay also accepts other rhymes.
const words = text => Object.freeze(text.split(' '));
export const RHYME_FAMILIES = Object.freeze({
  en: [
    words('light night right sight fight bright flight might tight white bite kite height slight delight tonight fright knight outright twilight spotlight sunlight midnight highlight oversight insight invite polite ignite unite despite'),
    words('day say play way stay may pay lay ray bay clay grey spray tray sway stray delay today away display replay relay convey decay betray array okay hooray'),
    words('cake bake lake make take wake snake shake break brake stake steak flake quake ache fake rake awake mistake handshake snowflake earthquake pancake cupcake remake retake undertake overtake partake keepsake heartbreak'),
    words('go show snow grow blow flow know low row slow throw glow toe dough sew sow foe crow below window rainbow elbow shadow tomorrow overflow although plateau bungalow'),
    words('green seen bean clean mean screen keen queen lean teen scene between machine routine cuisine marine serene thirteen fourteen fifteen sixteen seventeen eighteen nineteen canteen vaccine unseen evergreen submarine tangerine'),
    words('ball call fall hall tall wall small stall crawl shawl brawl drawl sprawl squall appall befall install recall football rainfall waterfall overall basketball handball snowball'),
    words('station nation creation relation vacation donation location sensation celebration education information invitation operation inspiration imagination situation conversation cooperation population decoration explanation concentration transportation preparation demonstration association communication foundation observation'),
    words('air bear care chair fair hair pair pear wear share stair stare spare square glare flare swear repair prepare compare declare beware despair affair unfair armchair software footwear anywhere questionnaire'),
  ],
  nl: [
    words('straat maat laat staat gaat praat plaat raad daad kwaad draad zaad baat haat graat naad paraat apparaat advocaat soldaat resultaat formaat tomaat klimaat piraat spagaat citaat kandidaat inderdaad verraad gelaat'),
    words('fijn lijn mijn pijn zijn wijn schijn trein plein klein rein brein gein sein fontein gordijn konijn terrein refrein venijn robijn dolfijn azijn medicijn kapitein festijn'),
    words('oor door voor hoor koor spoor boor stoor goor scoor kantoor gehoor verhoor daardoor hiervoor daarvoor waarvoor waardoor rechtdoor tussendoor vandoor binnendoor onderdoor kinderkoor kerkkoor vrouwenkoor mannenkoor zijspoor dwaalspoor'),
    words('beer keer meer weer veer leer peer sfeer neer zeer eer heer speer teer verweer verkeer meneer beheer geweer wanneer alweer ongeveer verteer waardeer probeer regeer studeer dicteer parkeer begeer kampeer'),
    words('nacht acht zacht kracht macht pracht wacht klacht vracht jacht bedacht verdacht verwacht gebracht gedacht gewacht gelacht geslacht aandacht opdracht overdracht veerkracht spierkracht zwaartekracht toverkracht brandwacht nachtwacht zeiljacht slacht smacht tracht'),
    words('groen doen toen schoen zoen poen fatsoen katoen meloen citroen pompoen miljoen biljoen triljoen paviljoen kampioen kalkoen seizoen rantsoen pensioen plantsoen visioen legioen garnizoen oen boen ontdoen voldoen aandoen nadoen meedoen overdoen verdoen'),
    words('maan baan gaan staan haan kraan traan zwaan laan vaan waan aan gedaan vandaan voortaan bestaan verstaan ontstaan vergaan banaan vulkaan orkaan oceaan pelikaan veteraan orgaan spontaan'),
    words('leren beren heren veren keren peren weren deren smeren scheren verteren parkeren studeren proberen regeren waarderen kamperen logeren doneren reageren marcheren repareren controleren presenteren respecteren accepteren organiseren informeren formuleren'),
  ],
  da: [
    words('kat hat nat skat bat mat glat fat sat brat krat rat vat klat pjat slat plat skvat chat format privat soldat pirat tomat salat apparat kammerat kandidat diplomat resultat advokat'),
    words('ur bur sur tur lur kur dur mur skur natur kultur figur struktur litteratur temperatur agentur kontur retur censur frisur bravur tortur cykeltur gåtur køretur sejltur badetur nedtur optur rotur fisketur'),
    words('and land sand vand mand tand spand brand strand rand stand bestand afstand tilstand forstand modstand genstand opstand velstand husstand vandstand købmand formand bagmand brandmand postmand sømand nordmand vildand gråand avisand'),
    words('station nation situation operation information invitation inspiration organisation demonstration kommunikation koncentration generation relation reaktion aktion fraktion redaktion konstruktion instruktion produktion dekoration navigation variation kombination motivation dokumentation illustration installation præsentation'),
    words('mål skål bål kål ål nål stål trål formål slutmål delmål rejsemål selvmål fodboldmål håndboldmål modersmål tungemål spørgsmål skrål rosenkål grønkål blomkål hvidkål rødkål spidskål savojkål kinakål knappenål sikkerhedsnål stoppenål'),
    words('is gris pris ris vis fis dis spis bevis avis præcis paradis anis lakrids kompromis forlis flis vaniljeis chokoladeis jordbæris flødeis sodavandsis havis drivis pakis indlandsis førstepris stykpris halvpris overpris underpris salgspris indkøbspris'),
    words('ting ring sving spring omkring alting ingenting guldring sølvring ørering fingerring nøglering gardinring højdespring længdespring tigerspring kvantespring udspring frøspring højresving venstresving opsving nedsving udsving tilbagesving'),
    words('se ske te sne le fe ble tre idé café armé entré allé gelé kupé passé resumé moské trofæ turné orkidé kliché puré komité paté sorbet filet teske spiseske træske'),
  ],
  sv: [
    words('katt hatt natt skatt matt glatt platt ratt skratt spratt tratt slatt fatt satt chatt rabatt debatt besatt ersatt utsatt tillsatt ansatt eftersatt fortsatt nedsatt inkomstskatt fordonsskatt fastighetsskatt midnatt godnatt sommarnatt vinternatt'),
    words('stor mor bor tror bror skor kor for snor flor klor kontor jour storebror lillebror farbror morbror farmor mormor svärmor styvmor gudmor kontorsskor gymnastikskor löparskor träskor sommarskor vinterskor'),
    words('år går får står hår tår sår spår vår lår slår når rår mår igår består förstår begår avgår ingår utgår pågår uppstår återstår förmår framgår tillstår undgår föregår'),
    words('sten ben ren sen len klen gren sken scen ven en gen skenben lårben nyckelben bröstben revben höftben käkben kindben näsben svansben gatsten gråsten kullersten hörnsten tegelsten gravsten ädelsten månsten'),
    words('sång gång lång stång tång fång tvång trång språng säsong balkong ballong salong kartong betong buljong ingång utgång avgång uppgång nedgång framgång motgång tillgång omgång övergång solnedgång allsång svanesång fågelsång'),
    words('musik butik fabrik trafik publik kritik teknik taktik praktik logik fysik etik grafik plastik dramatik romantik politik mekanik elektronik matematik statistik gymnastik akrobatik retorik pedagogik symbolik keramik dynamik lyrik estetik komik mystik'),
    words('station nation relation reaktion information situation operation organisation generation illustration dekoration kommunikation inspiration invitation koncentration kombination motivation variation installation presentation dokumentation demonstration observation reservation destination tradition lektion'),
    words('bil fil mil pil sil kil stil profil ventil mobil textil fossil reptil steril april krokodil lastbil brandbil polisbil taxibil racerbil hyrbil elbil personbil tjänstebil leksaksbil sportbil husbil hybridbil'),
  ],
});

export const RHYME_SEED_INDICES = Object.freeze([0, 2, 4, 10, 14, 20, 24]);

export function rhymeEntries(language, rank) {
  const families = RHYME_FAMILIES[language] || RHYME_FAMILIES.en;
  const seedIndex = RHYME_SEED_INDICES[Math.max(0, Math.min(6, rank - 1))];
  return families.map((family, familyIndex) => {
    const seed = family[seedIndex];
    const answers = family.filter(word => word !== seed);
    return { id: `${language}-${familyIndex}-${seedIndex}`, seed, answers };
  });
}
