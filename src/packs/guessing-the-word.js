// Five targets per secret card. Each row gives the target and forbidden clue
// in English, Dutch, Danish and Swedish, in that order. The last two cards
// at each level cover the eight trivia topics and general knowledge.
export const guessingTarget = level => ['novice','amateur','competent'].includes(level) ? 3 : 4;
export const GUESSING_TOPICS = Object.freeze(['history','sports','movies-tv','culture','geography','science-nature','arts-literature','music','general']);
// Two five-word cards per level. The tenth slot is another general-knowledge word.
const bonusTopics = [...GUESSING_TOPICS, 'general'];
const WORD_PAIRS = {
  novice: `
Sun|Hot|Zon|Warm|Sol|Varm|Solen|Het
Moon|Night|Maan|Nacht|Måne|Nat|Månen|Natt
Tree|Leaves|Boom|Bladeren|Træ|Blade|Träd|Löv
Fish|Water|Vis|Water|Fisk|Vand|Fisk|Vatten
Book|Pages|Boek|Bladzijden|Bog|Sider|Bok|Sidor
Car|Road|Auto|Weg|Bil|Vej|Bil|Väg
Cake|Birthday|Taart|Verjaardag|Kage|Fødselsdag|Tårta|Födelsedag
Bed|Sleep|Bed|Slapen|Seng|Sove|Säng|Sova
Duck|Quack|Eend|Kwak|And|Rap|Anka|Kvack
Chair|Sit|Stoel|Zitten|Stol|Sidde|Stol|Sitta
Horse|Neigh|Paard|Hinniken|Hest|Vrinske|Häst|Gnägga
Santa Claus|Christmas|Kerstman|Kerstmis|Julemanden|Jul|Jultomten|Jul
London|England|Londen|Engeland|London|England|London|England
Paris|France|Parijs|Frankrijk|Paris|Frankrig|Paris|Frankrike
Earth|Planet|Aarde|Planeet|Jorden|Planet|Jorden|Planet
Butter|Bread|Boter|Brood|Smør|Brød|Smör|Bröd
Lion|Roar|Leeuw|Brullen|Løve|Brøle|Lejon|Ryta
Rain|Umbrella|Regen|Paraplu|Regn|Paraply|Regn|Paraply
Shark|Sea|Haai|Zee|Haj|Hav|Haj|Hav
Cinderella|Slipper|Assepoester|Muiltje|Askepot|Sko|Askungen|Sko
Dolphin|Jump|Dolfijn|Springen|Delfin|Hoppe|Delfin|Hoppa
Milk|Cow|Melk|Koe|Mælk|Ko|Mjölk|Ko
Camera|Photo|Camera|Foto|Kamera|Billede|Kamera|Foto
Robot|Machine|Robot|Machine|Robot|Maskine|Robot|Maskin
Chocolate|Sweet|Chocolade|Zoet|Chokolade|Sød|Choklad|Söt
Piano|Keys|Piano|Toetsen|Klaver|Tangenter|Piano|Tangenter
Winter|Snow|Winter|Sneeuw|Vinter|Sne|Vinter|Snö
Bee|Honey|Bij|Honing|Bi|Honning|Bi|Honung
Clock|Time|Klok|Tijd|Ur|Tid|Klocka|Tid
Superman|Cape|Superman|Cape|Superman|Kappe|Stålmannen|Mantel
Knight|Armour|Ridder|Harnas|Ridder|Rustning|Riddare|Rustning
Tennis|Racket|Tennis|Racket|Tennis|Ketsjer|Tennis|Racket
Frozen|Elsa|Frozen|Elsa|Frost|Elsa|Frost|Elsa
Halloween|Pumpkin|Halloween|Pompoen|Halloween|Græskar|Halloween|Pumpa
Beach|Sand|Strand|Zand|Strand|Sand|Strand|Sand
Giraffe|Neck|Giraf|Nek|Giraf|Hals|Giraff|Hals
Fairy tale|Princess|Sprookje|Prinses|Eventyr|Prinsesse|Saga|Prinsessa
Drums|Sticks|Drumstel|Stokken|Trommer|Stikker|Trummor|Trumstockar
Key|Lock|Sleutel|Slot|Nøgle|Lås|Nyckel|Lås
Soap|Bubbles|Zeep|Bellen|Sæbe|Bobler|Tvål|Bubblor`,
  amateur: `
Rome|Italy|Rome|Italië|Rom|Italien|Rom|Italien
Harry Potter|Wizard|Harry Potter|Tovenaar|Harry Potter|Troldmand|Harry Potter|Trollkarl
Mount Everest|Mountain|Mount Everest|Berg|Mount Everest|Bjerg|Mount Everest|Berg
Albert Einstein|Scientist|Albert Einstein|Wetenschapper|Albert Einstein|Forsker|Albert Einstein|Forskare
Pyramids|Egypt|Piramides|Egypte|Pyramider|Egypten|Pyramiderna|Egypten
Jupiter|Gas|Jupiter|Gas|Jupiter|Gas|Jupiter|Gas
World War II|1945|Tweede Wereldoorlog|1945|Anden Verdenskrig|1945|Andra världskriget|1945
Leonardo da Vinci|Mona Lisa|Leonardo da Vinci|Mona Lisa|Leonardo da Vinci|Mona Lisa|Leonardo da Vinci|Mona Lisa
Amazon River|South America|Amazonerivier|Zuid-Amerika|Amazonfloden|Sydamerika|Amazonfloden|Sydamerika
Olympics|Medals|Olympische Spelen|Medailles|OL|Medaljer|OS|Medaljer
Viking|Ship|Viking|Schip|Viking|Skib|Viking|Skepp
Venus|Space|Venus|Ruimte|Venus|Rummet|Venus|Rymden
Pterodactyl|Wings|Pterodactylus|Vleugels|Flyveøgle|Vinger|Flygödla|Vingar
Egypt|Nile|Egypte|Nijl|Egypten|Nilen|Egypten|Nilen
Romeo and Juliet|Shakespeare|Romeo en Julia|Shakespeare|Romeo og Julie|Shakespeare|Romeo och Julia|Shakespeare
Taj Mahal|India|Taj Mahal|India|Taj Mahal|Indien|Taj Mahal|Indien
Lego|Bricks|Lego|Steentjes|Lego|Klodser|Lego|Klossar
Mozart|Music|Mozart|Muziek|Mozart|Musik|Mozart|Musik
Sydney|Australia|Sydney|Australië|Sydney|Australien|Sydney|Australien
Mars|Red|Mars|Rood|Mars|Rød|Mars|Röd
Gravity|Fall|Zwaartekracht|Vallen|Tyngdekraft|Falde|Tyngdkraft|Falla
Napoleon|France|Napoleon|Frankrijk|Napoleon|Frankrig|Napoleon|Frankrike
Shakespeare|Writer|Shakespeare|Schrijver|Shakespeare|Forfatter|Shakespeare|Författare
Eiffel Tower|Paris|Eiffeltoren|Parijs|Eiffeltårnet|Paris|Eiffeltornet|Paris
Polar bear|Arctic|IJsbeer|Noordpool|Isbjørn|Arktis|Isbjörn|Arktis
The Netherlands|Amsterdam|Nederland|Amsterdam|Nederlandene|Amsterdam|Nederländerna|Amsterdam
Denmark|Copenhagen|Denemarken|Kopenhagen|Danmark|København|Danmark|Köpenhamn
Africa|Continent|Afrika|Continent|Afrika|Kontinent|Afrika|Världsdel
Electricity|Power|Elektriciteit|Stroom|Elektricitet|Strøm|Elektricitet|Ström
Telescope|Stars|Telescoop|Sterren|Teleskop|Stjerner|Teleskop|Stjärnor
Cat|Meow|Kat|Miauw|Kat|Mjav|Katt|Mjau
Dog|Bark|Hond|Blaffen|Hund|Gø|Hund|Skälla
Apple|Fruit|Appel|Fruit|Æble|Frugt|Äpple|Frukt
Bicycle|Wheels|Fiets|Wielen|Cykel|Hjul|Cykel|Hjul
Snowman|Winter|Sneeuwpop|Winter|Snemand|Vinter|Snögubbe|Vinter
Pizza|Cheese|Pizza|Kaas|Pizza|Ost|Pizza|Ost
Rainbow|Colours|Regenboog|Kleuren|Regnbue|Farver|Regnbåge|Färger
Ice cream|Cold|IJsje|Koud|Is|Koldt|Glass|Kall
Pirate|Ship|Piraat|Schip|Pirat|Skib|Pirat|Skepp
Firefighter|Helmet|Brandweerman|Helm|Brandmand|Hjelm|Brandman|Hjälm
Elephant|Trunk|Olifant|Slurf|Elefant|Snabel|Elefant|Snabel
Dinosaur|Extinct|Dinosaurus|Uitgestorven|Dinosaur|Uddød|Dinosaurie|Utdöd
Mickey Mouse|Disney|Mickey Mouse|Disney|Mickey Mouse|Disney|Musse Pigg|Disney
Football|Goal|Voetbal|Doel|Fodbold|Mål|Fotboll|Mål
Toothbrush|Teeth|Tandenborstel|Tandpasta|Tandbørste|Tænder|Tandborste|Tänder
Banana|Yellow|Banaan|Geel|Banan|Gul|Banan|Gul
Penguin|Ice|Pinguïn|IJs|Pingvin|Is|Pingvin|Is
Birthday|Cake|Verjaardag|Taart|Fødselsdag|Kage|Födelsedag|Tårta
Train|Railway|Trein|Spoor|Tog|Jernbane|Tåg|Järnväg
Doctor|Hospital|Dokter|Ziekenhuis|Læge|Hospital|Läkare|Sjukhus
Butterfly|Wings|Vlinder|Vleugels|Sommerfugl|Vinger|Fjäril|Vingar
Popcorn|Cinema|Popcorn|Bioscoop|Popcorn|Biograf|Popcorn|Bio
Astronaut|Space|Astronaut|Ruimte|Astronaut|Rummet|Astronaut|Rymden
Balloon|Air|Ballon|Lucht|Ballon|Luft|Ballong|Luft
Swimming|Pool|Zwemmen|Zwembad|Svømning|Svømmehal|Simning|Bassäng
Kangaroo|Jump|Kangoeroe|Springen|Kænguru|Hoppe|Känguru|Hoppa
Sandwich|Bread|Sandwich|Brood|Sandwich|Brød|Smörgås|Bröd
Spider-Man|Web|Spider-Man|Web|Spider-Man|Spind|Spider-Man|Nät
School|Teacher|School|Leraar|Skole|Lærer|Skola|Lärare
Guitar|Music|Gitaar|Muziek|Guitar|Musik|Gitarr|Musik
Castle|Tower|Kasteel|Toren|Slot|Tårn|Slott|Torn
Basketball|Hoop|Basketbal|Ring|Basketball|Kurv|Basket|Korg
The Lion King|Simba|The Lion King|Simba|Løvernes konge|Simba|Lejonkungen|Simba
Carnival|Costume|Carnaval|Kostuum|Karneval|Kostume|Karneval|Dräkt
Japan|Tokyo|Japan|Tokio|Japan|Tokyo|Japan|Tokyo
Beehive|Honey|Bijenkorf|Honing|Bikube|Honning|Bikupa|Honung
Painting|Brush|Schilderij|Penseel|Maleri|Pensel|Målning|Pensel
Taylor Swift|Singer|Taylor Swift|Zangeres|Taylor Swift|Sangerinde|Taylor Swift|Sångerska
Hot air balloon|Basket|Luchtballon|Mand|Luftballon|Kurv|Luftballong|Korg
Suitcase|Holiday|Koffer|Vakantie|Kuffert|Ferie|Resväska|Semester`,
  intermediate: `
The Great Wall of China|Beijing|Chinese Muur|Peking|Den Kinesiske Mur|Beijing|Kinesiska muren|Peking
Marie Curie|Radioactivity|Marie Curie|Radioactiviteit|Marie Curie|Radioaktivitet|Marie Curie|Radioaktivitet
Atlantic Ocean|Water|Atlantische Oceaan|Water|Atlanterhavet|Vand|Atlanten|Vatten
Abraham Lincoln|President|Abraham Lincoln|President|Abraham Lincoln|Præsident|Abraham Lincoln|President
Solar system|Sun|Zonnestelsel|Planeten|Solsystemet|Planeter|Solsystemet|Solen
Photosynthesis|Plants|Fotosynthese|Planten|Fotosyntese|Planter|Fotosyntes|Växter
Tsunami|Wave|Tsunami|Golf|Tsunami|Bølge|Tsunami|Våg
Cold War|Russia|Koude Oorlog|Rusland|Den kolde krig|Rusland|Kalla kriget|Ryssland
Frida Kahlo|Painting|Frida Kahlo|Schilderij|Frida Kahlo|Maleri|Frida Kahlo|Måleri
Great Barrier Reef|Australia|Great Barrier Reef|Australië|Great Barrier Reef|Australien|Stora barriärrevet|Australien
Gutenberg|Printing|Gutenberg|Drukkunst|Gutenberg|Trykning|Gutenberg|Boktryckarkonst
Mount Fuji|Japan|Mount Fuji|Japan|Fuji-bjerget|Japan|Fuji|Japan
Martin Luther King Jr.|Dream|Martin Luther King Jr.|Droom|Martin Luther King Jr.|Drøm|Martin Luther King Jr.|Dröm
Saturn|Rings|Saturnus|Ringen|Saturn|Ringe|Saturnus|Ringar
Charles Darwin|Evolution|Charles Darwin|Evolutie|Charles Darwin|Evolution|Charles Darwin|Evolution
Antarctica|Ice|Antarctica|IJs|Antarktis|Pingviner|Antarktis|Pingviner
Ancient Greece|Athens|Oude Griekenland|Athene|Antikkens Grækenland|Athen|Antikens Grekland|Aten
The Beatles|Band|The Beatles|Band|The Beatles|Band|The Beatles|Band
DNA|Genes|DNA|Genen|DNA|Gener|DNA|Gener
Berlin Wall|Germany|Berlijnse Muur|Duitsland|Berlinmuren|Tyskland|Berlinmuren|Tyskland
Oxygen|Breathing|Zuurstof|Ademen|Ilt|Åndedræt|Syre|Andning
Cleopatra|Egypt|Cleopatra|Egypte|Kleopatra|Egypten|Kleopatra|Egypten
Istanbul|Turkey|Istanbul|Turkije|Istanbul|Tyrkiet|Istanbul|Turkiet
Earthquake|Ground|Aardbeving|Grond|Jordskælv|Jorden|Jordbävning|Mark
Van Gogh|Sunflowers|Van Gogh|Zonnebloemen|Van Gogh|Solsikker|Van Gogh|Solrosor
Pacific Ocean|Largest|Stille Oceaan|Grootste|Stillehavet|Største|Stilla havet|Störst
Nelson Mandela|South Africa|Nelson Mandela|Zuid-Afrika|Nelson Mandela|Sydafrika|Nelson Mandela|Sydafrika
The Amazon rainforest|Trees|Amazonewoud|Bomen|Amazonasregnskoven|Træer|Amazonas regnskog|Träd
Black hole|Space|Zwart gat|Ruimte|Sort hul|Rummet|Svart hål|Rymden
The Renaissance|Art|Renaissance|Kunst|Renæssancen|Kunst|Renässansen|Konst
Volcano|Lava|Vulkaan|Lava|Vulkan|Lava|Vulkan|Lava
Compass|North|Kompas|Noord|Kompas|Nord|Kompass|Norr
Museum|Art|Museum|Kunst|Museum|Kunst|Museum|Konst
Skateboard|Wheels|Skateboard|Wielen|Skateboard|Hjul|Skateboard|Hjul
Telescope|Stars|Telescoop|Sterren|Teleskop|Stjerner|Teleskop|Stjärnor
Thunderstorm|Lightning|Onweer|Bliksem|Tordenvejr|Lyn|Åskväder|Blixt
Orchestra|Music|Orkest|Muziek|Orkester|Musik|Orkester|Musik
Passport|Travel|Paspoort|Reizen|Pas|Rejse|Pass|Resa
Berlin|Germany|Berlijn|Duitsland|Berlin|Tyskland|Berlin|Tyskland
Karate|Martial arts|Karate|Vechtsport|Karate|Kampsport|Karate|Kampsport
Safari|Animals|Safari|Dieren|Safari|Dyr|Safari|Djur
Camel|Desert|Kameel|Woestijn|Kamel|Ørken|Kamel|Öken
Chess|King|Schaken|Koning|Skak|Konge|Schack|Kung
Yoga|Exercise|Yoga|Oefeningen|Yoga|Øvelser|Yoga|Träning
Aquarium|Fish|Aquarium|Vissen|Akvarium|Fisk|Akvarium|Fisk
Chocolate|Cocoa|Chocolade|Cacao|Chokolade|Kakao|Choklad|Kakao
Waterfall|River|Waterval|Rivier|Vandfald|Flod|Vattenfall|Flod
Detective|Clues|Detective|Aanwijzingen|Detektiv|Spor|Detektiv|Ledtrådar
Eiffel Tower|Paris|Eiffeltoren|Parijs|Eiffeltårnet|Paris|Eiffeltornet|Paris
Submarine|Ocean|Onderzeeër|Oceaan|Ubåd|Hav|Ubåt|Hav
Magnet|Metal|Magneet|Metaal|Magnet|Metal|Magnet|Metall
Recycling|Plastic|Recyclen|Plastic|Genbrug|Plastik|Återvinning|Plast
Violin|Strings|Viool|Snaren|Violin|Strenge|Fiol|Strängar
Tornado|Wind|Tornado|Wind|Tornado|Vind|Tornado|Vind
Olympic Games|Sport|Olympische Spelen|Sport|Olympiske Lege|Sport|Olympiska spelen|Idrott
Microphone|Singing|Microfoon|Zingen|Mikrofon|Sang|Mikrofon|Sång
Parachute|Sky|Parachute|Lucht|Faldskærm|Himmel|Fallskärm|Himmel
Albert Einstein|Physics|Albert Einstein|Natuurkunde|Albert Einstein|Fysik|Albert Einstein|Fysik
Parliament|Laws|Parlement|Wetten|Parlament|Love|Parlament|Lagar
Igloo|Snow|Iglo|Sneeuw|Iglo|Sne|Igloo|Snö
Ancient Rome|Emperor|Het oude Rome|Keizer|Det gamle Rom|Kejser|Antikens Rom|Kejsare
Lionel Messi|Football|Lionel Messi|Voetbal|Lionel Messi|Fodbold|Lionel Messi|Fotboll
Star Wars|Jedi|Star Wars|Jedi|Star Wars|Jedi|Star Wars|Jedi
Sushi|Rice|Sushi|Rijst|Sushi|Ris|Sushi|Ris
The Alps|Skiing|Alpen|Skiën|Alperne|Ski|Alperna|Skidor
Chameleon|Colour|Kameleon|Kleur|Kamæleon|Farve|Kameleont|Färg
Comic book|Speech bubble|Stripboek|Tekstballon|Tegneserie|Taleboble|Serietidning|Pratbubbla
ABBA|Waterloo|ABBA|Waterloo|ABBA|Waterloo|ABBA|Waterloo
Podcast|Listen|Podcast|Luisteren|Podcast|Lytte|Podd|Lyssna
Escalator|Stairs|Roltrap|Treden|Rulletrappe|Trin|Rulltrappa|Steg`,
  competent: `
Neil Armstrong|Moon|Neil Armstrong|Maan|Neil Armstrong|Måne|Neil Armstrong|Månen
French Revolution|Bastille|Franse Revolutie|Bastille|Den Franske Revolution|Bastillen|Franska revolutionen|Bastiljen
Himalayas|Mountains|Himalaya|Bergen|Himalaya|Bjerge|Himalaya|Berg
Isaac Newton|Apple|Isaac Newton|Appel|Isaac Newton|Æble|Isaac Newton|Äpple
Penicillin|Antibiotic|Penicilline|Antibioticum|Penicillin|Antibiotikum|Penicillin|Antibiotika
The Louvre|Museum|Louvre|Museum|Louvre|Museum|Louvren|Museum
Industrial Revolution|Factories|Industriële Revolutie|Fabrieken|Den industrielle revolution|Fabrikker|Industriella revolutionen|Fabriker
Alexander Fleming|Discovery|Alexander Fleming|Ontdekking|Alexander Fleming|Opdagelse|Alexander Fleming|Upptäckt
The Sahara|Desert|Sahara|Woestijn|Sahara|Ørken|Sahara|Öken
World War I|Trenches|Eerste Wereldoorlog|Loopgraven|Første Verdenskrig|Skyttegrave|Första världskriget|Skyttegravar
Mahatma Gandhi|India|Mahatma Gandhi|India|Mahatma Gandhi|Indien|Mahatma Gandhi|Indien
The equator|Latitude|Evenaar|Breedtegraad|Ækvator|Breddegrad|Ekvatorn|Latitud
DNA fingerprinting|Crime|DNA-profiel|Misdaad|DNA-profil|Kriminalitet|DNA-profilering|Brott
Vincent van Gogh|Painter|Vincent van Gogh|Schilder|Vincent van Gogh|Maler|Vincent van Gogh|Konstnär
Mount Kilimanjaro|Tanzania|Kilimanjaro|Tanzania|Kilimanjaro|Tanzania|Kilimanjaro|Tanzania
Galileo Galilei|Telescope|Galileo Galilei|Telescoop|Galileo Galilei|Teleskop|Galileo Galilei|Teleskop
Coral reef|Fish|Koraalrif|Vissen|Koralrev|Fisk|Korallrev|Fisk
Climate change|Warming|Klimaatverandering|Opwarming|Klimaændringer|Opvarmning|Klimatförändringar|Uppvärmning
United Nations|Peace|Verenigde Naties|Vrede|FN|Fred|Förenta nationerna|Fred
Hippocrates|Medicine|Hippocrates|Geneeskunde|Hippokrates|Medicin|Hippokrates|Medicin
Plate tectonics|Earthquake|Platentektoniek|Aardbeving|Pladetektonik|Jordskælv|Plattektonik|Jordbävning
The Danube|Europe|Donau|Europa|Donau|Europa|Donau|Europa
Nikola Tesla|Electricity|Nikola Tesla|Elektriciteit|Nikola Tesla|Elektricitet|Nikola Tesla|Elektricitet
The Colosseum|Rome|Colosseum|Rome|Colosseum|Rom|Colosseum|Rom
Chlorophyll|Green|Chlorofyl|Groen|Klorofyl|Grøn|Klorofyll|Grön
The Silk Road|Trade|Zijderoute|Handel|Silkevejen|Handel|Sidenvägen|Handel
Jane Austen|Novels|Jane Austen|Romans|Jane Austen|Romaner|Jane Austen|Romaner
Mars rover|Robot|Marsrover|Robot|Marsrover|Robot|Marsrover|Robot
Louis Pasteur|Vaccine|Louis Pasteur|Vaccin|Louis Pasteur|Vaccine|Louis Pasteur|Vaccin
Tropical rainforest|Trees|Tropisch regenwoud|Bomen|Tropisk regnskov|Træer|Tropisk regnskog|Träd
Photosynthesis|Sunlight|Fotosynthese|Zonlicht|Fotosyntese|Sollys|Fotosyntes|Solljus
Democracy|Voting|Democratie|Stemmen|Demokrati|Afstemning|Demokrati|Rösta
Gravity|Falling|Zwaartekracht|Vallen|Tyngdekraft|Fald|Gravitation|Falla
Screenplay|Actors|Filmscript|Acteurs|Filmmanuskript|Skuespillere|Filmmanus|Skådespelare
Marathon|Running|Marathon|Hardlopen|Maraton|Løb|Maraton|Löpning
Archaeologist|Excavation|Archeoloog|Opgraving|Arkæolog|Udgravning|Arkeolog|Utgrävning
Beethoven|Composer|Beethoven|Componist|Beethoven|Komponist|Beethoven|Tonsättare
Glacier|Ice|Gletsjer|IJs|Gletsjer|Is|Glaciär|Is
Longitude|Map|Lengtegraad|Kaart|Længdegrad|Kort|Longitud|Karta
Vaccination|Immunity|Vaccinatie|Immuniteit|Vaccination|Immunitet|Vaccination|Immunitet
Latitude|Equator|Breedtegraad|Evenaar|Breddegrad|Ækvator|Latitud|Ekvatorn
Inflation|Prices|Inflatie|Prijzen|Inflation|Priser|Inflation|Priser
Shakespeare|Plays|Shakespeare|Toneelstukken|Shakespeare|Skuespil|Shakespeare|Pjäser
Solar eclipse|Moon|Zonsverduistering|Maan|Solformørkelse|Måne|Solförmörkelse|Månen
Algorithm|Steps|Algoritme|Stappen|Algoritme|Trin|Algoritm|Steg
Habitat|Ecosystem|Leefgebied|Ecosysteem|Levested|Økosystem|Livsmiljö|Ekosystem
Carbon dioxide|Gas|Koolstofdioxide|Gas|Kuldioxid|Gas|Koldioxid|Gas
Renaissance|Art|Renaissance|Kunst|Renæssance|Kunst|Renässansen|Konst
Satellite|Orbit|Satelliet|Baan|Satellit|Kredsløb|Satellit|Omloppsbana
Iceland|Volcanoes|IJsland|Vulkanen|Island|Vulkaner|Island|Vulkaner
Hypothesis|Experiment|Hypothese|Experiment|Hypotese|Forsøg|Hypotes|Experiment
Election|Ballot|Verkiezing|Stembiljet|Valg|Stemmeseddel|Val|Röstsedel
Metabolism|Energy|Stofwisseling|Energie|Stofskifte|Energi|Ämnesomsättning|Energi
Geometry|Shapes|Meetkunde|Vormen|Geometri|Former|Geometri|Figurer
Audiobook|Narrator|Luisterboek|Voorlezer|Lydbog|Oplæser|Ljudbok|Uppläsare
Constellation|Stars|Sterrenbeeld|Hemel|Stjernebillede|Stjerner|Stjärnbild|Stjärnor
Renewable energy|Wind|Hernieuwbare energie|Wind|Vedvarende energi|Vind|Förnybar energi|Vind
Byzantine Empire|Constantinople|Byzantijnse Rijk|Constantinopel|Det Byzantinske Rige|Konstantinopel|Bysantinska riket|Konstantinopel
Megaphone|Amplify|Megafoon|Versterken|Megafon|Forstærke|Megafon|Förstärka
Oxygen|Breathing|Zuurstof|Ademen|Ilt|Åndedræt|Syre|Andning
Julius Caesar|Rome|Julius Caesar|Rome|Julius Cæsar|Rom|Julius Caesar|Rom
Tour de France|Cycling|Tour de France|Wielrennen|Tour de France|Cykling|Tour de France|Cykling
Jurassic Park|Dinosaurs|Jurassic Park|Dinosaurussen|Jurassic Park|Dinosaurer|Jurassic Park|Dinosaurier
Flamenco|Spain|Flamenco|Spanje|Flamenco|Spanien|Flamenco|Spanien
Niagara Falls|Canada|Niagarawatervallen|Canada|Niagara Falls|Canada|Niagarafallen|Kanada
Northern lights|Sky|Noorderlicht|Hemel|Nordlys|Himmel|Norrsken|Himmel
Pablo Picasso|Cubism|Pablo Picasso|Kubisme|Pablo Picasso|Kubisme|Pablo Picasso|Kubism
Saxophone|Jazz|Saxofoon|Jazz|Saxofon|Jazz|Saxofon|Jazz
Wi-Fi|Internet|Wifi|Internet|Wi-fi|Internet|Wifi|Internet
Barcode|Scanner|Streepjescode|Scanner|Stregkode|Scanner|Streckkod|Skanner`,
  skilled: `
Alan Turing|Computers|Alan Turing|Computers|Alan Turing|Computere|Alan Turing|Datorer
Machu Picchu|Peru|Machu Picchu|Peru|Machu Picchu|Peru|Machu Picchu|Peru
Theory of relativity|Einstein|Relativiteitstheorie|Einstein|Relativitetsteori|Einstein|Relativitetsteorin|Einstein
Ada Lovelace|Programming|Ada Lovelace|Programmeren|Ada Lovelace|Programmering|Ada Lovelace|Programmering
The Arctic Circle|North|Noordpoolcirkel|Poolgebied|Polarcirklen|Nord|Norra polcirkeln|Norr
Quantum physics|Particles|Kwantumfysica|Deeltjes|Kvantefysik|Partikler|Kvantfysik|Partiklar
The Ottoman Empire|Turkey|Ottomaanse Rijk|Turkije|Det Osmanniske Rige|Tyrkiet|Osmanska riket|Turkiet
Franz Kafka|Novelist|Franz Kafka|Romanschrijver|Franz Kafka|Romanforfatter|Franz Kafka|Romanförfattare
Antibiotic resistance|Bacteria|Antibioticaresistentie|Bacteriën|Antibiotikaresistens|Bakterier|Antibiotikaresistens|Bakterier
The Great Depression|Economy|Grote Depressie|Economie|Den store depression|Økonomi|Den stora depressionen|Ekonomi
Rosalind Franklin|DNA|Rosalind Franklin|DNA|Rosalind Franklin|DNA|Rosalind Franklin|DNA
Trans-Siberian Railway|Russia|Trans-Siberische spoorlijn|Rusland|Den transsibiriske jernbane|Rusland|Transsibiriska järnvägen|Ryssland
The Mona Lisa|Smile|Mona Lisa|Glimlach|Mona Lisa|Smil|Mona Lisa|Leende
Krakatoa|Volcano|Krakatau|Vulkaan|Krakatau|Vulkan|Krakatau|Vulkan
The Suez Canal|Egypt|Suezkanaal|Egypte|Suezkanalen|Egypten|Suezkanalen|Egypten
Gregor Mendel|Genetics|Gregor Mendel|Erfelijkheid|Gregor Mendel|Genetik|Gregor Mendel|Genetik
International Space Station|Orbit|Internationaal ruimtestation|Baan|Den Internationale Rumstation|Kredsløb|Internationella rymdstationen|Omloppsbana
The European Union|Members|Europese Unie|Lidstaten|EU|Medlemmer|Europeiska unionen|Medlemmar
The Rosetta Stone|Egyptian|Steen van Rosetta|Egyptisch|Rosettastenen|Egyptisk|Rosettastenen|Egyptiska
Antoine Lavoisier|Chemistry|Antoine Lavoisier|Scheikunde|Antoine Lavoisier|Kemi|Antoine Lavoisier|Kemi
The Andes|South America|Andes|Zuid-Amerika|Andesbjergene|Sydamerika|Anderna|Sydamerika
Antonie van Leeuwenhoek|Microscope|Antonie van Leeuwenhoek|Microscoop|Antonie van Leeuwenhoek|Mikroskop|Antonie van Leeuwenhoek|Mikroskop
Hubble telescope|Space|Hubble-telescoop|Ruimte|Hubble-teleskopet|Rummet|Hubbleteleskopet|Rymden
The Black Death|Plague|Zwarte Dood|Pest|Den sorte død|Pest|Digerdöden|Pest
Hydroelectricity|Water|Waterkracht|Turbines|Vandkraft|Turbiner|Vattenkraft|Turbiner
The Acropolis|Athens|Akropolis|Athene|Akropolis|Athen|Akropolis|Aten
Doppler effect|Sound|Dopplereffect|Geluid|Dopplereffekt|Lyd|Dopplereffekten|Ljud
The Enlightenment|Reason|Verlichting|Rede|Oplysningstiden|Fornuft|Upplysningen|Förnuft
Rachel Carson|Environment|Rachel Carson|Milieu|Rachel Carson|Miljø|Rachel Carson|Miljö
The Bayeux Tapestry|Normans|Tapijt van Bayeux|Noormannen|Bayeux-tapetet|Normannere|Bayeuxtapeten|Normander
Ecosystem|Food chain|Ecosysteem|Voedselketen|Økosystem|Fødekæde|Ekosystem|Näringskedja
Inflation rate|Currency|Inflatiepercentage|Valuta|Inflationsrate|Valuta|Inflationstakt|Valuta
DNA|Genes|DNA|Genen|DNA|Gener|DNA|Gener
Diplomacy|Embassy|Diplomatie|Ambassade|Diplomati|Ambassade|Diplomati|Ambassad
Constitutional monarchy|King|Constitutionele monarchie|Koning|Konstitutionelt monarki|Konge|Konstitutionell monarki|Kung
Supply chain|Logistics|Toeleveringsketen|Logistiek|Forsyningskæde|Logistik|Leveranskedja|Logistik
Black hole|Gravity|Zwart gat|Zwaartekracht|Sort hul|Tyngdekraft|Svart hål|Gravitation
Placebo|Medicine|Placebo|Medicijn|Placebo|Medicin|Placebo|Medicin
Linguistics|Language|Taalkunde|Woordenschat|Lingvistik|Sprog|Lingvistik|Språk
A Midsummer Night's Dream|Shakespeare|Een midzomernachtdroom|Shakespeare|En skærsommernatsdrøm|Shakespeare|En midsommarnattsdröm|Shakespeare
Enzyme|Protein|Enzym|Eiwit|Enzym|Protein|Enzym|Protein
Chemical reaction|Atoms|Chemische reactie|Atomen|Kemisk reaktion|Atomer|Kemisk reaktion|Atomer
Berlin Wall|Cold War|Berlijnse Muur|Koude Oorlog|Berlinmuren|Den kolde krig|Berlinmuren|Kalla kriget
Chlorophyll|Plants|Bladgroen|Planten|Klorofyl|Planter|Klorofyll|Växter
Data encryption|Password|Gegevensversleuteling|Wachtwoord|Datakryptering|Adgangskode|Datakryptering|Lösenord
Neurology|Brain|Neurologie|Hersenen|Neurologi|Hjerne|Neurologi|Hjärna
Ethical dilemma|Morality|Ethisch dilemma|Moraal|Etisk dilemma|Moral|Etiskt dilemma|Moral
Greenhouse effect|Temperature|Broeikaseffect|Temperatuur|Drivhuseffekt|Temperatur|Växthuseffekten|Temperatur
Jazz|Improvisation|Jazz|Improvisatie|Jazz|Improvisation|Jazz|Improvisation
Tectonic plates|Earthquake|Tektonische platen|Aardbeving|Tektoniske plader|Jordskælv|Tektoniska plattor|Jordbävning
Cryptocurrency|Blockchain|Cryptovaluta|Blockchain|Kryptovaluta|Blockchain|Kryptovaluta|Blockkedja
French Revolution|Bastille|Franse Revolutie|Bastille|Den Franske Revolution|Bastillen|Franska revolutionen|Bastiljen
Supply and demand|Prices|Vraag en aanbod|Prijzen|Udbud og efterspørgsel|Priser|Utbud och efterfrågan|Priser
Machine learning|Algorithm|Machine learning|Algoritme|Maskinlæring|Algoritme|Maskininlärning|Algoritm
Abstract art|Realism|Abstracte kunst|Realisme|Abstrakt kunst|Realisme|Abstrakt konst|Realism
Drought|Rainfall|Droogte|Neerslag|Tørke|Nedbør|Torka|Nederbörd
Cultural heritage|Tradition|Cultureel erfgoed|Traditie|Kulturarv|Tradition|Kulturarv|Tradition
Ion|Electron|Ion|Elektron|Ion|Elektron|Jon|Elektron
Natural selection|Evolution|Natuurlijke selectie|Evolutie|Naturlig selektion|Evolution|Naturligt urval|Evolution
Jane Austen|Novelist|Jane Austen|Romanschrijfster|Jane Austen|Romanforfatter|Jane Austen|Romanförfattare
Joan of Arc|France|Jeanne d’Arc|Frankrijk|Jeanne d’Arc|Frankrig|Jeanne d’Arc|Frankrike
Wimbledon|Tennis|Wimbledon|Tennis|Wimbledon|Tennis|Wimbledon|Tennis
Friends|Central Perk|Friends|Central Perk|Friends|Central Perk|Vänner|Central Perk
Oktoberfest|Munich|Oktoberfest|München|Oktoberfest|München|Oktoberfest|München
Strait of Gibraltar|Morocco|Straat van Gibraltar|Marokko|Gibraltarstrædet|Marokko|Gibraltarsund|Marocko
Osmosis|Membrane|Osmose|Membraan|Osmose|Membran|Osmos|Membran
The Starry Night|Van Gogh|De sterrennacht|Van Gogh|Stjernenatten|Van Gogh|Stjärnenatt|Van Gogh
Freddie Mercury|Queen|Freddie Mercury|Queen|Freddie Mercury|Queen|Freddie Mercury|Queen
Bluetooth|Wireless|Bluetooth|Draadloos|Bluetooth|Trådløs|Bluetooth|Trådlös
Mortgage|House|Hypotheek|Huis|Boliglån|Hus|Bolån|Hus`,
  advanced: `
Niels Bohr|Atom|Niels Bohr|Atoom|Niels Bohr|Atom|Niels Bohr|Atom
Treaty of Versailles|1919|Verdrag van Versailles|1919|Versaillestraktaten|1919|Versaillesfreden|1919
The Mediterranean Sea|Europe|Middellandse Zee|Europa|Middelhavet|Europa|Medelhavet|Europa
Margaret Thatcher|Britain|Margaret Thatcher|Groot-Brittannië|Margaret Thatcher|Storbritannien|Margaret Thatcher|Storbritannien
Stephen Hawking|Physics|Stephen Hawking|Natuurkunde|Stephen Hawking|Fysik|Stephen Hawking|Fysik
The Big Bang|Universe|Oerknal|Heelal|Big Bang|Universet|Big bang|Universum
The printing press|Gutenberg|Drukpers|Gutenberg|Trykpressen|Gutenberg|Tryckpressen|Gutenberg
Copenhagen|Denmark|Kopenhagen|Denemarken|København|Danmark|Köpenhamn|Danmark
The periodic table|Elements|Periodiek systeem|Elementen|Det periodiske system|Grundstoffer|Periodiska systemet|Grundämnen
The Panama Canal|Ships|Panamakanaal|Schepen|Panamakanalen|Skibe|Panamakanalen|Fartyg
Leonhard Euler|Mathematics|Leonhard Euler|Wiskunde|Leonhard Euler|Matematik|Leonhard Euler|Matematik
The French Resistance|Occupation|Frans verzet|Bezetting|Den franske modstandsbevægelse|Besættelse|Franska motståndsrörelsen|Ockupation
Microplastics|Oceans|Microplastics|Oceanen|Mikroplast|Havene|Mikroplast|Hav
The Nobel Prize|Sweden|Nobelprijs|Zweden|Nobelprisen|Sverige|Nobelpriset|Sverige
The Great Famine|Ireland|Grote Hongersnood|Ierland|Den store hungersnød|Irland|Den stora svälten|Irland
James Watt|Steam|James Watt|Stoom|James Watt|Damp|James Watt|Ånga
The Bolshoi Theatre|Moscow|Bolsjojtheater|Moskou|Bolsjojteatret|Moskva|Bolsjojteatern|Moskva
The Milky Way|Galaxy|Melkweg|Sterrenstelsel|Mælkevejen|Galakse|Vintergatan|Galax
The human genome|DNA|Menselijk genoom|DNA|Det menneskelige genom|DNA|Människans genom|DNA
The Battle of Waterloo|Napoleon|Slag bij Waterloo|Napoleon|Slaget ved Waterloo|Napoleon|Slaget vid Waterloo|Napoleon
Aristotle|Philosophy|Aristoteles|Filosofie|Aristoteles|Filosofi|Aristoteles|Filosofi
The Dead Sea|Salt|Dode Zee|Zout|Det Døde Hav|Salt|Döda havet|Salt
The equatorial rainforest|Humidity|Equatoriaal regenwoud|Vochtigheid|Ækvatorial regnskov|Fugtighed|Ekvatorial regnskog|Luftfuktighet
Wolfgang Mozart|Composer|Wolfgang Mozart|Componist|Wolfgang Mozart|Komponist|Wolfgang Mozart|Tonsättare
The North Sea|Europe|Noordzee|Europa|Nordsøen|Europa|Nordsjön|Europa
Earth's magnetic field|Compass|Aardmagnetisch veld|Kompas|Jordens magnetfelt|Kompas|Jordens magnetfält|Kompass
Chernobyl|1986|Tsjernobyl|1986|Tjernobyl|1986|Tjernobyl|1986
Galápagos Islands|Darwin|Galapagoseilanden|Darwin|Galápagosøerne|Darwin|Galápagosöarna|Darwin
The Roman Empire|Caesar|Romeinse Rijk|Caesar|Romerriget|Cæsar|Romarriket|Caesar
The Amazon basin|River|Amazonebekken|Rivier|Amazonasbassinet|Flod|Amazonbäckenet|Flod
Entropy|Disorder|Entropie|Wanorde|Entropi|Uorden|Entropi|Oordning
Cognitive bias|Judgement|Cognitieve vertekening|Oordeel|Kognitiv bias|Bedømmelse|Kognitiv bias|Omdöme
Relativity|Einstein|Relativiteitstheorie|Einstein|Relativitetsteori|Einstein|Relativitetsteorin|Einstein
Baroque|Music|Barok|Muziek|Barok|Musik|Barocken|Musik
pH|Acidity|pH|Zuurtegraad|pH|Surhedsgrad|pH|Surhetsgrad
Opportunity cost|Economics|Opportuniteitskosten|Economie|Alternativomkostning|Økonomi|Alternativkostnad|Ekonomi
Quantum mechanics|Particles|Kwantummechanica|Deeltjes|Kvantemekanik|Partikler|Kvantmekanik|Partiklar
Fiscal policy|Taxes|Begrotingsbeleid|Belastingen|Finanspolitik|Skatter|Finanspolitik|Skatter
Gerrymandering|Elections|Gerrymandering|Verkiezingen|Gerrymandering|Valg|Gerrymandering|Val
Johannes Vermeer|Painting|Johannes Vermeer|Schilderkunst|Johannes Vermeer|Malerkunst|Johannes Vermeer|Måleri
CRISPR|Genome|CRISPR|Genoom|CRISPR|Genom|CRISPR|Arvsmassa
Epistemology|Knowledge|Epistemologie|Kennis|Erkendelsesteori|Viden|Epistemologi|Kunskap
Oligopoly|Market|Oligopolie|Markt|Oligopol|Marked|Oligopol|Marknad
Plate tectonics|Mantle|Platentektoniek|Aardmantel|Pladetektonik|Jordkappe|Plattektonik|Manteln
Doppler effect|Sound|Dopplereffect|Geluid|Dopplereffekt|Lyd|Dopplereffekten|Ljud
Metaphor|Figurative|Metafoor|Figuurlijk|Metafor|Billedlig|Metafor|Bildlig
Antibiotics|Bacteria|Antibiotica|Bacteriën|Antibiotika|Bakterier|Antibiotika|Bakterier
Spacetime|Physics|Ruimtetijd|Natuurkunde|Rumtid|Fysik|Rumtid|Fysik
The Hague|International court|Den Haag|Internationaal gerechtshof|Haag|International domstol|Haag|Internationella domstolen
Epidemiology|Disease|Epidemiologie|Ziekte|Epidemiologi|Sygdom|Epidemiologi|Sjukdom
Gradient|Calculus|Gradiënt|Differentiaalrekening|Gradient|Differentialregning|Gradient|Matematisk analys
Sustainable energy|Environment|Duurzame energie|Milieu|Bæredygtig energi|Miljø|Hållbar energi|Miljö
Existentialism|Philosophy|Existentialisme|Filosofie|Eksistentialisme|Filosofi|Existentialism|Filosofi
Biodiversity|Species|Biodiversiteit|Soorten|Biodiversitet|Arter|Biologisk mångfald|Arter
Artificial intelligence|Neural network|Kunstmatige intelligentie|Neuraal netwerk|Kunstig intelligens|Neuralt netværk|Artificiell intelligens|Neuralt nätverk
Evaporation|Vapour|Verdamping|Waterdruppels|Fordampning|Varme|Avdunstning|Ånga
Cultural appropriation|Identity|Culturele toe-eigening|Identiteit|Kulturel appropriation|Identitet|Kulturell appropriering|Identitet
Equilibrium|Balance|Evenwicht|Balans|Ligevægt|Balance|Jämvikt|Balans
Hubble Space Telescope|Astronomy|Hubble-ruimtetelescoop|Astronomie|Hubble-rumteleskopet|Astronomi|Rymdteleskopet Hubble|Astronomi
Mitosis|Cells|Mitose|Cellen|Mitose|Celler|Mitos|Celler
Rosa Parks|Bus|Rosa Parks|Bus|Rosa Parks|Bus|Rosa Parks|Buss
Decathlon|Athletics|Tienkamp|Atletiek|Tikamp|Atletik|Tiokamp|Friidrott
Alfred Hitchcock|Psycho|Alfred Hitchcock|Psycho|Alfred Hitchcock|Psycho|Alfred Hitchcock|Psycho
Diwali|Lights|Diwali|Lichtjes|Diwali|Lys|Diwali|Ljus
Patagonia|Argentina|Patagonië|Argentinië|Patagonien|Argentina|Patagonien|Argentina
Redshift|Light|Roodverschuiving|Licht|Rødforskydning|Lys|Rödförskjutning|Ljus
Salvador Dalí|Surrealism|Salvador Dalí|Surrealisme|Salvador Dalí|Surrealisme|Salvador Dalí|Surrealism
The Four Seasons|Vivaldi|De vier jaargetijden|Vivaldi|De fire årstider|Vivaldi|De fyra årstiderna|Vivaldi
Crowdfunding|Donations|Crowdfunding|Donaties|Crowdfunding|Donationer|Crowdfunding|Donationer
Escrow|Third party|Escrow|Derde partij|Deponering|Tredjepart|Escrow|Tredje part`,
  grandmaster: `
The Higgs boson|Particles|Higgsboson|Deeltjes|Higgsbosonen|Partikler|Higgsbosonen|Partiklar
Black Wednesday|Pound|Zwarte Woensdag|Britse pond|Sorte onsdag|Pund|Svarta onsdagen|Pund
Fibonacci sequence|Numbers|Fibonaccireeks|Getallen|Fibonacci-følgen|Tal|Fibonaccitalföljden|Tal
Hannah Arendt|Philosophy|Hannah Arendt|Filosofie|Hannah Arendt|Filosofi|Hannah Arendt|Filosofi
Euclid|Geometry|Euclides|Meetkunde|Euklid|Geometri|Euklides|Geometri
The Antarctic Treaty|Peace|Antarctisch Verdrag|Vrede|Antarktistraktaten|Fred|Antarktisfördraget|Fred
The Rosetta mission|Comet|Rosetta-missie|Komeet|Rosetta-missionen|Komet|Rosettasonden|Komet
Antoine de Saint-Exupéry|The Little Prince|Antoine de Saint-Exupéry|De kleine prins|Antoine de Saint-Exupéry|Den lille prins|Antoine de Saint-Exupéry|Den lille prinsen
The eurozone|Currency|Eurozone|Valuta|Eurozonen|Valuta|Euroområdet|Valuta
The Magna Carta|King|Magna Carta|Koning|Magna Carta|Konge|Magna Carta|Kung
The Silk Road|Merchants|Zijderoute|Kooplieden|Silkevejen|Købmænd|Sidenvägen|Köpmän
The Battle of Hastings|1066|Slag bij Hastings|1066|Slaget ved Hastings|1066|Slaget vid Hastings|1066
The Hubble constant|Expansion|Hubbleconstante|Uitdijing|Hubble-konstanten|Udvidelse|Hubblekonstanten|Expansion
Alan Turing|Computer|Alan Turing|Computer|Alan Turing|Computer|Alan Turing|Dator
The Suez Crisis|Egypt|Suezcrisis|Egypte|Suezkrisen|Egypten|Suezkrisen|Egypten
The Fibonacci spiral|Nature|Fibonaccispiraal|Natuur|Fibonacci-spiralen|Natur|Fibonaccispiralen|Natur
The Doppler effect|Frequency|Dopplereffect|Frequentie|Dopplereffekten|Frekvens|Dopplereffekten|Frekvens
The Berlin Conference|Africa|Conferentie van Berlijn|Afrika|Berlinkonferencen|Afrika|Berlinkonferensen|Afrika
The Gulf Stream|Atlantic|Golfstroom|Atlantische Oceaan|Golfstrømmen|Atlanterhavet|Golfströmmen|Atlanten
The Enlightenment|Reason|Verlichting|Rede|Oplysningstiden|Fornuft|Upplysningen|Förnuft
Florence Nightingale|Nursing|Florence Nightingale|Verpleging|Florence Nightingale|Sygepleje|Florence Nightingale|Omvårdnad
The laws of motion|Newton|Bewegingswetten|Newton|Bevægelseslovene|Newton|Rörelselagarna|Newton
The fall of Constantinople|1453|Val van Constantinopel|1453|Konstantinopels fald|1453|Konstantinopels fall|1453
The Treaty of Rome|European Union|Verdrag van Rome|Europese Unie|Romtraktaten|EU|Romfördraget|Europeiska unionen
The Amazon rainforest|Brazil|Amazonewoud|Brazilië|Amazonasregnskoven|Brasilien|Amazonas regnskog|Brasilien
The Vasa ship|Sweden|Vasa-schip|Zweden|Vasaskibet|Sverige|Regalskeppet Vasa|Sverige
The Black Death|Europe|Zwarte Dood|Europa|Den sorte død|Europa|Digerdöden|Europa
The ozone layer|Atmosphere|Ozonlaag|Atmosfeer|Ozonlaget|Atmosfære|Ozonskiktet|Atmosfär
The Canterbury Tales|Chaucer|Canterbury Tales|Chaucer|Canterbury-fortællingerne|Chaucer|The Canterbury Tales|Chaucer
The human microbiome|Bacteria|Menselijk microbioom|Bacteriën|Det menneskelige mikrobiom|Bakterier|Människans mikrobiom|Bakterier
Heisenberg uncertainty principle|Position|Onzekerheidsprincipe van Heisenberg|Positie|Heisenbergs usikkerhedsprincip|Position|Heisenbergs osäkerhetsprincip|Position
Thermodynamics|Heat|Thermodynamica|Warmte|Termodynamik|Varme|Termodynamik|Värme
Prosopagnosia|Faces|Prosopagnosie|Gezichten|Prosopagnosi|Ansigter|Prosopagnosi|Ansikten
Sunk cost fallacy|Expenses|Sunk cost fallacy|Uitgaven|Sunk cost fallacy|Udgifter|Sunk cost fallacy|Utgifter
Treaty of Versailles|World War I|Verdrag van Versailles|Eerste Wereldoorlog|Versaillestraktaten|Første Verdenskrig|Versaillesfreden|Första världskriget
Quasar|Galaxy|Quasar|Sterrenstelsel|Kvasar|Galakse|Kvasar|Galax
Schrödinger's cat|Superposition|Schrödingers kat|Superpositie|Schrödingers kat|Superposition|Schrödingers katt|Superposition
Bayesian inference|Probability|Bayesiaanse gevolgtrekking|Kansrekening|Bayesiansk inferens|Sandsynlighed|Bayesiansk inferens|Sannolikhet
Kurt Gödel|Incompleteness|Kurt Gödel|Onvolledigheid|Kurt Gödel|Ufuldstændighed|Kurt Gödel|Ofullständighet
Cognitive dissonance|Tension|Cognitieve dissonantie|Spanning|Kognitiv dissonans|Spænding|Kognitiv dissonans|Spänning
Krebs cycle|Metabolism|Citroenzuurcyclus|Stofwisseling|Citronsyrecyklus|Stofskifte|Citronsyracykeln|Ämnesomsättning
Antitrust|Monopoly|Mededingingsrecht|Monopolie|Konkurrenceret|Monopol|Konkurrenslagstiftning|Monopol
Catharsis|Emotion|Catharsis|Emotie|Katarsis|Følelse|Katarsis|Känsla
Chiaroscuro|Light|Clair-obscur|Licht|Chiaroscuro|Lys|Chiaroscuro|Ljus
Recombinant DNA|Genetics|Recombinant DNA|Genetica|Rekombinant DNA|Genetik|Rekombinant DNA|Genetik
Phenomenology|Consciousness|Fenomenologie|Bewustzijn|Fænomenologi|Bevidsthed|Fenomenologi|Medvetande
Schengen Area|Borders|Schengengebied|Grenzen|Schengenområdet|Grænser|Schengenområdet|Gränser
Turing test|Intelligence|Turingtest|Intelligentie|Turingtest|Intelligens|Turingtest|Intelligens
Neurotransmitter|Synapse|Neurotransmitter|Synaps|Neurotransmitter|Synapse|Signalsubstans|Synaps
The Rite of Spring|Stravinsky|Le Sacre du printemps|Stravinsky|Le Sacre du printemps|Stravinskij|Våroffer|Stravinskij
Mitochondrion|ATP|Mitochondrion|ATP|Mitokondrie|ATP|Mitokondrie|ATP
Hygrometer|Humidity|Hygrometer|Luchtvochtigheid|Hygrometer|Luftfugtighed|Hygrometer|Luftfuktighet
Anthropocene|Humans|Antropoceen|Mensen|Antropocæn|Mennesker|Antropocen|Människor
Immanuel Kant|Categorical imperative|Immanuel Kant|Categorische imperatief|Immanuel Kant|Kategorisk imperativ|Immanuel Kant|Kategoriska imperativet
Michel Foucault|Power|Michel Foucault|Macht|Michel Foucault|Magt|Michel Foucault|Makt
Endoplasmic reticulum|Protein|Endoplasmatisch reticulum|Eiwit|Endoplasmatisk retikulum|Protein|Endoplasmatiskt nätverk|Protein
Deadweight loss|Economics|Welvaartsverlies|Economie|Dødvægtstab|Økonomi|Dödviktsförlust|Ekonomi
Leviathan|Thomas Hobbes|Leviathan|Thomas Hobbes|Leviathan|Thomas Hobbes|Leviathan|Thomas Hobbes
Pythagorean theorem|Triangle|Stelling van Pythagoras|Driehoek|Pythagoras' sætning|Trekant|Pythagoras sats|Triangel
Marbling|Paper|Marmeren|Papier|Marmorering|Papir|Marmorering|Papper
Congress of Vienna|Metternich|Congres van Wenen|Metternich|Wienerkongressen|Metternich|Wienkongressen|Metternich
Fosbury flop|High jump|Fosburyflop|Hoogspringen|Fosbury flop|Højdespring|Fosburyflopp|Höjdhopp
Akira Kurosawa|Seven Samurai|Akira Kurosawa|De zeven samoerai|Akira Kurosawa|De syv samuraier|Akira Kurosawa|De sju samurajerna
Kintsugi|Gold|Kintsugi|Goud|Kintsugi|Guld|Kintsugi|Guld
Lake Baikal|Siberia|Baikalmeer|Siberië|Bajkalsøen|Sibirien|Bajkalsjön|Sibirien
Aurora australis|Antarctica|Zuiderlicht|Antarctica|Sydlys|Antarktis|Sydsken|Antarktis
Virginia Woolf|Mrs Dalloway|Virginia Woolf|Mrs Dalloway|Virginia Woolf|Mrs Dalloway|Virginia Woolf|Mrs Dalloway
Clair de lune|Debussy|Clair de lune|Debussy|Clair de lune|Debussy|Clair de lune|Debussy
Prisoner’s dilemma|Game theory|Prisoner’s dilemma|Speltheorie|Fangernes dilemma|Spilteori|Fångarnas dilemma|Spelteori
Arbitrage|Price difference|Arbitrage|Prijsverschil|Arbitrage|Prisforskel|Arbitrage|Prisskillnad`,
};

const CAPTIONS = {
  en: { target: 'WORD TO GUESS', forbidden: 'FORBIDDEN CLUE' },
  nl: { target: 'TE RADEN WOORD', forbidden: 'VERBODEN HINT' },
  sv: { target: 'ORD ATT GISSA', forbidden: 'FÖRBJUDET ORD' },
  da: { target: 'ORD DER SKAL GÆTTES', forbidden: 'FORBUDT HINT' },
};

function toPrompt(five, topics) {
  const languageVariants = Object.fromEntries(['en', 'nl', 'da', 'sv'].map((lang, languageIndex) => {
    const captions = CAPTIONS[lang];
    const pairs = five.map((row, i) => ({...(topics ? {topic: topics[i]} : {}), word: row[languageIndex * 2], forbidden: row[languageIndex * 2 + 1]}));
    return [lang, {
      text: pairs.map(({ word, forbidden }, i) => `${i+1}. ${captions.target}: ${word}\n   ${captions.forbidden}: ${forbidden}`).join('\n\n'),
      pairs,
    }];
  }));
  return { ...languageVariants.en, languageVariants, localizedCard: true, secretForClueGiver: true };
}

export const GUESSING_WORD_PACKS = {
  'guessing-the-word': Object.fromEntries(Object.entries(WORD_PAIRS).map(([level, raw]) => {
    const rows = raw.trim().split('\n').map((line) => line.trim().split('|').map(x => x.trim()));
    if (rows.length % 5 !== 0 || rows.some((row) => row.length !== 8 || row.some((value) => !value))) {
      throw new Error(`Invalid Guessing the Word pack at level ${level}`);
    }
    const prompts = [];
    const bonusStart = rows.length - bonusTopics.length;
    for (let i = 0; i < rows.length; i += 5) {
      const topics = i < bonusStart ? null : bonusTopics.slice(i - bonusStart, i - bonusStart + 5);
      prompts.push(toPrompt(rows.slice(i, i + 5), topics));
    }
    return [level, { prompts }];
  })),
};
