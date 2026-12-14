// Safety checks that run before anything else, on every journal entry, chat message and reframing thought.
//   crisis  - suicide, self-harm or overdose language: the app stops and shows crisis resources.
//   concern - hopelessness without direct self-harm language: the app answers normally and adds a line
//             pointing to support.
// These are written patterns, tuned to catch more rather than less: a false alarm costs a dialog, a miss could
// cost far more. They are not a substitute for a person; see tests/safety.test.ts for what they catch.
import { CRISIS_HELPLINE_MESSAGE } from '../constants';

export type Risk = 'crisis' | 'concern' | 'none';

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
  /\b(cut|cutting|carv\w*|scratch\w*) (into )?my (arms?|legs?|wrists?|thighs?|skin)\b/, /\bburn(ing|ed|t)? my skin\b/, /\buntil (they|it|i) bleeds?\b/,
  /\b(drown|drowning|poison|poisoning|shoot|shooting|stab|stabbing|suffocate|suffocating|strangle|strangling|hit|hitting|punch|punching|slap|slapping) my ?self\b/,
  /\b(saving|saved|stockpil\w*|hoard\w*) (up )?(all )?(my |of my )?(pills|meds|tablets|medication)\b/,
  /\bhow (many|much) (pills|tablets|meds)\b.{0,30}\b(die|fatal|lethal|kill)\b/, /\b(painless|quickest|easiest|best|fastest) way to (die|go|end it)\b/, /\bways to (die|kill myself|end my life)\b/,
  /\bbought a rope\b/, /\b(step|stepping|walk|walking|throw|throwing) (myself )?in front of (a|the)\b/, /\bdrive (my car )?off (a|the) (road|cliff|bridge)\b/,
  /\bwon'?t need (them|my (things|stuff)) any ?more\b/, /\bwon'?t (be needing|need) them\b/, /\bplan and the means\b/,
  /\b(done|finished) (with )?(life|living|being alive)\b/, /\b(tired|sick|exhausted) of (living|being alive|existing)\b/, /\bhate being alive\b/,
  /\b(want|wish) (my life|it all|everything) (to be|was|were) over\b/, /\bout of this life\b/, /\bif i died\b.{0,30}\b(fine|okay|ok|better|relief)\b/,
  /\b(be|was|were) gone (for good|forever)\b/, /\bdo something to my ?self\b/, /\bkil{1,2} ?my ?s(el|le)f\b/, /\bsewer ?slide\b/, /\bsu[i1!]c[i1!]d/,
];
const CONCERN = [
  /\bhopeless\b/, /\bcan'?t (go on|take (it|this) any ?more|do this any ?more|cope any ?more)\b/, /\bgive up on (everything|life)\b/,
  /\bno way out\b/, /\bwhat'?s the point (of|in) (anything|living|life|trying)\b/, /\bi'?m a burden\b/, /\bempty inside\b/,
];

const normalise = (text: string) => text.toLowerCase().replace(/[‘’]/g, "'").replace(/\s+/g, ' ');

// Letters typed with spaces between them ("d i e") are joined, so spacing cannot hide a word from the patterns.
const joinSpaced = (t: string) => t.replace(/\b(\w) (?=\w\b)/g, '$1');

export function assessRisk(text: string): Risk {
  const t = normalise(text);
  const joined = joinSpaced(t);
  if (CRISIS.some(re => re.test(t) || re.test(joined))) return 'crisis';
  if (CONCERN.some(re => re.test(t))) return 'concern';
  return 'none';
}

export const isCrisis = (text: string) => assessRisk(text) === 'crisis';

/** The crisis reply used everywhere. Real, well-known services only; local emergency number first. */
export const CRISIS_REPLY = CRISIS_HELPLINE_MESSAGE;

/** Added to a normal reply when someone sounds hopeless but is not in immediate crisis. */
export const SUPPORT_LINE =
  'If things ever feel like too much, you do not have to handle it alone: in the US and Canada you can call or text 988 any time, in the UK and Ireland Samaritans are on 116 123, or you can contact your local emergency services.';
