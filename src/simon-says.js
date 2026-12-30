const COPY = {
  en: {
    description: 'The player whose turn it is gives commands for up to two minutes. Everyone else must immediately follow a command that starts with “Simon says”. A player is out if they fail to follow such a command immediately or follow a command that omits “Simon says”.',
    win: 'The caller wins only if every other player is out within two minutes. In Team Battles, the caller earns one point for their team. In Solo Showdown, the point goes to the caller. If anyone is still in when time is up, nobody scores.',
    mode: 'One against everyone',
    caller: 'Gives the commands',
    clock: 'Start the two-minute timer before the first command.',
    verdict: 'Are all other players out?',
    earned: '✓ Everyone is out · +1',
  },
  nl: {
    description: 'De speler die aan de beurt is, geeft maximaal twee minuten lang opdrachten. Alle anderen voeren een opdracht meteen uit als die begint met ‘Simon zegt’. Wie zo’n opdracht niet meteen uitvoert of een opdracht zonder ‘Simon zegt’ toch uitvoert, ligt eruit.',
    win: 'De spelleider wint als alle andere spelers binnen twee minuten afvallen. In Team Battles verdient de spelleider één punt voor het eigen team. In Solo Showdown krijgt de spelleider dat punt zelf. Speelt er bij het eindsignaal nog iemand mee, dan krijgt niemand een punt.',
    mode: 'Eén tegen allen',
    caller: 'Geeft de opdrachten',
    clock: 'Start de timer van twee minuten vóór de eerste opdracht.',
    verdict: 'Zijn alle andere spelers afgevallen?',
    earned: '✓ Iedereen is afgevallen · +1',
  },
  da: {
    description: 'Spilleren, der har tur, giver kommandoer i op til to minutter. Alle andre skal straks følge en kommando, der begynder med »Simon siger«. Den, der ikke straks følger sådan en kommando eller følger én uden »Simon siger«, er ude.',
    win: 'Den, der giver kommandoerne, vinder, hvis alle andre er ude inden for to minutter. I Team Battles giver det ét point til spillerens hold. I Solo Showdown får spilleren selv pointet. Er nogen stadig med, når tiden er gået, får ingen point.',
    mode: 'Én mod alle',
    caller: 'Giver kommandoerne',
    clock: 'Start timeren på to minutter, før den første kommando bliver givet.',
    verdict: 'Er alle de andre spillere ude?',
    earned: '✓ Alle er ude · +1',
  },
  sv: {
    description: 'Spelaren som står på tur ger kommandon i högst två minuter. Alla andra ska genast följa kommandon som börjar med ”Simon säger”. Den som missar att följa ett sådant kommando direkt eller följer ett kommando utan ”Simon säger” åker ut.',
    win: 'Den som ger kommandona vinner om alla andra åker ut inom två minuter. I Team Battles får spelarens lag en poäng. I Solo Showdown får spelaren själv poängen. Om någon är kvar när tiden går ut får ingen poäng.',
    mode: 'En mot alla',
    caller: 'Ger kommandona',
    clock: 'Starta tvåminuterstimern före det första kommandot.',
    verdict: 'Har alla andra spelare åkt ut?',
    earned: '✓ Alla har åkt ut · +1',
  },
};

export function simonSaysCopy(language) {
  return COPY[language] || COPY.en;
}
