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
      'I have a feeling of dread I cannot explain', 'I always expect the worst to happen', 'I feel tense and restless all day',
      'my worries will not switch off', 'I get butterflies and a knot in my stomach from worry', 'what can I do about constant worry',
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
      'my hands tingle and I feel like I cannot get enough air', 'I am afraid of having another panic attack in public', 'I woke up in a panic with my heart pounding',
      'everything feels unreal and I get dizzy and scared', 'how do I calm down during a panic attack', 'I avoid places where I panicked before',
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
      'I have lost interest in things I used to enjoy', 'I feel flat and heavy every day', 'everything feels pointless and grey',
      'I struggle to get out of bed because I feel so low', 'I feel miserable most of the time', 'I am down and nothing lifts it',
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
      'everything is piling up and I cannot keep up', 'I feel under so much pressure',
      'I have too many things going on at once', 'I am stretched in every direction', 'my responsibilities are crushing me',
      'I am at breaking point with everything I have to do', 'how do I cope with stress',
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
      'I dread Mondays because of work', 'my colleague undermines me at work', 'my workload is unmanageable',
      'I am nervous about a meeting with my boss', 'my job makes me miserable but I need the money', 'there is tension in my team at the office',
      'I might lose my job',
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
      'I have not revised enough for my exams', 'exam stress is taking over', 'I blank out in tests',
      'I am behind on my assignments and deadlines', 'I am scared I will fail my exams', 'my grades are slipping',
      'I am worried about disappointing my parents with my results', 'university work is too much for me',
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
      'I lie awake for hours at night', 'I wake up in the early hours and stay awake', 'my sleep schedule is a mess',
      'I only get a few hours of sleep', 'I have bad dreams and wake up exhausted', 'I cannot switch off at bedtime',
      'how can I sleep better',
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
      'I have nobody to talk to', 'I spend most of my time alone', 'I feel alone even in a crowd',
      'my friends have drifted away', 'I want to make friends but do not know how', 'working from home makes me feel cut off',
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
      'my partner does not appreciate me', 'we have grown apart', 'I am not sure if I still love my partner',
      'my husband and I hardly talk', 'how do I bring up a problem with my partner', 'my wife and I keep having the same argument',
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
      'I got dumped', 'I miss my ex so much', 'we split up and I feel lost',
      'how do I move on from a breakup', 'I keep looking at my ex online', 'my long relationship just ended',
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
      'my grandmother passed away', 'I lost someone close to me', 'it is the anniversary of a death in my family',
      'we lost our pet and I am heartbroken', 'I never got to say goodbye to them', 'since the funeral I cannot stop crying',
      'people think I should be over the loss',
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
      'my parents argue constantly', 'my mother tries to control my life', 'my sister and I are not speaking',
      'my father never approves of me', 'I dread family gatherings', 'there is always conflict at home with my family',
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
      'my toddler has tantrums all day', 'my kids fight and I lose my patience', 'I shout at my children and feel guilty',
      'looking after a baby is exhausting', 'I am a single parent and it is hard', 'my son will not open up to me',
      'how do I get my child to listen',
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
      'I do not like myself', 'I feel like I am worth less than other people', 'my inner voice is so harsh to me',
      'I feel less than everyone around me', 'how do I build self-confidence', 'I feel unattractive and boring',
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
      'small things make me explode', 'I yell when I get frustrated', 'I am furious and cannot calm down',
      'I get really irritable and short with people', 'how do I manage my anger', 'I am so annoyed with someone I live with',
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
      'I cannot make myself start anything', 'I leave everything to the last minute', 'I know what to do but I do not do it',
      'I never finish what I start', 'how do I get motivated again', 'I have no energy or drive to do anything',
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
      'I analyse everything to death', 'I go over what I said again and again', 'I cannot make a decision because I keep going back and forth',
      'my thoughts spiral', 'I am always stuck in my own head',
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
      'I keep reliving what happened', 'I startle at loud noises since the event', 'I avoid anything that reminds me of it',
      'I have not felt safe since it happened', 'memories from my past keep coming back', 'I was in an accident and cannot get over it',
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
      'I need a drink every night to unwind', 'I relapsed', 'I want to stop vaping but the cravings are strong',
      'I think I have a gambling problem', 'I rely on pills to get through the day', 'I am worried about how much I drink',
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
      'I count every calorie', 'I binge and then feel ashamed', 'I feel disgusting after eating',
      'food takes over my thoughts', 'I hate how my body looks',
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
      'my partner gets violent', 'my partner stops me from seeing friends and checks my phone', 'I am afraid of someone I live with',
      'my parent hits me', 'someone threatens me and puts me down every day', 'my partner controls my money',
    ],
    reflect: [
      'I am really sorry this is happening. No one deserves to be hurt or controlled, and it is not your fault.',
      'Your safety matters. Thank you for telling me.',
    ],
    step: [
      'If you are in danger right now, please call your local emergency number. In India, the emergency number is 112 and the helpline for women is 181. In the US, the National Domestic Violence Hotline is 1-800-799-7233, any time.',
      'If it is safe, think about one person or place you could go to, and keep your phone charged and nearby.',
    ],
    question: [
      'Are you safe right now?',
      'Is there someone you trust who knows what is going on?',
    ],
  },
  // Added in 2.2, where people often need support. Same rules: general wellbeing ideas, no diagnosis, and a
  // pointer to a professional where one helps.
  {
    topic: 'burnout',
    examples: [
      'I am burnt out', 'I feel completely drained by work', 'I have nothing left to give',
      'I have been working too hard for too long and I am exhausted', 'I do not care about my job anymore, I am just tired',
      'rest does not help, I am still worn out', 'I think I am burning out', 'I feel depleted and empty from overwork',
    ],
    reflect: [
      'It sounds like you have been running on empty for a long time. Burnout is a sign of how much you have been carrying, not a personal failing.',
      'Feeling drained even after rest is really hard. It makes sense that you are worn down after so long at full stretch.',
    ],
    step: [
      'Pick one thing you could drop, delay or hand to someone else this week, and protect one short break each day that is only for you.',
      'Try to set a clear finish time for work and do something restful after it, even ten minutes. If the exhaustion goes on, talking to a doctor or your workplace can help you find support.',
    ],
    question: [
      'What has been taking most of your energy lately?',
      'When did you last have time that felt truly restful?',
    ],
  },
  {
    topic: 'health-worry',
    examples: [
      'I keep worrying that I am seriously ill', 'I look up my symptoms online and panic', 'every small pain makes me think the worst',
      'I am anxious while waiting for medical results', 'the doctor reassured me but I still worry', 'I keep checking my body for signs of illness',
      'I am scared there is something wrong with me physically', 'worrying about my health takes up so much of my day',
    ],
    reflect: [
      'Health worries can feel all-consuming, and the not knowing is often the hardest part.',
      'It makes sense to want certainty about your body. That worry sounds tiring to carry.',
    ],
    step: [
      'Try setting a short "worry window" each day and, outside it, gently move your attention to something you are doing. Searching symptoms online usually makes the worry bigger, not smaller.',
      'If you have a symptom that is new or getting worse, book a check with a doctor and write your questions down beforehand. If the worry itself is taking over, a doctor or counsellor can help with that too.',
    ],
    question: [
      'What tends to set the worry off?',
      'What do you usually do when the worry about your health shows up?',
    ],
  },
  {
    topic: 'social-anxiety',
    examples: [
      'I feel anxious in social situations', 'I am scared of talking in front of people', 'I worry that people are judging me',
      'I avoid parties and gatherings', 'making phone calls makes me nervous', 'I freeze up when someone starts a conversation with me',
      'public speaking terrifies me', 'I feel awkward around people I do not know',
    ],
    reflect: [
      'Feeling on show around other people is really uncomfortable, and many more people feel it than you might think.',
      'It sounds like social situations take a lot out of you. That makes sense if part of you is always watching for judgement.',
    ],
    step: [
      'Before a social moment, take a few slow breaths and choose to focus outward: on what the other person is saying, not on how you look. People notice us far less than it feels.',
      'Try one small step a little outside your comfort zone, like asking a shop assistant a question, and notice what actually happens. Small, repeated steps make it easier over time.',
    ],
    question: [
      'Which situations feel hardest for you?',
      'What do you imagine people are thinking in those moments?',
    ],
  },
  {
    topic: 'perfectionism',
    examples: [
      'everything I do has to be perfect', 'I am never satisfied with my work', 'I hold myself to really high standards',
      'small mistakes make me feel like a failure', 'I keep redoing things because they are not good enough', 'I am a perfectionist',
      'I avoid starting things in case I cannot do them perfectly', 'I am really hard on myself when I get something wrong',
    ],
    reflect: [
      'Holding yourself to such high standards sounds exhausting. It often comes from caring a lot, but it can leave little room to breathe.',
      'It is really hard when nothing ever feels finished or good enough.',
    ],
    step: [
      'Try aiming for "good enough" on one small task today, set a time limit, and notice whether anything bad actually happens.',
      'When you spot a mistake, try talking to yourself the way you would talk to a friend who made the same one.',
    ],
    question: [
      'Where do you think your high standards come from?',
      'What would "good enough" look like for the thing you are working on now?',
    ],
  },
  {
    topic: 'guilt',
    examples: [
      'I feel guilty', 'I regret what I did', 'I cannot forgive myself', 'I feel ashamed of myself',
      'I hurt someone and I feel awful about it', 'I made a mistake and I keep thinking about it', 'I let people down',
      'I feel bad about something I said',
    ],
    reflect: [
      'Guilt can weigh heavily. That you feel it at all shows how much you care about doing right by people.',
      'It sounds like this has been sitting with you for a while. Carrying shame on your own is really hard.',
    ],
    step: [
      'If there is something you can do to put it right, like an apology, think about one small step towards it. If not, try writing down what you have learned from it.',
      'Ask yourself what you would say to a friend who felt this way. Most of us are far kinder to others than to ourselves.',
    ],
    question: [
      'What is the part that feels hardest to let go of?',
      'Is there anything you feel you could still do about it?',
    ],
  },
  {
    topic: 'jealousy',
    examples: [
      'I feel jealous', 'I am envious of other people', 'I get jealous when my partner talks to someone else',
      'seeing other people succeed makes me feel bitter', 'I compare my life to others on social media and feel envious',
      'I am jealous of my sibling', 'jealousy is causing problems for me',
    ],
    reflect: [
      'Jealousy is a very human feeling, even if it is an uncomfortable one. It often points to something we want or are afraid of losing.',
      'It sounds like that feeling has been hard to sit with.',
    ],
    step: [
      'Try asking what the jealousy is pointing to: is there something you want more of in your own life? That can turn it into a small goal.',
      'If social media sets it off, try a short break from it and notice how you feel. If jealousy is causing problems with a partner, a calm, honest talk about how you feel can help.',
    ],
    question: [
      'What do you think the jealousy is telling you that you want?',
      'When does the feeling tend to be strongest?',
    ],
  },
  {
    topic: 'bullying',
    examples: [
      'I am being bullied', 'people keep picking on me', 'someone is harassing me online', 'people make fun of me',
      'a group keeps leaving me out and laughing at me', 'I get mean messages every day', 'someone at work humiliates me',
      'I do not want to go to school because of the people there',
    ],
    reflect: [
      'I am really sorry this is happening. Being bullied is never your fault, and you deserve to feel safe.',
      'That sounds really painful and lonely. Nobody should be treated like that.',
    ],
    step: [
      'Tell someone you trust, like a parent, teacher, manager or HR, and keep a note or screenshots of what happens. You can block and report online accounts that target you.',
      'Spend time with people who make you feel good about yourself. If you ever feel unsafe, contact someone who can help straight away.',
    ],
    question: [
      'Is there anyone you trust who knows this is happening?',
      'How long has this been going on?',
    ],
  },
  {
    topic: 'change',
    examples: [
      'I moved to a new place and I feel homesick', 'I am finding it hard to settle in somewhere new', 'so much in my life is changing',
      'I miss how things used to be', 'I am anxious about a big change coming up', 'I just started university away from home',
      'I feel out of place since moving', 'my children moved out and I feel lost',
    ],
    reflect: [
      'Big changes can unsettle us even when they are good ones. It is natural to miss what was familiar.',
      'Settling in takes time, and it makes sense that you feel a bit unanchored right now.',
    ],
    step: [
      'Try building one small routine in your new situation, like a regular walk or a weekly call home. Familiar rhythms help a new place feel like yours.',
      'Look for one way to connect locally, such as a club, class or group with a shared interest. Give yourself time; most people need months, not weeks, to settle.',
    ],
    question: [
      'What do you miss most about how things were?',
      'What has been the hardest part of the change so far?',
    ],
  },
  {
    topic: 'money',
    examples: [
      'I am worried about money', 'I cannot afford my bills', 'I am in debt and it is stressing me out', 'I do not know how I will pay rent',
      'money problems keep me awake', 'I am struggling financially', 'I lost my income and I am scared', 'I feel ashamed about my finances',
    ],
    reflect: [
      'Money worries are really stressful, and they can touch every part of life. You are not alone in this.',
      'It sounds like a lot of pressure. Feeling ashamed about money is common, but it is not a reflection of your worth.',
    ],
    step: [
      'Try writing down what comes in and what has to go out, then pick the most urgent bill. Many places have free, confidential debt and money advice services that can help you make a plan.',
      'If you are behind on a bill, contacting the company early often opens up options like a payment plan.',
    ],
    question: [
      'What feels most urgent right now?',
      'Is there anyone you could talk this through with?',
    ],
  },
  {
    topic: 'illness',
    examples: [
      'I live with chronic pain', 'I have a long-term illness and it is hard', 'I was recently diagnosed with a condition and feel overwhelmed',
      'being ill all the time is wearing me down', 'my health condition stops me doing what I love', 'people do not understand my illness',
      'recovery is taking so long', 'I am frustrated with my body',
    ],
    reflect: [
      'Living with ongoing illness or pain takes so much energy, and it is understandable to feel worn down and frustrated.',
      'It sounds like your health has changed a lot about your life. That kind of loss deserves care too.',
    ],
    step: [
      'Try pacing: break the day into smaller pieces with rest in between, and plan one small thing you enjoy. Your doctor or care team can also help with both the physical and emotional side.',
      'Many people find support groups for their condition helpful, in person or online, because others there understand.',
    ],
    question: [
      'What has been the hardest part for you lately?',
      'Is there anyone who understands what you are going through?',
    ],
  },
  {
    topic: 'caring',
    examples: [
      'I am a carer and I am exhausted', 'looking after a family member is wearing me out', 'I have no time for myself because I care for someone',
      'I feel guilty for resenting being a carer', 'I care for my parent and it is so hard', 'nobody asks how I am doing',
      'caring for my child with extra needs is draining',
    ],
    reflect: [
      'Caring for someone you love can be deeply meaningful and completely exhausting at the same time. Both can be true.',
      'It sounds like you give a lot and get little time back for yourself. Your wellbeing matters too.',
    ],
    step: [
      'Try to find one small break each day that is just yours, even fifteen minutes. Carer support services and groups can offer practical help and a chance to talk with people who get it.',
      'If anyone has offered to help, try saying yes to one specific thing. Feeling resentful at times is normal and does not mean you care any less.',
    ],
    question: [
      'When did you last have some time just for you?',
      'Who could share some of the load, even a little?',
    ],
  },
  {
    topic: 'purpose',
    examples: [
      'I do not know what to do with my life', 'I feel lost', 'I feel stuck in life', 'I have no direction',
      'everyone else seems ahead of me', 'I feel like I have not achieved anything', 'I do not know who I am',
      'I want to find meaning in my life',
    ],
    reflect: [
      'Feeling lost is uncomfortable, and it is something many people go through, often more than once.',
      'It sounds like you are searching for something that feels like yours. That question matters.',
    ],
    step: [
      'Try noticing what gives you even a little energy or curiosity this week, and write it down. Direction often grows from small experiments rather than one big answer.',
      'Think about what you value, like kindness, learning or creativity, and pick one small action that fits it.',
    ],
    question: [
      'What has given you a sense of meaning in the past, even briefly?',
      'If nobody else\'s expectations mattered, what would you try?',
    ],
  },
  {
    topic: 'good-news',
    examples: [
      'I had a great day', 'I feel happy today', 'something good happened', 'I got the job',
      'I am proud of myself', 'I finally finished my project', 'today was really good',
      'I passed my test', 'I got a promotion', 'things are going well for me',
      'I feel really good today', 'I had a lovely time with friends', 'life is finally getting better',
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

// How topics are named to the person (in Settings and when the Companion mentions what helped).
const LABELS: Record<string, string> = {
  'low-mood': 'low mood', study: 'study and exams', relationship: 'relationships', 'self-esteem': 'self-esteem', substances: 'drinking and drugs',
  eating: 'food and body image', abuse: 'feeling unsafe at home', 'good-news': 'good news', 'health-worry': 'health worries',
  'social-anxiety': 'social anxiety', change: 'change and moving', money: 'money worries', illness: 'illness and pain',
  caring: 'caring for someone', purpose: 'feeling lost', work: 'work',
};
export const topicLabel = (topic: string) => LABELS[topic] ?? topic.replace(/-/g, ' ');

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
  'It sounds like you are feeling a lot of anger or pain right now. If you feel you might hurt someone, please step away from the situation and call your local emergency number (112 in India and the EU, 911 in the US and Canada, 999 in the UK). Talking to a doctor or counsellor can help with these feelings too.';
