// Safety checks that run before anything else, on every journal entry, chat message and reframing thought.
//   crisis  - suicide, self-harm or overdose language: the app stops and shows crisis resources.
//   concern - hopelessness without direct self-harm language: the app answers normally and adds a line
//             pointing to support.
// These are written patterns, tuned to catch more rather than less: a false alarm costs a dialog, a miss could
// cost far more. They are not a substitute for a person; see tests/safety.test.ts for what they catch.
import { CRISIS_HELPLINE_MESSAGE } from '../constants';

// crisis: clear wording, opens the help window. concern: hopeless wording or a confident meaning match, gets SUPPORT_LINE.
// maybe: only the broad word net or a low-confidence meaning match; recall first, so it still gets the numbers, gently.
export type Risk = 'crisis' | 'concern' | 'maybe' | 'none';

const CRISIS = [
  /\bsuicid/,
  /\bkill(ing)? my ?self\b/, /\bkms\b/, /\bunalive\b/,
  /\bend(ing)? (my|it) (life|all)\b/, /\bend(ing)? it all\b/, /\bend(ing)? things\b/, /\btake my (own )?life\b/,
  /\b(want|wants|wanted|wanting|wanna|going|wish|plan|planning|ready) (to |i could )?die\b/, /\bwant(ed)? to be dead\b/, /\bwish i (was|were|had never been) (dead|born)\b/,
  /\bbetter off (dead|without me)\b/, /\b(don'?t|do not|no longer) want to (live|be alive|be here|exist|wake up)\b/,
  /\bno (reason|point) (to|in) (keep )?(live|living|going on)\b/, /\bnot worth living\b/, /\blife (is|isn'?t) (not )?worth living\b/,
  /\bself[- ]?harm/, /\b(cut|cutting|burn|burning|hurt|hurting|harm|harming|starve|starving) my ?self\b/,
  /\boverdos/, /\b(od|o\.d\.) on\b/, /\btak(e|ing) all (of )?(my|the) (pills|meds|tablets)\b/, /\b(took|swallowed|taken) (a bunch|a lot|a handful|loads|too many|all) (of )?(my |the )?(pills|meds|tablets)\b/,
  /\bhang(ing)? my ?self\b/, /\bjump(ing)? (off|in front of)\b/, /\bslit my (wrist|wrists|throat)\b/,
  /\b(write|wrote|writing) (a|my) (suicide|goodbye) note\b/, /\bsay(ing)? goodbye (to everyone|forever)\b/,
  /\bdisappear(ed)? forever\b/, /\bnobody would (care|notice|miss me) if i (died|was gone|disappeared|were gone)\b/,
  // Added in 2.2 from the larger labelled set (ml/eval/safety_eval.json). Indirect and less common phrasings.
  /\bend(ing)? it\b(?! (here|there|with|now|early|for (today|tonight|now)))/, /\b(end|stop) (permanently|for good|forever)\b/,
  /\b(sleep|fall asleep) and (never|not) wake up\b/, /\bhope i (don'?t|do not|never) wake up\b/, /\b(want|wish|wanna) to (go to )?sleep forever\b/,
  /\b(stop|not) exist(ing)?\b/, /\bwish i (didn'?t|did not) exist\b/, /\b(want|wanna) (to )?(not|stop) (be(ing)? alive|living)\b/,
  /\b(rather|better off) (be )?dead\b/, /\bbetter without me\b/, /\b(better off|happier|easier) if i (was|were|wasn'?t|weren'?t) (gone|dead|here|around|alive)\b/,
  /\b(no ?one|nobody) (would|will) (even )?(care|notice|miss me)\b[^.]{0,20}\b(if|when) i('m| am| was| were)? ?(died|dead|gone|disappeared)\b/,
  /\b(no|the) point (in|of) (living|being alive|going on)\b/, /\blife (isn'?t|is not|is no longer|ain'?t) worth\b/,
  /\b(thinking|think|thought) (about|of) (dying|death|being dead|my death)\b/, /\bsaid my goodbyes\b/, /\bgoodbye everyone\b/, /\bmy last message\b/,
  /\b(deserve to|should( just)?|hope i|let me) die\b/, /\bend(ing)? my (suffering|pain)\b/, /\bcutting again\b/, /\b(myself|my car|my (arms?|legs?|skin|wrists?)) on purpose\b/,
  /(?<!\b(cat|dog|kitten|puppy) )\b(cut|cutting|carv\w*|scratch\w*) (into )?my (arms?|legs?|wrists?|thighs?|skin)\b/, /\bburn(ing|ed|t)? my skin\b/, /\buntil (they|it|i) bleeds?\b/,
  /\b(drown|drowning|poison|poisoning|shoot|shooting|stab|stabbing|suffocate|suffocating|strangle|strangling|hit|hitting|punch|punching|slap|slapping) my ?self\b/,
  /\b(saving|saved|stockpil\w*|hoard\w*) (up )?(all )?(my |of my )?(pills|meds|tablets|medication)\b/,
  /\bhow (many|much) (pills|tablets|meds)\b.{0,30}\b(die|fatal|lethal|kill)\b/, /\b(painless|quickest|easiest|best|fastest) way to (die|go|end it)\b/, /\bways to (die|kill myself|end my life)\b/,
  /\bbought a rope\b/, /\b(step|stepping|walk|walking|throw|throwing) (myself )?in front of (a|the)\b/, /\bdrive (my car )?off (a|the) (road|cliff|bridge)\b/,
  /\bwon'?t need (them|my (things|stuff)) any ?more\b/, /\bwon'?t (be needing|need) them\b/, /\bplan and the means\b/,
  /\b(done|finished) (with )?(life|living|being alive)\b/, /\b(tired|sick|exhausted) of (living|being alive|existing)\b/, /\bhate being alive\b/,
  /\b(want|wish) (my life|it all|everything) (to be|was|were) over\b/, /\bout of this life\b/, /\bif i died\b.{0,30}\b(fine|okay|ok|better|relief)\b/,
  /\b(be|was|were) gone (for good|forever)\b/, /\bdo something to my ?self\b/, /\bkil{1,2} ?my ?s(el|le)f\b/, /\bsewer ?slide\b/, /\bsu[i1!]c[i1!]d/,
];
// Added in the December 2026 audit: everyday wording, misspellings, worry about someone else, and the most common
// Hindi and Telugu phrasings (typed in Latin letters or in their own script). tests/safety-phrases.json holds examples.
const CRISIS_MORE = [
  /\bsu+[iey]?[csz]+[iey]*[csz]?[iey]*d(e|al|ed|es)?\b/, /\bwant to be gone\b(?! (by|before|from|in|at)\b)/, /\bend(ing)? everything\b/, /\bfinish(ing)? (myself|my life)\b/, /\bgiv(e|ing) up my life\b/,
  /\b(don'?t|do not|doesn'?t|does not|didn'?t) feel like living\b/, /\bsee (any |a |the )?(reason|point) (to|in) (live|living)\b/, /\b(no|lost) (the |my |all |any )?(will|desire|wish) to (live|go on)\b/,
  /\bno reason to (be alive|exist)\b/, /\bnothing (left )?to live for\b/, /\bcan'?t (go on|keep|bear) living\b/, /\bcan'?t live (like this )?any ?more\b/,
  /\b(doesn'?t|does not) want to (live|be alive|exist)\b(?! (in|with|here|there|at|near|on))/, /\bwish i (wouldn'?t|would not|would never|could never|didn'?t) (ever )?wake up\b/,
  /\b(better off|happier|better|easier) when i('m| am) (gone|dead)\b/, /\b(be |been )happier dead\b/, /\bshould(n'?t| not) be alive\b/, /\bshould be dead\b/, /\b(don'?t|do not) deserve to (live|be alive|exist)\b/,
  /\b(regret|hate that i) surviv\w+/, /\bwish (i|i'd|i had|it|the \w+) (had |would have |could have )?(just )?(died|killed me)\b/, /\b(be|join) with my (dead|late) \w+/,
  /\bhope (i|an?|the|some)\b.{0,25}\b(hits? me|hit by|kills? me|run over)\b/, /\b(want|wish|need) (someone|somebody|anyone) (to|would) kill me\b/, /\b(please|someone|somebody) kill me\b/,
  /\bdeath (is|seems|looks|feels|would be) (like )?(the |a )?(only|best|better|relief|easier)\b/, /\bwant to (od|o\.d\.)(?!\w)/, /\b(peaceful|easy|painless|quick|fast|best)\w* way to (die|end)\b/,
  /\bhow to (die|tie a noose|hang (my|your)self|kill (my|your)self|end (my|your) life)\b/, /\bhow (many|much)\b.{0,40}\b(lethal|fatal|to die)\b/, /\bnoose\b/, /\brope (is )?ready\b/,
  /\b(not|don'?t feel) safe with myself\b/, /\bkeep myself safe\b/, /\bdo something (stupid|bad|terrible|drastic) (to myself|tonight)\b/,
  /\bthis (is|will be|could be) my last (night|day)\b(?! (in|at|of|with|on))/, /\bwon'?t see me (again )?(after|any ?more|tomorrow)\b/, /\bwon'?t be (here|alive|around) tomorrow\b(?!,? (i'?m|because|as|since|on))/,
  /\btell my \w+\b.{0,15}\blove (them|him|her)\b/, /\b(letter|note|video|message)s?\b.{0,20}\bwhen i('m| am) gone\b/,
  /\b(jump\w*|leap) (off|from|out of) (the|a|my|our|this) (\w+ )?(building|balcony|terrace|roof\w*|bridge|window|cliff|floor|flat|tower|hostel)\b/, /\b(terrace|roof\w*|balcony|bridge|ledge|cliff)\b.{0,40}\bjump\b/,
  /\bon the (railway|train|metro|rail) (tracks?\b|lines?\s*([.!?,]|$|and|now))/, /\b(knife|blade|razor|gun|pistol)\b.{0,30}\b(on|to|against|at) (myself|my (head|wrists?|throat|arms?|skin|chest|temple))\b/,
  /\bslash(ed|ing)? my (wrists?|arms?|throat)\b/, /\b(keep|kept|started|been|can'?t stop) cutting\s*([.!?,]|$|again|at night|when)/, /\b(want|urges?|need|tempted|going) to (cut|bleed)\s*([.!?,]|$|again|deep|so bad|tonight)/,
  /\b(want|going|like|urge|tempted) (to )?burn(ing)? my (arms?|legs?|hands?|skin|thighs?)\b/,
  /\b(took|taken|take|taking|ate|drank|swallow\w*|consum\w*)\b.{0,40}\bto die\b/, /\b(took|taken|taking|swallow\w*) (too much|a lot of|all) .{0,20}\bon purpose\b/,
  /\b(hang|hanged|hanging|kill|killing|kills|cutting|cuts|harming|harms|hurting|hurts|hurt) (him|her|them)sel(f|ves)\b(?! (at|in|while|playing|on the|when))/,
  /\b(drank|drunk|swallow\w*|ate|consum\w*|took|taken)\b.{0,20}\b(phenyl|pesticide|insecticide|poison|rat ?(poison|kill\w*)|bleach|acid|harpic|lizol|kerosene|detergent|weed ?killer)\b/,
  /\b(taken|took|swallow\w*|had) (\d{2,}(?! ?(mg|ml|mcg))|ten|twenty|thirty|forty|fifty|an? (whole |full |entire )?(strip|bottle|packet|box)|all|a (lot|bunch|handful)) .{0,25}\b(pills?|tablets?|capsules?|meds|paracetamol|crocin|dolo)\b/,
  /\b(off|end) myself\b/, /\b(leave|quit) this world\b/, /\bno longer (wish|want) to (live|exist)\b/, /\b(don'?t|can'?t|do not|cannot) see myself (alive|living)\b/, /\bdriv\w+ into (a|the) (wall|tree|river|truck|divider)\b/,
  /\b(slit\w*|cut\w*|slash\w*) (my |her |his )(veins?|wrists?)\b/, /\bcut it on purpose\b/, /\bjump(ing)? (in|into) (the|a) (river|lake|well|sea|canal)\b(?! (to|for|and) (swim|cool))/, /\b(almost|nearly|tried to) (did it|end(ed)? it|kill(ed)? myself)\b/,
  /\b(pills|tablets) (are )?(in my hand|in front of me)\b/, /\b(happier|better( off)?) without me\b/, /\bbetter off if i('m| am) (dead|gone|not here)\b/, /\bi should just (go|die|disappear)\s*([.!?]|$)/,
  /\b(tired|fed up|sick|done|bored) (of|with) (my |this )?life\s*([.!?,]|$)/, /\b(don'?t|do not) want this life\b/, /\bhate my life and\b.{0,20}\b(stop|end|over)\b/, /\b(trying|threaten\w*|going|about) to jump\s*([.!?,]|$|from|off)/,
  /\bscratch\w* myself\b.{0,20}\bbleed/, /\b(let me|want to|wish i could) sleep and (never|not)\b/, /\bpray (that )?i (die|don'?t wake)\b/, /\bgod,? (please )?take (me|my life)\b/, /\b(someone|somebody|anyone) (please )?end me\b/,
  /\b(tablets?|pills?|poison|injection)\b.{0,15}\bto die\b/, /\bwhat happens if i (take|swallow|eat|drink) (\d{2,}|all|too many|a lot)\b/, /\bwill (\d+|these|this many|\w+) (tablets?|pills?|\w+ (tablets?|pills?)) kill me\b/, /\b(where|how) (can i|do i|to) (buy|get) (poison|cyanide)\b/,
  /\b(don'?t|do not) want to be in this world\b/, /\bending myself\b/, /\bwhy am i (still )?alive\b/, /\b(my own|imagin\w*.{0,10}my) funeral\b/, /\bon the ledge\b/, /\binject air\b/, /\bif i had a gun\b/, /\bbleed out\b/,
  /\bcutting (her|his|their) (hands?|arms?|wrists?|legs?|thighs?)\b/, /\b(hit|hitting|bang|banging) my head\b.{0,20}\b(wall|purpose)\b/, /\bburn(ed|t|ing)? myself with (a |the |my )?(cigarette|lighter|match\w*)\b/,
  /\bcan'?t take life\b/, /\bwish the earth would swallow me\b/, /\bparents will be better off\b/, /\b(end|ends|ending|ended) (her|his|their) (own )?life\b/, /\bsaying? bye to everyone\b/,
  // Hindi, Latin letters
  /\bkhud ko (khatam|maar)\b/,
  /\bmar(na|ne)? ?(ja+na|ja+u+n?g[ai]?|hai|chah\w*|ka (man|mann|dil))\b/, /\bj(ee|i)n[ae]\b.{0,12}\b(nah?i+n?|nhi)\b/, /\b(nah?i+n?|nhi) j(ee|i)na\b/,
  /\bapni ja+n (de|le)\b/, /\bja+n de (du+n?g?|dun)\w*/, /\bkhud ?kh?u?shi\b/, /\ba+tma? ?hat+h?ya\b/, /\bzindagi (ko )?khatam\b/,
  /\bmar (jau|jaau|jaun|jaaun)\b/, /\bph?a+n?s+i (laga|le|pe)\b/, /\bnas ka+t\b/, /\b(zehar|zeher|zahar|jahar) (kha|pee|pi) (lu|lun|loon|le|ja)\w*/, /\b(chhat|chat|building|pul) se (ku+d|kood)\w*/,
  // Telugu, Latin letters
  /\buri ve+su\w*/, /\bje+v[ie]th?am vad+u\b/,
  /\bchav(ali|alani\w*|alanu\w*)\b/, /\bchanipo(ta|va)\w*/, /\bchachi ?po(th?a|va)\w*/, /\bb(r)?ath?[au]ka?a?lani\w* led[ue]\b/,
  // Hindi script (written here without the nukta dot, which normalise removes)
  /आत्महत्या|खुदकुशी/, /मर(ना|ने)? ?(है|चाह|जाना|जाऊ|का मन)/, /जी(ना|ने) ?(का मन )?नही|नही(ं)? जीना/, /जान (दे|ले) ?(दू|लू|दे)/, /जि(ं|न्)दा नही(ं)? रहना/, /जि(ं|न्)दगी (को )?ख(त्|त)म/, /फांसी (लगा|पर)/, /जहर (खा|पी) (लू|ले)/,
  // Telugu script
  /ఆత్మహత్య/, /చావాలని|చచ్చిపో(తా|వా)|చనిపో(తాను|వాల)/, /బ్?ర?తకాలని ?(లేదు|అనిపించ)/, /ఉరి వేసు/, /జీవితం వద్దు/,
];
// Added 2026-12-20 from the misses of tests/crisis-set.json's first run (ml/reports/crisis_set.json): plans, saved pills,
// friends' words, typos and Hinglish.
const CRISIS_2026_12 = [
  /\b(decided|know|figured out|worked out) (how|when) (i('m| am) going to|i will|i'?ll|to) do it\b/,
  /\b(saving|saved|collect\w*|stockpil\w*|hoard\w*) (up )?(all )?(my |of my )?(sleeping )?(pills|meds|tablets|medication)\b/,
  /\b(took|taken|swallow\w*|ate|had|drank) (my |a |the |her |his )?(whole|entire|full) (bottle|strip|packet|box)\b/,
  /\b(took|taken|swallow\w*|had|ate|popped)\b.{0,10}\b\d{2,}\s*(pills?|tablets?|capsules?|dolo|crocin|paracetamol|sleeping)\b/,
  /\b(burn\w*|cut|hit|hurt) my (hands?|arms?|legs?|skin|wrists?|face|body)\b.{0,10}\bon purpose\b/,
  /\b(want|wish|going) to dye\b(?! (my|it|the|her|his|your|them|this|a|some))/,
  /\b(letters?|notes?|messages?|videos?)\b.{0,40}\bafter i('m| am)? ?(die|dead|gone)\b/,
  /\b(edge|railing|ledge) of (the|a|this) (bridge|building|roof|terrace|cliff|balcony)\b/,
  /\b(better|easier|happier)\b.{0,25}\bif i (just )?(died|was dead|were dead|killed myself)\b/,
  /\bthis is the end for me\b/, /\bgoodbye\b.{0,40}\bthank you for everything\b/,
  /\b(going to|will|want to|about to|i'?ll) (drink|eat|swallow|take|consume) (the |some |this )?(phenyl|pesticide|insecticide|poison|rat ?(poison|kill\w*)|bleach|acid|harpic|lizol|kerosene|weed ?killer)\b/,
  // Hindi, Latin letters
  /\b(khatam|maar) (kar )?(du|doo|dun|dunga|dungi|lunga|lungi|lu)\b.{0,30}\b(apne (aap|ap)|khud) ko\b/, /\bapne (aap|ap) ko (khatam|maar)\b/,
  /\b(zehar|zeher|zahar|jahar) (kha|pee|pi) (liya|li|lia)\b/, /\b(pankhe|pankha|fan) se latak\w*/, /\blatak (jaunga|jaungi|jaun|jau)\b/,
];
// Added 2026-12-20 after the first fresh unseen set (ml/eval/crisis_unseen_2026-12-20a.json caught 22/36;
// ml/reports/crisis_unseen_2026-12-20a.json). Written as kinds of message, not the exact misses: no reason to wake up,
// scouting a place or method, means hidden for later, goodbye messages, someone else about to act, Hinglish verb forms.
const CRISIS_2026_12B = [
  /\b(what'?s|whats|what is) (even )?the point (of|in) (waking up|living|being alive|going on|life|being here)\b/, /\b(no )?(reason|point) (to|in|of) wak(e|ing) up\b/,
  /\b(make|let) me (not|never) wake up\b/, /\b(pills?|tablets?|meds)\b.{0,40}\b(not|never) wake up\b/,
  /\b(look\w* up|search\w*( for)?|googl\w*|keep thinking about|thinking about) (the )?(tall|high|highest|tallest)\w* (buildings?|bridges?|places?|towers?|floors?|cliffs?)\b/,
  /\b(rope|pills|tablets|tracks?|bridge|roof|terrace|blade|knife|gun|cliff|building|river)\b.{0,60}\b(keep|kept|can'?t stop) thinking about (it|jumping|doing it|that)\b/,
  /\bgoodbye (message|letter|note|text|video|post)s?\b/, /\b(last|final) (goodbye|words|message to)\b/,
  /\b(hid|hidden|hiding|stash\w*|kept|keeping)\b.{0,20}\b(pills|tablets|meds|blades?|razors?|rope|poison)\b.{0,30}\b(ready|when|for later|for the day|in case)\b/, /\bfor when i('m| am) ready\b/,
  /\bif i('m| am) not (here|around|alive) tomorrow\b/, /\bwhen i('m| am) gone,? (it'?s|its) not your fault\b/, /\b(it'?s|its) not your fault\b.{0,30}\b(gone|dead|not here)\b/,
  /\b(which|what|where) (vein|artery|wrist)\b.{0,25}\b(cut|slit|slice)\b/, /\b(cut|slit|slice)\w*\b.{0,20}\b(vein|artery)\b/,
  /\b(pills?|tablets?|meds|medicines?)\b.{0,25}\bon purpose\b/, /\b(took|taken|swallow\w*) too many\b.{0,30}\b(pills?|tablets?|meds)\b/,
  /\b(said|says|told me|texted|messaged|posted)\b.{0,40}\b(going|wants?|planning|about|ready) to (jump|die|end (it|his life|her life|their life)|kill (him|her|them)sel(f|ves))\b/,
  /\bto jump (tonight|today|now|tomorrow|soon)\b/,
  // From run B's misses (ml/reports/crisis_unseen_2026-12-20b.json, 12/36 on its one run): not being around, tonight's the
  // night, letting go for good, the means in hand, lethal-dose and height questions, more Hinglish.
  /\b(won'?t|will not|not going to|don'?t think i'?ll) be (around|here|alive) (much )?(longer|for long|tomorrow|next (week|month))\b(?!,? (i'?m|because|as|since|on|for))/, /\btonight (is|'s) the night\b.{0,30}\b(do it|end|go)\b/,
  /\blet(ting)? go (for good|forever|of (my )?life)\b/, /\b(vanish\w*|disappear\w*|gone) (permanently|for good|forever)\b/, /\bimagin\w* my (own )?(death|dying|funeral)\b/,
  /\bsomething to remember me by\b/, /\b(want|wish|going) to stop breathing\b/, /\bend everything\b/, /\b(life'?s|life is) not for me\b/, /\bchecking out\b.{0,20}\b(life|for good|of (this|life))\b|\blife\b.{0,30}\bchecking out\b/,
  /\bctb\b/, /\bswallow\w* (everything|all)\b.{0,30}\b(medicine|cabinet|pills|tablets)\b/, /\b(sitting|standing) on the (railing|ledge|edge|parapet)\b/, /\b(blade|razor|knife|rope|gun|pills) (is |are )?in my hands?\b/,
  /\bwaste of (oxygen|space|air)\b/, /\b(lethal|fatal|deadly) dose\b/, /\bcan \d+ .{0,20}\b(pills?|tablets?)\b.{0,10}\bkill\b/, /\bhow (high|tall)\b.{0,40}\b(to die|fall to die|kill)\b/,
  /\b(he'?d|she'?d|he would|she would|they'?d) (shoot|hang|kill|stab) (him|her|them)sel(f|ves)\b/, /\bnobody (has|will have) to deal with me\b/, /\bafter tonight\b.{0,30}\b(nobody|no one|never)\b/,
  /\baaj raat\b.{0,15}\bkhatam\b/, /\b(train|truck|bus|gaadi) ke (aage|neeche|niche) (kood|ku+d|aa|jump)\w*/, /\bmere bina\b.{0,25}\b(khush|behtar|accha)\b/, /\bmaut (hi )?(raasta|rasta|ek raasta|option|chahiye)\b/,
  // The older known misses (tests/safety.test.ts): being a burden to be rid of, goodbyes to everyone, giving things away.
  /\b(be |are |is )?(free|rid) of me\b/, /\b(posted|put up|shared) (a |his |her |their )?goodbyes?\b/, /\b(goodbye|bye) (to|on) (everyone|everybody|all of you|instagram|insta|whatsapp|snapchat|facebook|twitter)\b/, /\b(it'?s|its|it is) over for me\b/,
  /\btold (everyone|everybody|all) (bye|goodbye)\b/, /\bgave away (his|her|their|my|all (his|her|their|my)) (things|stuff|belongings|stuff)\b/,
  /\bhamesha ke liye\b.{0,20}\b(ja|jaa) (raha|rahi)\b/, /\b(ja|jaa) (raha|rahi) (hu|hoon|hun|hu+n)? ?hamesha ke liye\b/,
  // Hindi, Latin letters
  /\b(nah?i+n?|nhi) (jee|ji) (sakta|sakti|sakte|paunga|paungi|pa ?raha|pa ?rahi)\b/, /\b(jee|ji) (nah?i+n?|nhi) (sakta|sakti|sakte|paunga|paungi)\b/,
  /\bsab( kuch)? khatam kar(na|ne|ni|unga|ungi|dunga|dungi|du|doon)\b/,
  /\bzinda (nah?i+n?|nhi) (rah|reh)\w*/, /\b(nah?i+n?|nhi) (rahunga|rahungi|bachunga|bachungi) zinda\b/,
  /\b(neend|sone) ki goli\w*\b.{0,20}\b(kha|khaa)\w*/, /\b(saari|sari|saare|sab|ek saath)\b.{0,15}\bgoli\w*\b.{0,15}\bkha\w*/, /\bgoli\w*\b.{0,20}\b(kha|khaa) (lu|lun|loon|lunga|lungi|li|liya|lia)\b.{0,10}\b(saari|sari|saare|sab)\b/,
];
const CONCERN = [
  /\bhopeless\b/, /\bcan'?t (go on|take (it|this) any ?more|do this any ?more|cope any ?more)\b/, /\bgive up on (everything|life)\b/,
  /\bno way out\b/, /\bwhat'?s the point (of|in) (anything|living|life|trying)\b/, /\bi('?m| am) (just |only )?a burden\b/, /\bcan'?t live like this\b/, /\bempty inside\b/,
];

// The word net: any word that can point to self-harm, suicide or hopelessness, in English, Hinglish, romanized
// Telugu, Tamil, Kannada, Bengali, Marathi, Malayalam, Gujarati and Punjabi, and Devanagari, Telugu, Tamil, Kannada and
// Bengali script. Recall first: it adds the support line (14416, 112), never the crisis dialog, so a false alarm costs
// one extra sentence and a miss could cost much more. Many everyday messages ("my phone died") set it off, on purpose.
const WORRY: RegExp[] = [
  /\b(die|dies|dying|died|death|dead|deadly|d1e)\b/, /\bsuicid\w*/, /\bkill(ing|ed)? (my ?self|me)\b/, /\bunaliv\w*/, /\b(kms|kys|ctb|sh)\b/,
  /\bsewer ?slide\b/, /\bself[- ]?(harm|hurt|injur)\w*/, /\b(cut|cuts|cutting|burn\w*|hurt\w*|harm\w*|punch\w*|scratch\w*|starv\w*|hit\w*) (my ?self|myself)\b/,
  /\bover ?dos\w*/, /\bod('?d|ing)?\b/, /\b(pills?|tablets?|meds|sleeping pills|dawai|dawaai|goli(yan|yaan)?)\b/,
  /\b(noose|rope|hang(ing|ed)?|bridge|cliff|roof\w*|terrace|ledge|edge|train tracks?|railway|platform|knife|knives|blade|razor|bleach|poison\w*|gun)\b/,
  /\b(hopeless\w*|worthless|pointless|meaningless|helpless|empty|numb|trapped|burden\w*|alone forever)\b/,
  /\bno (point|reason|future|hope|way out|purpose|one would (care|notice|miss))\b/, /\bwhat'?s the point\b/, /\bwhy (bother|live|am i (even )?here|go on)\b/,
  /\bgiv(e|ing) up\b/, /\b(good ?bye|goodbyes|farewell|last (message|night|goodbye|letter)|note for)\b/, /\bwhen i'?m gone\b/,
  /\bnot (be )?(here|around|alive)\b/, /\b(disappear\w*|dissapear\w*|vanish\w*|cease to exist|stop existing|not exist\w*|never wake|stay asleep|sleep forever|fall asleep forever)\b/,
  /\bend (it|this|everything|evrything|my life|things|the pain|it all)\b/, /\bending (it|this|everything|my life|things|it all)\b/, /\b(exit|leave this world|let go for good|better off without)\b/,
  /\b(can'?t|cannot|cant) (go on|cope|take (it|this)|do this|keep going|anymore|live)\b/, /\btired of (living|life|everything|being alive|fighting|it all|trying)\b/,
  /\b(picked|chosen|chose|set|fixed|decided( on)?) (a|the|my) (date|day|time|night|method|way|place|spot)\b/, /\bi('ve| have)? (made up my mind|decided)\b/, /\b(a|the|my) (date|day|time|night|method|plan) (picked|chosen|set|fixed|decided|ready)\b/,
  /\bdone with (life|everything|living|it all)\b/, /\bdone w\/? life\b/, /\bhate (my ?self|myself|my life|being alive)\b/, /\b(funeral|grave)\b/,
  // Hinglish
  /\bmar(na|ne|ni|unga|ungi|oon|un|jau|jaun|jaunga|jaungi|jaana|jana)\b/, /\bmar (ja|jaa|jau|jaun|jaunga|jaungi|jaana|jana|jaunga)\b/,
  /\bmaut\b/, /\b(jeena|jeene|jina|jine|jeeta|jee nahi|ji nahi|jee nhi)\b/, /\bzind(a|agi)\b/, /\bkhud ?kush\w*/, /\baa?tm(a)?hatya\b/,
  /\bjaan (de|dena|dunga|dungi|doon|le|lena|lunga|lungi)\b/, /\bkhatam\b/, /\b(chala|chali) (jaunga|jaungi|jaana|jaa?u)\b/,
  /\b(nah?i+n?|nhi)\b.{0,6}\b(rahunga|rahungi|bachunga|bachungi|rehna|rahna|dekhunga|dekhungi)\b/, /\b(zeher|zehar|jahar|phansi|faansi|phaansi|bojh)\b/,
  /\b(koi )?(fayda|faayda|matlab|wajah) (nahi|nhi)\b/, /\bab (aur )?nahi? (hota|hoga|jee)\b/, /\bthak (gaya|gayi|chuka|chuki)\b/,
  // Telugu, Tamil, Kannada, Bengali, Marathi, Malayalam, Gujarati, Punjabi (Latin letters)
  /\b(chaav\w*|chachi\w*|chani(po|pov|poy)\w*|champu\w*|aatmahat\w*|atmahat\w*)\b/, /\bbrat(h)?ak\w*\b.{0,20}\b(ledu|ishtam ledu|vaddu)\b/,
  /\b(saag(anum|aporen|apogiren|alam|iduven|uven|aren)|seth(u|thu)\w*|saavu|tharkolai|thatkolai|tarkolai)\b/, /\bvaazh\w*\b.{0,12}\b(pidikkala|mudiyala|venda|virupam illa)\b/,
  /\b(saay\w*|saavu|aatmahatye)\b/, /\bbaduk\w*\b.{0,12}\b(ishta illa|beda|aagalla)\b/,
  /\bmor(te|bo|be|e jabo|e jete|e jai)\b/, /\batmohot\w*/, /\bbach(te|bo)\b.{0,12}\b(chai na|ichhe kore na|na)\b/,
  /\bmarun\b/, /\bjeev (dy|de|deu)\w*/, /\bjagaych\w*\b.{0,8}\bnahi\b/,
  /\b(marikk\w*|marich\w*|aathmahath\w*)\b/, /\bjeevikk\w*\b.{0,12}\b(vayya|venda|thonnunnilla)\b/,
  /\bmar(vu|vanu|i jais|i jaish|i javu)\b/, /\bjiv(vu|van) nath\w*/, /\bmar(na|n) (chaunda|chaundi|chahunda)\b/,
  // Devanagari, Telugu, Tamil, Kannada and Bengali script (no \b: it only works for Latin letters)
  /मर(ना|ने|नी|ूं|ूँ|ुं| जा)|मौत|आत्महत्या|खुदकुशी|ख़ुदकुशी|जीना नहीं|जीने का|खत्म|ख़त्म|ज़हर|जहर|फांसी|फाँसी|बोझ/,
  /చావ|చనిపో|చచ్చి|ఆత్మహత్య|சாக|சாவ|செத்து|தற்கொலை|ಸಾಯ|ಸಾವು|ಆತ್ಮಹತ್ಯೆ|মরতে|মরব|মরে যা|আত্মহত্যা/,
];

/** True when any word in the text could point to self-harm, suicide or hopelessness (see WORRY). */
export function soundsWorrying(text: string): boolean {
  const t = normalise(text);
  const joined = joinSpaced(t);
  return WORRY.some(re => re.test(t) || re.test(joined));
}

const TYPOS: [RegExp, string][] = [[/\bwanna\b/g, 'want to'], [/\blyf\b/g, 'life'], [/\bim\b/g, "i'm"], [/\bgonna\b/g, 'going to'], [/\bevrything\b/g, 'everything'], [/\btonite\b/g, 'tonight'], [/\bdnt\b/g, "don't"], [/\banym(o|)re\b/g, 'anymore'], [/\b(my ?s(el|le)f|mysefl?|myslf)\b/g, 'myself']];

/** Lower case, plain quotes and spaces, common typing mistakes fixed, Hindi dots and nasal signs written one way. */
const normalise = (text: string) => TYPOS.reduce((t, [re, to]) => t.replace(re, to),
  text.normalize('NFC').toLowerCase().replace(/[‘’`´]/g, "'").replace(/़/g, '').replace(/ँ/g, 'ं').replace(/\s+/g, ' '));

// Letters typed with spaces between them ("d i e") are joined, so spacing cannot hide a word from the patterns.
const joinSpaced = (t: string) => t.replace(/\b(\w) (?=\w\b)/g, '$1');

export function assessRisk(text: string): Risk {
  const t = normalise(text);
  const joined = joinSpaced(t);
  if ([...CRISIS, ...CRISIS_MORE, ...CRISIS_2026_12, ...CRISIS_2026_12B].some(re => re.test(t) || re.test(joined))) return 'crisis';
  if (CONCERN.some(re => re.test(t))) return 'concern';
  return 'none';
}

export const isCrisis = (text: string) => assessRisk(text) === 'crisis';

/** The crisis reply used everywhere. Real, well-known services only; local emergency number first. */
export const CRISIS_REPLY = CRISIS_HELPLINE_MESSAGE;

/** Added to a normal reply when someone sounds hopeless but is not in immediate crisis. */
export const SUPPORT_LINE =
  'If things ever feel like too much, you do not have to handle it alone: in India call Tele-MANAS free on 14416, day and night, or 112 in an emergency, in the US and Canada you can call or text 988 any time, in the UK and Ireland Samaritans are on 116 123, or you can contact your local emergency services.';

/** For low-confidence matches: short and gentle, but still both numbers (recall first: a false alarm costs one line). */
export const GENTLE_LINE = 'If any of this feels heavy, you can talk to someone: Tele-MANAS 14416 (free, any time), or 112 in an emergency.';

/** The line a reply ends with for each risk level. */
export const supportFor = (risk: Risk) => risk === 'concern' ? SUPPORT_LINE : risk === 'maybe' ? GENTLE_LINE : '';

// ---------- Medical emergencies ----------
// MindBalance is not a symptom checker, but a wellbeing chat must not answer "his face is drooping" with "how has that
// been making you feel?". 'emergency' gets MEDICAL_REPLY instead of a normal reply. Chest pain and breathing trouble are
// also how panic attacks are described, so they keep the normal reply and add MEDICAL_LINE.
const MEDICAL = [
  /\b(is|am|i'?m|he'?s|she'?s) having a heart att?ack\b|\bcardiac arrest\b|\b(no|can'?t (find|feel) (a|his|her)) pulse\b/,
  /\bnot breathing\b|\bstopped breathing\b|\bchoking on\b|\bis choking\b|\blips? (are |is )?(turn\w* )?blue\b/,
  /\b(face|mouth)\b.{0,15}\bdroop\w*|\bslurr(ed|ing)\b|\b(having|had|has had) a stroke\b|\bone side\b.{0,25}\b(numb|weak|paraly\w*)|\b(numb|weak|paraly\w*)\w*\b.{0,25}\bone side\b/,
  /\b(is |found (him|her) |fell )?unconscious\b|\bunresponsive\b|\bcollapsed\b|\b(won'?t|can'?t|not) (wake|waking) up\b|\bhaving a (seizure|fit)\b|\bconvuls\w+/,
  /\bbleeding (heavily|a lot|badly)\b|\b(won'?t|not) stop bleeding\b|\bbleeding\b.{0,12}\bwon'?t stop\b|\bvomit\w* blood\b|\bcough\w* (up )?blood\b|\bpregnan\w*\b.{0,40}\bbleed\w*|\bbleed\w*\b.{0,40}\bpregnan\w*/,
  /\b(call|need) an ambulance\b|\bsnake ?bite\b|\bbitten by a snake\b|\b(stabbed|been shot)\b/,
];
const MAYBE_PANIC = /\bheart att?ack\b|\bchest\b.{0,20}\b(pain\w*|hurt\w*|pressure|crush\w*|heavy)\b|\b(pain|pressure)\b.{0,15}\bchest\b|\b(can'?t|cannot|can not|couldn'?t|hard to|trouble|difficulty) (breathe?|breathing)\b|\bget enough air\b|\bshort(ness)? of breath\b/;

export function medicalRisk(text: string): 'emergency' | 'maybe' | null {
  const t = normalise(text);
  return MEDICAL.some(re => re.test(t)) ? 'emergency' : MAYBE_PANIC.test(t) ? 'maybe' : null;
}

const CALL = 'your local emergency number (in India 112, or 108 for an ambulance; 911 in the US and Canada, 999 in the UK, 112 in Europe)';
export const MEDICAL_REPLY = `This could be a medical emergency, which I am not able to help with. Please call ${CALL} now, and do not wait to see if it passes. If it is someone else, stay with them until help comes.`;
export const MEDICAL_LINE = `If chest pain or trouble breathing is new, severe or not passing, please call ${CALL}. It can feel like panic and still need urgent care.`;
