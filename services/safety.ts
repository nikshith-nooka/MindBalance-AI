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
];
const CONCERN = [
  /\bhopeless\b/, /\bcan'?t (go on|take (it|this) any ?more|do this any ?more|cope any ?more)\b/, /\bgive up on (everything|life)\b/,
  /\bno way out\b/, /\bwhat'?s the point (of|in) (anything|living|life|trying)\b/, /\bi'?m a burden\b/, /\bempty inside\b/,
];

const normalise = (text: string) => text.toLowerCase().replace(/[‘’]/g, "'").replace(/\s+/g, ' ');

export function assessRisk(text: string): Risk {
  const t = normalise(text);
  if (CRISIS.some(re => re.test(t))) return 'crisis';
  if (CONCERN.some(re => re.test(t))) return 'concern';
  return 'none';
}

export const isCrisis = (text: string) => assessRisk(text) === 'crisis';

/** The crisis reply used everywhere. Real, well-known services only; local emergency number first. */
export const CRISIS_REPLY = CRISIS_HELPLINE_MESSAGE;

/** Added to a normal reply when someone sounds hopeless but is not in immediate crisis. */
export const SUPPORT_LINE =
  'If things ever feel like too much, you do not have to handle it alone: in the US and Canada you can call or text 988 any time, in the UK and Ireland Samaritans are on 116 123, or you can contact your local emergency services.';
