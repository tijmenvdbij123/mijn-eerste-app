import { UI } from './sv-interface.js';

// Only generated default names are localized. User entries stay in the shared state.
export function swedishName(s) {
  return s.replace(/^Team ([A-F])$/, 'Lag $1').replace(/^Player (\d+)$/, 'Spelare $1');
}

function phrase(s, state) {
  const single = state?.format === 'single';
  if (single) {
    if (s === 'At this level, the selected players may keep the card visible while drawing. Teammates may not help.') return 'Ni får titta på kortet medan ni ritar. Rita var för sig utan hjälp.';
    if (s === 'Choose a proficiency level for every team.') return 'Välj nivå för varje spelare.';
    if (s === 'There are no playable games for this team and selected levels.') return 'Inget spel passar spelaren med de valda nivåerna.';
    if (s === 'Your team keeps its turn, proficiency and score. You will get a different challenge. If only one game is enabled, a different question from that game is chosen.') return 'Du behåller turen, nivån och poängen och får en ny utmaning. Om bara ett spel är valt får du en annan fråga i samma spel.';
    if (s === 'Rounds per team') return 'Omgångar per spelare';
    if (s === 'One round means every team gets exactly one turn, in order.') return 'Varje spelare får en tur per omgång.';
    if (s === 'Only the active team can score. Choose the outcome to switch turns automatically.') return 'Bara den som står på tur kan ta poäng. Välj resultat för att gå vidare.';
    if (s === 'The challenge clock has ended! Stop playing and check whether the active team met its winning condition.') return 'Sluta spela och kontrollera om den aktiva spelaren klarade utmaningen.';
    if (s === 'Defending team') return 'Motståndare';
    if (s === 'Give every team a name.') return 'Ge varje spelare ett namn.';
    if (s === 'Each team needs a different name.') return 'Spelarna måste ha olika namn.';
    if (s === '⚖ No neutral team: non-dancing teammates from both teams judge fairly together.') return '⚖ Finns ingen domare får ni enas om resultatet.';
  }
  if (s === 'CLOCK NEEDED. Press Start: 20s memorize → 30s write from memory. The stages switch automatically. No 150-second timer.' && state?.currentRound?.mode === 'duel')
    return 'Tryck på ”Starta minnesspelet”. Ni har 20 sekunder på er att memorera siffrorna. Sedan får ni automatiskt 30 sekunder på er att skriva ner dem ur minnet.';
  if (Object.hasOwn(UI,s)) return UI[s];
  let m;
  if ((m=s.match(/^(Hide|Choose) games in (.+)$/))) return (m[1]==='Hide'?'Dölj':'Välj')+' spel i kategorin '+phrase(m[2]);
  if ((m=s.match(/^(\d+(?: \/ \d+)?) minigames$/))) return m[1]+' minispel';
  if ((m=s.match(/^(\d+) (TEAMS|PLAYERS?|GAMES)$/))) return m[1]+' '+(m[2]==='TEAMS'?'LAG':m[2]==='GAMES'?'SPEL':'SPELARE');
  if ((m=s.match(/^TEAM (\d+)$/))) return 'LAG '+m[1];
  if ((m=s.match(/^PLAYER (\d+) · ONE-PERSON TEAM$/))) return 'SPELARE '+m[1]+' · EGET LAG';
  if ((m=s.match(/^Team (\d+) player (\d+) name$/))) return `Namn på spelare ${m[2]} i lag ${m[1]}`;
  if ((m=s.match(/^(Team|Player) (\d+) (name|proficiency)$/))) return (m[3]==='name'?'Namn på ':'Nivå för ')+(m[1]==='Team'?'lag ':'spelare ')+m[2];
  if ((m=s.match(/^Remove (team|player) (\d+)$/))) return (m[1]==='team'?'Ta bort lag ':'Ta bort spelare ')+m[2];
  if ((m=s.match(/^(active|defender) player (\d+)$/))) return (m[1]==='active'?'Aktiv spelare ':'Försvarande spelare ')+m[2];
  if ((m=s.match(/^~(\d+) minutes$/))) return 'cirka '+m[1]+' minuter';
  if ((m=s.match(/^(\S+) turns overall · ~(\d+) minutes per full round$/))) return `${m[1]} turer totalt · cirka ${m[2]} minuter per omgång`;
  if ((m=s.match(/^TURN (\d+) OF (\d+)$/))) return `TUR ${m[1]} AV ${m[2]}`;
  if ((m=s.match(/^LAST (\d+) RESULTS$/))) return m[1]==='0'?'INGA RESULTAT':m[1]==='1'?'SENASTE RESULTATET':`DE ${m[1]} SENASTE RESULTATEN`;
  if ((m=s.match(/^(\d+) point[s]?$/))) return m[1]+' poäng';
  if ((m=s.match(/^(\d+) rounds per team · (\d+) turns played · (\d+) points awarded$/))) return `${m[1]} ${m[1]==='1'?'omgång':'omgångar'} per ${single?'spelare':'lag'} · ${m[2]} spelade turer · ${m[3]} poäng totalt`;
  if ((m=s.match(/^Did (.+) win\?$/s))) return 'Vann '+swedishName(m[1])+'?';
  if ((m=s.match(/^(.+) plays alone\.$/s))) return swedishName(m[1])+' spelar själv.';
  if ((m=s.match(/^(.+) ANSWER KEY$/s))) return 'FACIT · '+swedishName(m[1]);
  if ((m=s.match(/^The active (player|team), (.+), chooses (.*)$/s))) return swedishName(m[2])+(m[3].startsWith('BOTH')?' väljer både sin egen spelare och motståndarens.':m[1]==='team'?' väljer motståndarlag.':' väljer en motståndare.');
  if ((m=s.match(/^No defender competes in this round\. (.+) must meet the listed target/s))) return `Ingen motståndare deltar. ${swedishName(m[1])} måste nå målet för att få poäng. Andra får kontrollera svaren men kan inte ta poäng.`;
  if ((m=s.match(/^No level-compatible challenge is available for (.+)\. Enable/s))) return `Inga utmaningar passar nivån för ${swedishName(m[1])}. Välj ett samarbetsspel eller ändra nivåerna.`;
  if ((m=s.match(/^No eligible format or opponent for (.+)$/))) return 'Det saknas ett passande spelsätt eller en motståndare för '+phrase(m[1]);
  if ((m=s.match(/^(\d+) seconds$/))) return m[1]+' sekunder';
  if ((m=s.match(/^Reveal for (\d+) seconds$/))) return 'Visa i '+m[1]+' sekunder';
  if ((m=s.match(/^(.*) · Read-only game view\.$/))) return phrase(m[1])+' · Du kan bara följa spelet.';
  if ((m=s.match(/^(.*) (\d+)\/5 devices connected\. Only this host can control clocks and answers\.$/)))
    return (m[1].includes('of 5 devices')?'':phrase(m[1])+' ')+`${m[2]} av 5 enheter är anslutna. Bara värden styr tiden och facit.`;
  if ((m=s.match(/^(\d+) of 5 devices connected/))) return m[1]+' av 5 enheter är anslutna.';
  if (s.startsWith('Host unavailable (')) return 'Värden är inte tillgänglig. Försöker igen …';
  if (s.startsWith('Session error:')) return 'Det gick inte att ansluta. Försök igen eller spela på en enda enhet.';
  if (s.startsWith('Finish this attempt now and reveal')) return 'Vill ni avsluta försöket och visa facit nu? Timern stannar och svaren visas på alla anslutna enheter.';
  if (s.startsWith('Re-view this shape card?')) return `Visa kortet igen? Då börjar både speltiden på 150 sekunder och visningstiden på ${s.match(/(\d+)-second preview/)?.[1]} sekunder om. Alla måste börja om med sina teckningar. Fortsätta?`;
  if (s.startsWith('Restart Word Recall Battle?')) return `Starta om Ordminne? Det här försöket stryks. Båda ${single?'spelarna':'lagen'} börjar om med 25 sekunders visningstid och 90 sekunders skrivtid.`;
  if (s.startsWith('Restart Digit Memory?')) return 'Starta om Sifferminne? Försöket stryks och siffrorna döljs. Både visningstiden på 20 sekunder och skrivtiden på 30 sekunder börjar om.';
  if (s.startsWith('Start a new game?')) return 'Starta ett nytt spel? Poängen nollställs. Ni behåller spelare, antal omgångar och kategorier.';
  return s.split(' & ').map(group => group.split(' · ').map(swedishName).join(' · ')).join(' & ');
}

export function swedish(value,state) {
  const text = String(value);
  return text.replace(/^(\s*)([\s\S]*?)(\s*)$/,(_,start,s,end) => start+phrase(s,state)+end);
}

export function translateSwedishPage(doc,state) {
  doc.documentElement.lang = 'sv';
  doc.title = 'Living Room Battles V4.20 — Spelkväll';
  const walker = doc.createTreeWalker(doc.body,doc.defaultView?.NodeFilter?.SHOW_TEXT ?? 4);
  let node;
  while ((node=walker.nextNode())) {
    const parent=node.parentElement;
    if (!parent || parent.closest('script,style,textarea,code,[data-no-translate]') || !node.nodeValue?.trim()) continue;
    // A matchup's small caption can contain player names or a fixed 2v2 instruction.
    const names = node.nodeValue.trim() !== 'Select any TWO players; third sits out' &&
      parent.matches?.('.single-player-editor .team-label strong, .score-team, .turn-banner strong, .history-row strong, .results-entry strong, .winner-card strong, .match-versus strong, .match-versus small, .match-card option, .match-card p strong, .match-card h4, .people-pills span');
    node.nodeValue=names ? node.nodeValue.split(/( · | & )/).map(s=>swedishName(s.trim())===s.trim()?s:s.replace(s.trim(),swedishName(s.trim()))).join('') : swedish(node.nodeValue,state);
  }
  for(const el of doc.querySelectorAll('[aria-label],[placeholder],[title]')) {
    for(const attr of ['aria-label','placeholder','title']) if(el.hasAttribute(attr)) el.setAttribute(attr,swedish(el.getAttribute(attr),state));
  }
  for (const input of doc.querySelectorAll('input[data-role="team-name"],input[data-role="player-name"],input[data-role="solo-player-name"]')) input.value = swedishName(input.value);
}
