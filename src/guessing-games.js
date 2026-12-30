// Shared rules keep timers, translated instructions and win targets consistent.
export const ONE_MINUTE_SECONDS = 60;
export const YES_NO_SECONDS = 180;
export const GUESSING_REVISION = 430;
export function oneMinuteRules(lang='en') {return ({
 en:['Start the 60-second timer before opening the secret card. One teammate describes the five words or names, one at a time. Only the clue-giver sees the card. Do not say the target, its forbidden hint, or any part of either. Guessers may say their guesses, including the target.','Guess at least 3 of the 5 words within one minute to earn a point. If the clue-giver says a target, a forbidden hint or any part of either, the team is disqualified and earns no point.'],
 nl:['Start de timer van 60 seconden voordat je de geheime kaart opent. Eén teamgenoot omschrijft de vijf woorden of namen één voor één. Alleen de omschrijver ziet de kaart. Noem het antwoord en de verboden hint niet, ook niet gedeeltelijk. De raders mogen het antwoord wel hardop raden.','Raad binnen één minuut minstens 3 van de 5 woorden goed voor een punt. Noemt de omschrijver het antwoord, de verboden hint of een deel van een van beide? Dan is het team gediskwalificeerd en krijgt het geen punt.'],
 da:['Start timeren på 60 sekunder, før det hemmelige kort åbnes. Én holdkammerat beskriver de fem ord eller navne ét ad gangen. Kun den, der forklarer, ser kortet. Sig ikke svaret, det forbudte ord eller dele af nogen af dem. De andre må gerne gætte højt og sige svaret.','Gæt mindst 3 af de 5 ord på ét minut for at få et point. Hvis den, der forklarer, siger svaret, det forbudte ord eller dele af dem, bliver holdet diskvalificeret og får intet point.'],
 sv:['Starta timern på 60 sekunder innan det hemliga kortet öppnas. En lagkamrat beskriver de fem orden eller namnen ett i taget. Bara den som förklarar ser kortet. Säg inte svaret, det förbjudna ordet eller någon del av dem. De andra får gissa högt och säga svaret.','Gissa rätt på minst 3 av 5 ord inom en minut för att få en poäng. Om den som förklarar säger svaret, det förbjudna ordet eller någon del av dem diskvalificeras laget och får ingen poäng.']
})[lang]||oneMinuteRules('en');}
export function yesNoRules(lang='en') {return ({
 en:['Start the 3-minute timer before opening the secret card. Only one teammate sees the answer. The others ask questions; the card-holder may answer only YES or NO. The app offers three optional hints, each costing 30 seconds. Using a hint hides the secret card so everyone can read the hint.','Earn one point by guessing the answer before the remaining time runs out. Each hint immediately subtracts 30 seconds, down to zero. There is no opposing team.'],
 nl:['Start de timer van 3 minuten voordat je de geheime kaart opent. Alleen één teamgenoot ziet het antwoord. De anderen stellen vragen; de kaarthouder antwoordt alleen JA of NEE. De app heeft drie optionele hints die elk 30 seconden kosten. Een hint sluit de geheime kaart, zodat iedereen de hint kan lezen.','Verdien één punt door het antwoord te raden voordat de resterende tijd om is. Elke hint trekt meteen 30 seconden af, tot minimaal nul. Er is geen tegenstander.'],
 da:['Start timeren på 3 minutter, før det hemmelige kort åbnes. Kun én holdkammerat ser svaret. De andre stiller spørgsmål, og kortholderen må kun svare JA eller NEJ. Appen tilbyder tre valgfrie ledetråde, som hver koster 30 sekunder. En ledetråd skjuler det hemmelige kort, så alle kan læse den.','Få ét point ved at gætte svaret, før den resterende tid er gået. Hver ledetråd trækker straks 30 sekunder fra, dog ikke under nul. Der er intet modstanderhold.'],
 sv:['Starta timern på 3 minuter innan det hemliga kortet öppnas. Bara en lagkamrat ser svaret. De andra ställer frågor och korthållaren får bara svara JA eller NEJ. Appen erbjuder tre frivilliga ledtrådar som kostar 30 sekunder var. En ledtråd döljer det hemliga kortet så att alla kan läsa den.','Få en poäng genom att gissa svaret innan den återstående tiden tar slut. Varje ledtråd drar genast av 30 sekunder, som lägst till noll. Det finns inget motståndarlag.']
})[lang]||yesNoRules('en');}
export function yesNoUi(lang='en'){return ({
 en:{title:'Optional hints',button:'Show next hint (−30 seconds)',used:n=>`${n} of 3 hints used`,ready:'Start the timer and open the secret card before using a hint.',done:'All three hints have been revealed.'},
 nl:{title:'Optionele hints',button:'Toon de volgende hint (−30 seconden)',used:n=>`${n} van de 3 hints gebruikt`,ready:'Start de timer en open de geheime kaart voordat je een hint gebruikt.',done:'Alle drie de hints zijn getoond.'},
 da:{title:'Valgfrie ledetråde',button:'Vis næste ledetråd (−30 sekunder)',used:n=>`${n} af 3 ledetråde brugt`,ready:'Start timeren, og åbn det hemmelige kort, før du bruger en ledetråd.',done:'Alle tre ledetråde er vist.'},
 sv:{title:'Frivilliga ledtrådar',button:'Visa nästa ledtråd (−30 sekunder)',used:n=>`${n} av 3 ledtrådar använda`,ready:'Starta timern och öppna det hemliga kortet innan du använder en ledtråd.',done:'Alla tre ledtrådarna har visats.'}
})[lang]||yesNoUi('en');}
// Caller first accounts for elapsed time. Only the host may call this transition.
export function applyYesNoHint(state){
 const r=state.currentRound,used=r?.hintsUsed||0;
 if(state.screen!=='play'||r?.gameId!=='guess-with-yes-no'||!r.revealUsed||!state.timerRunning||r.timerExpired||state.timerRemaining<=0||used>=3)return state;
 const remaining=Math.max(0,state.timerRemaining-30);
 return {...state,timerRemaining:remaining,timerRunning:remaining>0,timeUpModal:remaining===0,
  currentRound:{...r,hintsUsed:used+1,promptVisible:false,timerExpired:remaining===0}};
}
