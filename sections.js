// The whole site, top to bottom: what is featured, the topics, and the projects in each.
// Each row is [repo, title, two words, one line, drawing], best first. A repo's own project.json wins over the title, words and line here.
// Projects that aren't listed place themselves: see `placed` in repos.js. After adding a topic, run `node make-pages.mjs`.
(function (root) {
  // On the front page, above the topics. The first list is big, the second small.
  const FEATURED = [['novum', 'fulgurite', 'unsaid', 'longhand'], ['reddy-anna-is-coming', 'miyog', 'theask']];

  // When the rows below were last checked against the repos. Anything pushed later is asked for its project.json.
  const CHECKED = '2026-12-24T02:56:00Z';

  const SECTIONS = [
    { id: 'mind', slug: 'psychology', name: 'Psychology', who: 'For people who wonder why they just did that.', art: 'tangle', tags: 'brain behaviour behavior mental feelings bias habit', guess: /\b(psycholog\w*|mind|bias(es)?|habits?|attention|emotions?|anxiety|stress|thoughts?|decisions?|procrastinat\w*|confidence|therapy)\b/i, rows: [
      ['procrastination-lab', 'Procrastination Lab', 'Why later', 'Walk around a 3D piazza and see why people put things off.'],
      ['countercheck', 'Countercheck', 'Mind lab', 'Nine quick experiments you play on your own mind.', 'seesaw'],
      ['bias-arcade', 'Bias Arcade', 'Mind pinball', 'Five small games that tilt when your thinking does.'],
      ['attention-fitness', 'Attention Fitness', 'Mind tricks', 'Five magic tricks played on your own attention.'],
      ['confidence-calibrator', 'Confidence Calibrator', 'Honest confidence', 'Lead a flock of 1,000 birds home by knowing how sure you are.'],
      ['second-look', 'Second Look', 'Thought lab', 'Play with six pictures and see how a painful thought works.', 'tangle'],
      ['keystone-habits', 'Keystone', 'Habit playground', 'Learn how habits work by playing with them.', 'bricks'],
      ['exam-anxiety-trainer', 'Exam Anxiety Trainer', 'Exam nerves', 'Have your worst exam on purpose, so the real one can’t surprise you.'],
    ] },
    { id: 'philosophy', slug: 'philosophy', name: 'Philosophy', who: 'For people who won’t take “because” for an answer.', art: 'questions', tags: 'ideas thinking why ethics', guess: /\b(philosoph\w*|ethic\w*|moral\w*|consciousness|free will|paradox\w*|meaning|trolley)\b/i, rows: [
      ['theask', 'The Ask', 'Question everything', 'An open library of big ideas where nothing is taken on faith.', 'questions'],
      ['miyog', 'MIYOG', 'Inventing invention', 'Research into one question: can the act of inventing be built like a machine?', 'curves'],
      ['viva-machine', 'Viva Machine', 'Asking why', 'A wooden doll asks how everyday things work, and keeps asking why.'],
    ] },
    { id: 'maths', slug: 'maths', name: 'Maths and science', short: 'Maths', who: 'For people who were told they’re bad at it.', art: 'echo', tags: 'math mathematics numbers physics computer science', guess: /\b(maths?|mathematics|proofs?|physics|chemistry|numbers?|geometry|algebra|experiments?|chips?|computers?|circuits?|quantum)\b/i, rows: [
      ['proof-universe', 'Proof universe', 'Graspable maths', 'Pull, cut and turn your way from counting to unsolved maths, in one afternoon.'],
      ['chip-from-sand', 'Chip from sand', 'Handmade computer', 'Flip two switches, then zoom out until they are a whole computer playing a game.'],
      ['science-sandbox', 'Science Sandbox', 'Living sentences', 'Write an experiment in plain words and it happens in a tray of sand.'],
      ['slide-stretch-turn', 'Slide, Stretch, Turn', 'Playable maths', 'Reach a famous proof in one afternoon, just by moving things.'],
      ['offline-village-tutor', 'The Village Quilt', 'Sewn maths', 'Learn everyday maths by sewing a village year, one cloth patch a month.'],
    ] },
    { id: 'learn', slug: 'memory', name: 'Memory and learning', short: 'Memory', who: 'For students, teachers and anyone who forgets.', art: 'dots', tags: 'remember study learn exam school student teacher', guess: /\b(memory|memor\w+|learn\w*|teach\w*|stud(y|ent|ents|ying)|exams?|textbooks?|tutor|school|recall|forget\w*|quiz)\b/i, rows: [
      ['skill-tree-of-everything', 'Skill Tree of Everything', 'Pull roots', '115,000 ideas on one tree. Pull a leaf to see what to learn first.'],
      ['memory-palace-engine', 'Memory Palace Engine', 'Walkable textbooks', 'Drop in a textbook chapter and walk through it as a palace on a lake.'],
      ['lifelong-recall', 'Lifelong Recall', 'Remember everything', 'Light up 13.8 billion years of history by remembering it.'],
      ['teach-the-novice', 'Teach the Novice', 'Mind changing', 'Ira gets fractions wrong. Look inside her head and change her mind.'],
      ['forgetting-map', 'Forgetting Map', 'Hidden countries', 'Answer 14 questions and it draws every country it thinks you know.'],
      ['one-student-textbook', 'One-Student Textbook', 'Self-cutting book', 'A pop-up book about chance that adds and tears out pages as you answer.'],
      ['learning-passport', 'Learning Passport', 'Earned ink', 'A passport you fill by showing what you can do, one stamp at a time.'],
      ['ebb', 'Ebb', 'Sinking memories', 'Seven experiments on your own memory, and a tool to study with.', 'cards'],
      ['misconception-atlas', 'Misconception Atlas', 'Wrong ideas', 'Get a sum wrong and see which wrong idea sent you there.'],
      ['sleep-study-coach', 'Sleep Study Coach', 'Sleep schedules', 'See what a night’s sleep does to what you just learned.'],
      ['cue-lab', 'Cue Lab', 'Memory cues', 'Can a place, a tune or a smell bring a memory back? Try it on yourself.'],
      ['citizen-learning-trials', 'Citizen Learning Trials', 'Moth trials', 'Learn eight kinds of moth and find out how your own memory works.'],
    ] },
    { id: 'tests', slug: 'tests', name: 'Tests of you', who: 'For people who are curious about themselves.', art: 'eyes', tags: 'test quiz iq eq personality psychology creative emotional', guess: /\b(iq|intelligence|personality|creativity|handwriting|test of)\b/i, rows: [
      ['novum', 'Novum', 'Unknown intelligence', 'An intelligence test with no questions.', 'angle'],
      ['fulgurite', 'Fulgurite', 'Struck glass', 'A creativity test where you hide the pattern.', 'circles'],
      ['unsaid', 'Unsaid', 'Emotional intelligence', 'An emotional intelligence test, with feelings drawn as moving air.', 'eyes'],
      ['longhand', 'Longhand', 'Handwriting reader', 'Put your handwriting on a light table and see what it gives away.', 'slant'],
    ] },
    { id: 'earth', slug: 'earth', name: 'Earth and life', who: 'For people who want to push nature and see what gives.', art: 'needles', tags: 'nature climate animals biology water', guess: /\b(climate|weather|monsoon|rain|ocean|cells?|species|animals?|evolution|ecosystem|food web|forest|biology|geology|body)\b/i, rows: [
      ['cell-city', 'Cell city', 'Living town', 'One of your cells, running as a town you can walk into. Cut its power.'],
      ['evolution-arena', 'Evolution Arena', 'Accidental athletes', 'Wake eight random bodies on a racetrack and watch their descendants learn to run.'],
      ['monsoon-machine', 'Monsoon machine', 'Moving rain', 'Paint heat onto the ocean and watch India’s rain move.'],
      ['ocean-drift', 'Ocean Drift', 'Bottle voyages', 'Drop a bottle anywhere in the sea and real currents carry it.'],
      ['climate-steering-wheel', 'Climate steering wheel', 'Climate wheel', 'Steer the world’s climate policies and see where the road is in 2100.'],
      ['extinction-web', 'Extinction Web', 'Falling species', 'Take one species out of a real food web and watch what falls with it.'],
    ] },
    { id: 'space', slug: 'space', name: 'Space', who: 'For people who look up.', art: 'slices', tags: 'sky planets stars astronomy', guess: /\b(space|planets?|exoplanets?|stars?|satellites?|asteroids?|orbits?|moon|mars|saturn|universe|telescope|galax(y|ies)|rockets?)\b/i, rows: [
      ['mission-architect', 'Mission Architect', 'Planetary slingshots', 'Plan a real trip to Saturn by stealing speed from other planets.'],
      ['arcadia', 'Arcadia', 'Mars colony', 'Unplug one machine in a buried Mars town and see how long 100 people last.'],
      ['exoplanet-hunter', 'Exoplanet hunter', 'Planet finder', 'Find real planets in real starlight by hand, then search 207,617 stars live.'],
      ['universe-tuner', 'Universe Tuner', 'Tuned universes', 'Turn gravity and seven other numbers of nature, and see if stars still form.'],
      ['near-miss', 'Near Miss', 'Dodge asteroids', 'Find an asteroid, work out if it will hit, and push it away.'],
      ['sky-tonight', 'Sky tonight', 'Satellites overhead', 'See every satellite above you right now, on the sky you would really see.'],
      ['panchang', 'Panchang', 'Sky calendar', 'Drag the Moon and watch it decide when Diwali falls.'],
    ] },
    { id: 'power', slug: 'money', name: 'Money and power', who: 'For people who think they’d run it better.', art: 'seesaw', tags: 'economy politics finance government war strategy', guess: /\b(econom(y|ic|ics)|money|bank|trade|tariffs?|elections?|votes?|voting|govern(ment)?|policy|markets?|prices?|negotiat\w*|pandemic|war)\b/i, rows: [
      ['pandemic-room', 'Pandemic Room', 'Govern outbreaks', 'A new virus lands in India, and you decide what happens next.'],
      ['money-from-nothing', 'Money from nothing', 'Print money', 'Run a central bank until something breaks.'],
      ['trade-war-board', 'Trade War Board', 'Tariff ripples', 'Put a tariff on any country and watch whose bill it lands on.'],
      ['same-votes', 'Election Engine', 'Rerun elections', 'Real votes from seven countries, counted twelve different ways.'],
      ['negotiation-gym', 'Negotiation Gym', 'Haggling gym', 'Haggle with seven opponents who play by game theory.', 'tug'],
    ] },
    { id: 'india', slug: 'india', name: 'How India works', short: 'India', who: 'For people who live here, and people who wonder how it all holds together.', art: 'traffic', tags: 'indian bharat desi', guess: /\b(india|indian|indias|bengaluru|bangalore|hindi|railways?|cricket|village)\b/i, rows: [
      ['reddy-anna-is-coming', 'Reddy Anna Is Coming', 'Auto comedy', 'Drive an auto through the real Bengaluru in 3D. Reddy Anna is always five minutes away.', 'traffic'],
      ['rail-pulse', 'Rail pulse', 'Late trains', 'Stop one station and watch India’s trains run late.'],
      ['river-ledger', 'River ledger', 'Dam rivers', 'Put a dam on a real Indian river and watch who goes dry.'],
      ['thali-economics', 'Stop the rain', 'Thali prices', 'Paint drought on India and watch dinner shrink.'],
      ['lipi', 'Lipi', 'Alphabet ancestry', 'Watch one letter from Ashoka’s rock become the scripts of half of Asia.'],
    ] },
    { id: 'sound', slug: 'music', name: 'Music, talk and history', short: 'Music', who: 'For people who’d rather listen.', art: 'strings', tags: 'audio song voice language history', guess: /\b(music|songs?|sounds?|ragas?|voice|speech|languages?|words?|histor(y|ic|ical)|stor(y|ies)|art|films?|poetry)\b/i, rows: [
      ['raga-engine', 'Raga Mahal', 'Singing palace', 'A palace where every window is a note and every raga has its rules.'],
      ['language-time-machine', 'Language time machine', 'Word ribbons', 'Pull a word through 2,000 years and watch its sounds bend, split and vanish.'],
      ['time-machine-history', 'Time Machine History', 'Witness switchboard', 'Plug a cord into one of 30 people from the past and ask them anything.'],
      ['foley', 'Foley', 'Noise orchestra', 'Record any sound and get 15 seconds of music made only from it.', 'strings'],
      ['livestage', 'LiveStage', 'Living chalkboard', 'Talk, and the board draws what you say in chalk.', 'doodles'],
    ] },
    { id: 'startups', slug: 'startups', name: 'Startups', who: 'For people who want to use the real thing.', art: 'bricks', tags: 'startup company business product', rows: [] },
    { id: 'tools', slug: 'tools', name: 'Tools', who: 'For people with a problem to fix today.', art: 'tug', tags: 'tool useful help utility', guess: /\b(plugin|legal|consumer|privacy|compliance|business(es)?|calculator|tool for)\b/i, rows: [
      ['paintable', 'Paintable', 'Paint tracer', 'Turn any picture into a numbered sheet you can trace and paint.'],
      ['dpdp-desk', 'DPDP Desk', 'Data consent', 'A free WordPress plugin that makes a site’s trackers wait for a yes.'],
      ['destroyherbalifeindia', 'Destroy Herbalife India', 'Proof first', 'Evidence, law and legal help for India.'],
    ] },
    { id: 'new', slug: 'new', name: 'Just landed', short: 'New', who: 'Too new for a section.', art: 'cards', tags: 'recent latest', rows: [] },
  ];
  // The page that lists everything by name.
  const AZ = { id: 'az', slug: 'a-to-z', name: 'A to Z', who: 'Every project, and what it is in one line.' };
  const all = { FEATURED, CHECKED, SECTIONS, AZ };
  if (typeof module !== 'undefined') module.exports = all; else root.Sections = all;
})(this);
