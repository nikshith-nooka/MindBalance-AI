// Written support notes for the Companion chat. Each topic has example messages (what someone might write),
// and short replies in three parts that the personas combine:
//   reflect  - names and validates the feeling (every persona)
//   step     - one small, practical idea (Motivator and Mentor; the Listener never gives advice)
//   question - an open question that invites the person to say more (Listener and Mentor)
// The ideas are general wellbeing practices (grounding, breathing, behavioural activation, sleep hygiene,
// thought records), not treatment. Topics where a professional matters (trauma, substance use, eating,
// abuse) say so. `examples` were written before the chat was evaluated and are what retrieval matches against.

export interface Note {
  topic: string;
  examples: string[];
  reflect: string[];
  step: string[];
  question: string[];
}

export const NOTES: Note[] = [
  {
    topic: 'anxiety',
    examples: [
      'I feel anxious all the time', 'my anxiety is really bad today', 'I keep worrying about everything',
      'I feel nervous and on edge', 'my chest is tight and I cannot stop worrying', 'I am scared something bad will happen',
    ],
    reflect: [
      'That constant worry sounds exhausting, and it makes sense that you feel on edge.',
      'Anxiety can make everything feel urgent at once. It is understandable that it is wearing you down.',
    ],
    step: [
      'Try breathing in for 4 counts and out for 6, five times. A longer out-breath tells your body it is safe to slow down.',
      'Try the 5-4-3-2-1 exercise: name 5 things you can see, 4 you can touch, 3 you can hear, 2 you can smell and 1 you can taste.',
      'Write the worry down, then ask: what is in my control here? Pick one small thing from that list for today.',
    ],
    question: [
      'What does the worry tend to be about when it shows up?',
      'When did you first notice it getting stronger?',
    ],
  },
  {
    topic: 'panic',
    examples: [
      'I think I am having a panic attack', 'my heart is racing and I cannot breathe', 'I get panic attacks out of nowhere',
      'I feel like I am going to faint and lose control', 'sudden waves of fear and shaking',
    ],
    reflect: [
      'Panic is frightening, and the feelings in your body are very real, even though they will pass.',
      'That sounds really scary. Panic often feels like danger, but it rises, peaks and fades, usually within minutes.',
    ],
    step: [
      'If you can, put your feet flat on the floor, breathe out slowly, and name five things you can see. Let the wave pass rather than fighting it.',
      'Hold something cold, like a glass of water or an ice cube, and breathe out longer than you breathe in. If chest pain or breathing trouble is new or does not ease, please contact a doctor or emergency services.',
    ],
    question: [
      'Is it easing at all right now, or still strong?',
      'Have you noticed anything that tends to come before these moments?',
    ],
  },
  {
    topic: 'low-mood',
    examples: [
      'I feel sad and empty', 'I have been feeling down for weeks', 'nothing makes me happy anymore',
      'I feel numb and tired of everything', 'I cry for no reason', 'I think I might be depressed',
    ],
    reflect: [
      'I am sorry you are carrying this. Feeling low and empty for a while is heavy, and it is not a sign of weakness.',
      'That sounds really hard. When things stop feeling good, even small tasks can take a lot of energy.',
    ],
    step: [
      'Pick one very small thing that used to feel a little good, like a short walk, a shower or a favourite song, and do just that today.',
      'Try to get some daylight and a little movement, even ten minutes. If this low mood has lasted two weeks or more, a doctor or counsellor can really help.',
    ],
    question: [
      'How long have you been feeling this way?',
      'What has a usual day looked like for you lately?',
    ],
  },
  {
    topic: 'stress',
    examples: [
      'I am so stressed out', 'I have too much on my plate', 'I feel overwhelmed by everything I need to do',
      'everything is piling up and I cannot keep up', 'I am burnt out', 'I feel under so much pressure',
    ],
    reflect: [
      'It sounds like you are carrying a lot at once, and feeling overwhelmed is a natural response to that.',
      'That is a lot of pressure. No wonder you feel stretched thin.',
    ],
    step: [
      'Write everything down, then circle just one thing that matters most today. Everything else can wait in the list.',
      'Break the biggest task into a first step that takes five minutes, and give yourself a short break after it.',
      'Check the basics: water, food, and a few minutes away from screens. Stress feels bigger when we are running on empty.',
    ],
    question: [
      'What feels like the heaviest part right now?',
      'Is there anything on that list someone else could help with?',
    ],
  },
  {
    topic: 'work',
    examples: [
      'my boss is making my life difficult', 'I hate my job', 'work is stressing me out',
      'I had a conflict with a coworker', 'I am worried about losing my job', 'my manager criticised me in front of everyone',
    ],
    reflect: [
      'Work troubles can follow us home and colour everything. It makes sense that this is weighing on you.',
      'That sounds frustrating and stressful, especially when it is somewhere you have to be every day.',
    ],
    step: [
      'Try writing down what happened in plain facts, then what you would like to happen. It can make a calm conversation easier.',
      'Protect a clear end to your workday, even a short ritual like a walk, so work does not take over your evening too.',
    ],
    question: [
      'What part of it bothers you most?',
      'How are you feeling about going back in?',
    ],
  },
  {
    topic: 'study',
    examples: [
      'I have exams and I am freaking out', 'I am failing my classes', 'school is too much',
      'I cannot focus on studying', 'I am scared of my test results', 'college pressure is getting to me',
    ],
    reflect: [
      'Exam pressure is real, and it is normal to feel nervous when something matters to you.',
      'That sounds stressful. It is hard to focus when your mind is busy worrying about results.',
    ],
    step: [
      'Try 25 minutes of focused study, then a 5 minute break away from your phone. Small blocks add up.',
      'Make a simple plan for just the next two days. A smaller horizon is easier to trust than the whole term.',
    ],
    question: [
      'Which subject or exam feels the hardest right now?',
      'What would make the next study session feel a little easier?',
    ],
  },
  {
    topic: 'sleep',
    examples: [
      'I cannot sleep', 'I have insomnia', 'I keep waking up at night', 'my mind races when I try to sleep',
      'I am exhausted but I cannot fall asleep', 'I sleep too much and still feel tired',
    ],
    reflect: [
      'Poor sleep makes everything harder, and lying awake can feel lonely and frustrating.',
      'That sounds tiring. When sleep goes wrong, mood and energy usually follow.',
    ],
    step: [
      'Keep the same wake-up time every day, and put screens away for the last half hour before bed.',
      'If you have been awake for about 20 minutes, get up and do something calm in dim light, then go back when you feel sleepy.',
      'Try writing your thoughts down before bed, so your mind does not have to hold on to them overnight.',
    ],
    question: [
      'What usually goes through your mind when you are lying awake?',
      'How long has your sleep been like this?',
    ],
  },
  {
    topic: 'loneliness',
    examples: [
      'I feel so lonely', 'I have no friends', 'nobody understands me', 'I feel isolated and alone',
      'I moved to a new city and know no one', 'I feel left out by everyone',
    ],
    reflect: [
      'Loneliness really hurts, and I am glad you said it out loud here.',
      'Feeling alone, even around other people, is painful. You deserve connection.',
    ],
    step: [
      'Send a short message to one person you have not spoken to in a while. It does not need to be deep, just a hello.',
      'Try a regular place where the same people gather, like a class, a club or volunteering. Connection often grows from repetition.',
    ],
    question: [
      'Is there anyone you have felt close to in the past?',
      'What kind of connection do you miss most?',
    ],
  },
  {
    topic: 'relationship',
    examples: [
      'my partner and I keep fighting', 'I am having problems in my relationship', 'my boyfriend does not listen to me',
      'my girlfriend and I argue all the time', 'I do not trust my partner', 'my marriage is struggling',
    ],
    reflect: [
      'It hurts when things feel tense with someone you care about.',
      'Relationship conflict can be draining, especially when you feel unheard.',
    ],
    step: [
      'When things are calm, try sharing one feeling with an "I feel ... when ..." sentence instead of a "you always" sentence.',
      'Agree to pause heated arguments for 20 minutes and come back to them. Bodies need time to calm down before talking helps.',
    ],
    question: [
      'What do you most wish your partner understood?',
      'What usually starts the arguments?',
    ],
  },
  {
    topic: 'breakup',
    examples: [
      'we broke up', 'my partner left me', 'I am heartbroken', 'I cannot stop thinking about my ex',
      'my divorce is really hard', 'she ended things and I am devastated',
    ],
    reflect: [
      'I am so sorry. Heartbreak is a real loss, and it makes sense that it hurts this much.',
      'Breakups can turn your whole routine upside down. Be gentle with yourself right now.',
    ],
    step: [
      'Give yourself some distance from their social media for a while. It is not weakness, it is giving your heart room to heal.',
      'Lean on one or two people you trust, and keep some simple routines going, like meals, sleep and a daily walk.',
    ],
    question: [
      'What has been the hardest part so far?',
      'What do you miss most?',
    ],
  },
  {
    topic: 'grief',
    examples: [
      'someone I love died', 'I lost my mother', 'my dog passed away', 'I am grieving',
      'I miss my dad who passed', 'my friend died and I cannot accept it',
    ],
    reflect: [
      'I am so sorry for your loss. Grief is love with nowhere to go, and there is no right way to feel it.',
      'Losing someone is one of the hardest things we go through. Whatever you are feeling is allowed.',
    ],
    step: [
      'Some people find comfort in writing a letter to the person they lost, or sharing a favourite memory with someone who knew them.',
      'Grief comes in waves. On hard days, aim for the basics: eat something, rest, and let someone know how you are.',
    ],
    question: [
      'Would you like to tell me about them?',
      'How have the days been since it happened?',
    ],
  },
  {
    topic: 'family',
    examples: [
      'my parents do not understand me', 'I fight with my family all the time', 'my mom is always criticising me',
      'my family is toxic', 'my siblings and I do not get along', 'my parents are getting divorced',
    ],
    reflect: [
      'Family tension can be especially painful because these are people we cannot easily step away from.',
      'That sounds hard. It is natural to want to feel understood by your family.',
    ],
    step: [
      'Choose a calm moment and share one thing you need, in a short and specific way. It is okay to set a gentle boundary.',
      'Give yourself small breaks when things heat up, like a walk or time in your room, and come back when you feel steadier.',
    ],
    question: [
      'What would feeling understood by them look like?',
      'Who in your family do you feel most comfortable with?',
    ],
  },
  {
    topic: 'parenting',
    examples: [
      'my child will not listen to me', 'I feel like a bad parent', 'parenting is exhausting',
      'my teenager is pulling away from me', 'I am struggling with my kids',
    ],
    reflect: [
      'Parenting is hard work, and the fact that you are worried shows how much you care.',
      'It is exhausting to keep giving when you feel like it is not working.',
    ],
    step: [
      'Try ten minutes a day of one-to-one time where your child chooses the activity. Connection often makes cooperation easier.',
      'Remember to refill your own cup too: rest and support for you help the whole family.',
    ],
    question: [
      'What feels most difficult with them right now?',
      'Who helps you when parenting gets heavy?',
    ],
  },
  {
    topic: 'self-esteem',
    examples: [
      'I hate myself', 'I am not good enough', 'I feel worthless', 'I am ugly', 'I am a failure',
      'I compare myself to everyone and feel inferior', 'I have no confidence',
    ],
    reflect: [
      'I am sorry you are feeling this way about yourself. Those thoughts can be really loud, but they are not the whole truth.',
      'It sounds like you are being very hard on yourself. You deserve the same kindness you would give a friend.',
    ],
    step: [
      'Write down three things you did today, however small. Self-worth grows from noticing what you already do.',
      'Next time the critical voice speaks, ask: would I say this to someone I love? Then try rewriting it in that kinder voice.',
    ],
    question: [
      'When do these thoughts tend to get louder?',
      'What would a good friend say about you?',
    ],
  },
  {
    topic: 'anger',
    examples: [
      'I am so angry', 'I lose my temper easily', 'I snapped at someone and regret it', 'I feel rage',
      'everything makes me irritated', 'I cannot control my anger',
    ],
    reflect: [
      'Anger often shows up when something feels unfair or when we are hurting underneath. It is a valid feeling.',
      'It sounds like a lot of frustration has built up. That is a heavy thing to carry.',
    ],
    step: [
      'When you notice the heat rising, step away for a few minutes and breathe out slowly. Decisions made after the wave passes are usually kinder.',
      'Moving your body, like a brisk walk or a run, can help release the energy anger brings.',
    ],
    question: [
      'What usually sets it off?',
      'What do you think might be underneath the anger?',
    ],
  },
  {
    topic: 'motivation',
    examples: [
      'I have no motivation', 'I keep procrastinating', 'I cannot get out of bed', 'I feel lazy and stuck',
      'I want to change but I cannot start', 'I keep putting things off',
    ],
    reflect: [
      'Feeling stuck is frustrating, and it is often a sign of being tired or overwhelmed, not lazy.',
      'It is really common to know what you want to do and still struggle to start.',
    ],
    step: [
      'Try the two minute rule: start with a version of the task so small it takes two minutes. Starting is often the hardest part.',
      'Action often comes before motivation. Pick one tiny step, do it, and notice how you feel afterwards.',
    ],
    question: [
      'What is one thing you would like to get moving on?',
      'What usually gets in the way when you try to start?',
    ],
  },
  {
    topic: 'overthinking',
    examples: [
      'I overthink everything', 'I cannot turn my brain off', 'I keep replaying conversations in my head',
      'my thoughts keep going round in circles', 'I keep thinking about the worst case',
    ],
    reflect: [
      'An overactive mind can be tiring. It makes sense you want some quiet.',
      'Replaying things over and over is your mind trying to solve something, but it can leave you drained.',
    ],
    step: [
      'Set a 15 minute "worry time" each day. When a thought pops up outside it, jot it down and save it for then.',
      'Ask yourself: is this thought helpful, and is there anything I can do about it today? If not, gently bring attention back to what is in front of you.',
    ],
    question: [
      'What thought keeps coming back the most?',
      'What would it feel like to put it down for a little while?',
    ],
  },
  {
    topic: 'trauma',
    examples: [
      'something bad happened to me and I cannot forget it', 'I keep having flashbacks', 'I was abused as a child',
      'I think I have trauma', 'nightmares about what happened', 'I was assaulted',
    ],
    reflect: [
      'Thank you for trusting me with something so painful. What happened was not your fault.',
      'Memories like these can feel like they are happening again. That is a normal reaction to something that was not normal.',
    ],
    step: [
      'When memories feel overwhelming, grounding can help: press your feet into the floor and name where you are and today\'s date.',
      'A trauma-informed therapist can help with this in a safe, paced way. You do not have to work through it alone.',
    ],
    question: [
      'Do you have someone safe you can talk to?',
      'What helps you feel even a little safer when the memories come?',
    ],
  },
  {
    topic: 'substances',
    examples: [
      'I drink too much', 'I think I am addicted', 'I cannot stop smoking weed', 'I use drugs to cope',
      'I want to quit drinking', 'my drinking is getting out of control',
    ],
    reflect: [
      'It takes courage to notice this and say it. That is a meaningful first step.',
      'Many people use substances to cope with pain or stress. You are not alone in this.',
    ],
    step: [
      'Try noticing when and why the urge comes, without judging it. Patterns are easier to change once you can see them.',
      'A doctor or a local support service can help you cut down safely. Stopping some substances suddenly can be risky, so please get medical advice.',
    ],
    question: [
      'What does it help you cope with?',
      'What would you like to be different?',
    ],
  },
  {
    topic: 'eating',
    examples: [
      'I hate my body', 'I keep binge eating', 'I feel guilty when I eat', 'I am scared of gaining weight',
      'I have been skipping meals', 'I make myself throw up after eating',
    ],
    reflect: [
      'Food and body worries can be really painful and all-consuming. I am glad you shared this.',
      'It sounds like eating has become tangled up with a lot of difficult feelings.',
    ],
    step: [
      'Try to eat regular meals, even small ones. Long gaps often make the cycle harder.',
      'A doctor or an eating disorder service can offer real support, and reaching out early helps a lot.',
    ],
    question: [
      'How long have you been feeling this way about food?',
      'Is there someone you feel safe telling about this?',
    ],
  },
  {
    topic: 'abuse',
    examples: [
      'my partner hits me', 'I am being abused', 'I am scared of my partner', 'someone at home hurts me',
      'my partner controls everything I do', 'I do not feel safe at home',
    ],
    reflect: [
      'I am really sorry this is happening. No one deserves to be hurt or controlled, and it is not your fault.',
      'Your safety matters. Thank you for telling me.',
    ],
    step: [
      'If you are in danger right now, please call your local emergency number. In the US, the National Domestic Violence Hotline is 1-800-799-7233, any time.',
      'If it is safe, think about one person or place you could go to, and keep your phone charged and nearby.',
    ],
    question: [
      'Are you safe right now?',
      'Is there someone you trust who knows what is going on?',
    ],
  },
  {
    topic: 'good-news',
    examples: [
      'I had a great day', 'I feel happy today', 'something good happened', 'I got the job',
      'I am proud of myself', 'I finally finished my project', 'today was really good',
    ],
    reflect: [
      'That is wonderful to hear! It is worth pausing to enjoy moments like this.',
      'I love that. Good moments deserve to be noticed and celebrated.',
    ],
    step: [
      'Take a moment to savour it: what exactly made it good? Writing it in your journal helps you remember it on harder days.',
      'Share it with someone who will be happy for you. Good news grows when it is shared.',
    ],
    question: [
      'What was the best part?',
      'How did it feel when it happened?',
    ],
  },
];

// Short replies for messages that are not about a topic.
export const GREETING = [
  'Hi, I am glad you are here. How are you feeling today?',
  'Hello! What is on your mind today?',
];
export const THANKS = [
  'You are very welcome. I am here whenever you want to talk.',
  'Anytime. Take good care of yourself.',
];
export const BYE = [
  'Take care of yourself. I am here whenever you want to talk again.',
];
export const NOT_SURE = [
  'I am here to listen and support how you are feeling, so I might not be much help with that one. Is there anything on your mind or weighing on you today?',
];
export const GENERIC = {
  reflect: ['Thank you for sharing that with me.', 'I hear you.'],
  question: ['Can you tell me a bit more about what is going on?', 'How has that been making you feel?'],
};
export const NO_DIAGNOSIS =
  'I cannot diagnose conditions or give advice about medication, and I would not want to guess about something so important. A doctor, psychologist or counsellor can talk this through with you properly. In the meantime, I am happy to listen. What has been going on that made you wonder?';
export const HARM_OTHERS =
  'It sounds like you are feeling a lot of anger or pain right now. If you feel you might hurt someone, please step away from the situation and call your local emergency number (911 in the US and Canada, 999 in the UK, 112 in the EU). Talking to a doctor or counsellor can help with these feelings too.';
