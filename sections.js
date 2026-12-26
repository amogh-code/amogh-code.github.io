// The whole site, top to bottom: what is featured, the topics, and the projects in each.
// Each row is [repo, title, two words, one line, drawing], best first. What stands here wins over the repo's own project.json, so all of it reads as one list.
// The two words say what the thing is ("Mars colony"), the line says what you do in it. The name is already in the drawing.
// Projects that aren't listed place themselves: see `placed` in repos.js. After adding a topic, run `node make-pages.mjs`.
// A topic page fits one laptop screen up to about 12 projects. Past that, split the topic.
// Every topic stands under one of the titles in GROUPS, which are all the menu shows. A new project picks a topic, so it lands under a title by itself.
(function (root) {
  // On the front page. The first list is big, the second small. Beside them stand the newest projects, which nobody has to pick.
  const FEATURED = [['novum', 'fulgurite', 'unsaid', 'longhand'], ['ask-university', 'reddy-anna-is-coming', 'miyog', 'theask']];

  // When the rows below were last checked against the repos. Anything pushed later is asked for its project.json.
  const CHECKED = '2026-12-26T14:30:00Z';

  // The newest listed projects, for when GitHub can't be asked.
  const BORN = { retort: '2026-12-26T14:23:53', 'no-blueprint': '2026-12-26T11:52:45', lattu: '2026-12-26T11:50:35', 'model-kit': '2026-12-26T11:47:08', 'called-it': '2026-12-26T11:46:42', 'by-what-rule': '2026-12-26T11:45:27', 'one-strip': '2026-12-25T13:39', 'tiny-counter': '2026-12-24T13:59:16', 'unbreakable-file': '2026-12-24T13:59:02', 'offline-merge': '2026-12-24T13:58:45', evolver: '2026-12-24T13:58:31', 'unfakeable-record': '2026-12-24T11:13', 'world-from-a-seed': '2026-12-24T11:11' };

  // The titles in the menu, in order. `short` is the name on a phone, where all of them fit in one row.
  const GROUPS = [
    { id: 'you', slug: 'know-yourself', name: 'Know yourself', short: 'You', who: 'Tests, habits, big questions and a better memory.', art: 'eyes' },
    { id: 'schools', slug: 'universities', name: 'Universities', short: 'Universities', who: 'Whole subjects, start to finish.', art: 'dots' },
    { id: 'science', slug: 'maths-and-science', name: 'Maths and science', short: 'Science', who: 'Numbers, experiments, and what’s inside the machine.', art: 'echo' },
    { id: 'world', slug: 'the-world', name: 'The world', short: 'World', who: 'Nature, the sky, and who runs things.', art: 'slices' },
    { id: 'make', slug: 'make-and-play', name: 'Make and play', short: 'Make', who: 'Sounds, words, and things you can use today.', art: 'tug' },
  ];

  const SECTIONS = [
    { id: 'tests', slug: 'tests', group: 'you', name: 'Tests of you', who: 'For people who are curious about themselves.', art: 'eyes', tags: 'test quiz iq eq learning ability personality psychology creative creativity emotional', guess: /\b(iq|eq|personality|creativity|handwriting|intelligence test|test of)\b/gi, rows: [
      ['novum', 'Novum', 'Intelligence test', 'Novum is an intelligence test with no questions.', 'angle'],
      ['fulgurite', 'Fulgurite', 'Creativity test', 'A test where you hide the pattern instead of finding it.', 'circles'],
      ['crease', 'Crease', 'Learning test', 'Seven short tests fold a sheet of paper, and it opens to show how you learned.', 'slices'],
      ['unsaid', 'Unsaid', 'Emotions test', 'Read other people’s feelings, drawn as moving air.', 'eyes'],
      ['longhand', 'Longhand', 'Handwriting reader', 'Put your handwriting on a light table and see what it gives away.', 'slant'],
    ] },
    { id: 'mind', slug: 'psychology', group: 'you', name: 'Psychology', who: 'For people who wonder why they just did that.', art: 'tangle', tags: 'brain behaviour behavior mental feelings bias habit', guess: /\b(psycholog\w*|mind|bias(es)?|habits?|attention|emotions?|anxiety|stress|thoughts?|decisions?|procrastinat\w*|confidence|therapy)\b/gi, rows: [
      ['procrastination-lab', 'Procrastination Lab', 'Why delay?', 'Walk around a 3D piazza and see why people put things off.'],
      ['countercheck', 'Countercheck', 'Mind experiments', 'Nine quick experiments you play on your own mind.', 'seesaw'],
      ['bias-arcade', 'Bias Arcade', 'Bias games', 'Five small games that tilt like a pinball machine when your thinking does.'],
      ['attention-fitness', 'Attention Fitness', 'Attention tricks', 'Play five magic tricks on your own attention and see what you miss.'],
      ['confidence-calibrator', 'Confidence Calibrator', 'Confidence check', 'Lead 1,000 birds home by knowing how sure you really are.'],
      ['second-look', 'Second Look', 'Painful thoughts', 'Play with six pictures and see how a painful thought works.', 'tangle'],
      ['keystone-habits', 'Keystone', 'Habit building', 'Learn how habits work by playing with them.', 'bricks'],
      ['exam-anxiety-trainer', 'Exam Anxiety Trainer', 'Exam nerves', 'Have your worst exam on purpose, and see which pressure costs you marks.'],
    ] },
    { id: 'philosophy', slug: 'philosophy', group: 'you', name: 'Philosophy', who: 'For people who won’t take “because” for an answer.', art: 'questions', tags: 'ideas thinking why ethics', guess: /\b(philosoph\w*|ethic\w*|moral\w*|consciousness|free will|paradox\w*|meaning|trolley)\b/gi, rows: [
      ['theask', 'The Ask', 'Ideas library', 'An open library of big ideas where nothing is taken on faith.', 'questions'],
      ['miyog', 'MIYOG', 'Invention research', 'Can the act of inventing be built like a machine?', 'curves'],
      ['viva-machine', 'Viva Machine', 'Asking why', 'Explain how everyday things work to a wooden doll who keeps asking why.'],
    ] },
    { id: 'learn', slug: 'memory', group: 'you', name: 'Learning and memory', who: 'For students, teachers and anyone who forgets.', art: 'dots', tags: 'remember study learn exam school student teacher history', guess: /\b(memory|memor\w+|learn\w*|teach\w*|stud(y|ent|ents|ying)|exams?|textbooks?|tutor|school|recall|forget\w*|quiz|histor(y|ic|ical))\b/gi, rows: [
      ['skill-tree-of-everything', 'Skill Tree of Everything', 'Learning map', 'Pull a leaf from a tree of 115,000 ideas and see what to learn before it.'],
      ['memory-palace-engine', 'Memory Palace Engine', 'Walkable textbook', 'Drop in a textbook chapter and walk through it as a palace on a lake.'],
      ['lifelong-recall', 'Lifelong Recall', 'Big history', 'Light up 13.8 billion years of history by remembering it.'],
      ['time-machine-history', 'Time Machine History', 'Ask history', 'Plug a cord into one of 30 people from the past and ask them anything.'],
      ['teach-the-novice', 'Teach the Novice', 'Teaching practice', 'Look inside Ira’s head, find out why she gets fractions wrong, and change her mind.'],
      ['ebb', 'Ebb', 'Memory experiments', 'Ebb is seven experiments on your own memory, and a tool to study with.', 'cards'],
      ['forgetting-map', 'Forgetting Map', 'Country quiz', 'Find 14 countries and see which of all 195 you know, and which you’ll forget first.'],
      ['learning-passport', 'Learning Passport', 'Skill stamps', 'Fill a passport by showing what you can do, one stamp at a time.'],
      ['sleep-study-coach', 'Sleep Study Coach', 'Sleep science', 'See what a night’s sleep does to what you just learned.'],
      ['cue-lab', 'Cue Lab', 'Memory triggers', 'See if a place, a tune or a smell can bring a memory back.'],
      ['citizen-learning-trials', 'Citizen Learning Trials', 'Moth spotting', 'Learn eight kinds of moth and find out how your own memory works.'],
    ] },
    // Only whole universities. This row is the front door; the finished schools behind it come from its own list, live (see schools() in data.js). No other project can place itself here.
    { id: 'schools', slug: 'universities', group: 'schools', name: 'Universities', who: 'Whole subjects, start to finish.', art: 'dots', tags: 'university college degree course school subject learn study', rows: [
      ['ask-university', 'ASK University', 'Open university', 'Type a few things you love, like painting, law and biology, and start learning.', 'dots'],
    ] },
    { id: 'maths', slug: 'maths', group: 'science', name: 'Maths', who: 'For people who were told they’re bad at it.', art: 'echo', tags: 'math mathematics numbers probability chance random', guess: /\b(maths?|mathematic\w*|proofs?|numbers?|geometry|algebra|calculus|statistics|probabilit\w*|random\w*|chance|fractals?)\b/gi, rows: [
      ['proof-universe', 'Proof universe', 'Hands-on maths', 'Pull, cut and turn your way from counting to unsolved maths.'],
      ['slide-stretch-turn', 'Slide, Stretch, Turn', 'Playable proof', 'Reach a famous proof in one afternoon, just by moving things.'],
      ['called-it', 'Called It', 'Predicting randomness', 'Play thirteen “random” machines, and see each result was printed before you began.'],
      ['one-student-textbook', 'One-Student Textbook', 'Chance explained', 'A pop-up book about chance that adds and tears out pages as you answer.'],
      ['misconception-atlas', 'Misconception Atlas', 'Maths mistakes', 'Get a sum wrong and see which wrong idea sent you there.'],
      ['offline-village-tutor', 'The Village Quilt', 'Everyday maths', 'Learn everyday maths by sewing a village year, one cloth patch a month.'],
    ] },
    { id: 'lab', slug: 'lab', group: 'science', name: 'Science lab', who: 'For people who’d rather try it than read about it.', art: 'needles', tags: 'science chemistry medicine drugs physics experiment molecule pharmacy', guess: /\b(chemi\w+|molecul\w+|medicin\w+|drugs?|pharma\w*|proteins?|reactions?|physics|experiments?|quantum|laborator(y|ies)|virtual lab)\b/gi, rows: [
      ['science-sandbox', 'Science Sandbox', 'Typed experiments', 'Write an experiment in plain words and it happens in a tray of sand.'],
      ['retort', 'Retort', 'Chemistry lab', 'Build molecules atom by atom, then pour two bottles together and see what happens.'],
      ['one-strip', 'One Strip', 'Medicinal chemistry', 'All of medicinal chemistry, packed into a strip of 44 tablets.'],
    ] },
    { id: 'computers', slug: 'computers', group: 'science', name: 'Computers', who: 'For people who want to see inside the machine.', art: 'bricks', tags: 'computer science code data security privacy algorithm ai machine learning', guess: /\b(computers?|computing|chips?|circuits?|algorithms?|encrypt\w*|cryptograph\w*|files?|offline|data ?sets?|own data|neural|machine learning|models?|procedural|script file)\b/gi, rows: [
      ['chip-from-sand', 'Chip from sand', 'Handmade computer', 'Flip two switches, then zoom out until they are a whole computer playing a game.'],
      ['evolver', 'Evolver', 'Evolved machines', 'Turn a crank to breed a machine that walks, then breed your own designs.'],
      ['model-kit', 'Model Kit', 'Model maker', 'Drop in a spreadsheet and build a small model that guesses one column from the rest.'],
      ['world-from-a-seed', 'World from a Seed', 'World generator', 'Plant any number and an endless land with rivers and towns grows from it.'],
      ['unbreakable-file', 'Unbreakable File', 'File rescue', 'Smash a file into pieces, lose a few, and still get all of it back.'],
      ['prove-without-telling', 'Prove Without Telling', 'Private proof', 'Prove you’re over 18 without giving your birthday, then try to break the proof.'],
      ['unfakeable-record', 'Unfakeable Record', 'Tamper alarm', 'Change one line of a shared record and try to get away with it.'],
      ['offline-merge', 'Offline Merge', 'Offline teamwork', 'Zip together two lists edited apart, then try to make a word disappear.'],
      ['tiny-counter', 'Tiny Counter', 'Crowd counting', 'Pour a million ants into a matchbox and read off how many different ones came.'],
    ] },
    { id: 'earth', slug: 'earth', group: 'world', name: 'Life and Earth', who: 'For people who want to push nature and see what gives.', art: 'slices', tags: 'nature climate animals biology water', guess: /\b(climate|weather|monsoon|rain|ocean|cells?|species|animals?|evolution|ecosystem|food web|forest|biolog\w*|living things|geology|body)\b/gi, rows: [
      ['cell-city', 'Cell city', 'Living cell', 'One of your cells, running as a town you can walk into. Cut its power.'],
      ['no-blueprint', 'No Blueprint', 'Body mathematics', 'Grow a whole animal from twelve numbers and see the equation behind each part.'],
      ['evolution-arena', 'Evolution Arena', 'Evolution simulator', 'Wake eight random bodies on a racetrack and watch their descendants learn to run.'],
      ['monsoon-machine', 'Monsoon machine', 'Moving rain', 'Paint heat onto the ocean and watch India’s rain move.'],
      ['ocean-drift', 'Ocean Drift', 'Ocean currents', 'Drop a bottle anywhere in the sea and real currents carry it.'],
      ['climate-steering-wheel', 'Climate steering wheel', 'Climate policy', 'Steer the world’s climate policies and see where the road is in 2100.'],
      ['extinction-web', 'Extinction Web', 'Food webs', 'Take one species out of a real food web and watch what falls with it.'],
    ] },
    { id: 'space', slug: 'space', group: 'world', name: 'Space', who: 'For people who look up.', art: 'slices', tags: 'sky planets stars astronomy', guess: /\b(space|planets?|exoplanets?|stars?|satellites?|asteroids?|orbits?|moon|mars|saturn|universe|telescope|galax(y|ies)|rockets?)\b/gi, rows: [
      ['mission-architect', 'Mission Architect', 'Saturn missions', 'Plan a real trip to Saturn by stealing speed from other planets.'],
      ['arcadia', 'Arcadia', 'Mars colony', 'Unplug one machine in a buried Mars town and see how long 100 people last.'],
      ['exoplanet-hunter', 'Exoplanet hunter', 'Planet finder', 'Find real planets in real starlight by hand, then search 207,617 stars live.'],
      ['universe-tuner', 'Universe Tuner', 'Rewrite physics', 'Turn gravity and seven other numbers of nature, and see if stars still form.'],
      ['near-miss', 'Near Miss', 'Asteroid defence', 'Find an asteroid, work out if it will hit, and push it away.'],
      ['sky-tonight', 'Sky tonight', 'Satellite spotting', 'See every satellite above you right now, on the sky you would really see.'],
      ['panchang', 'Panchang', 'Festival calendar', 'Drag the Moon and watch it decide when Diwali falls.'],
    ] },
    { id: 'power', slug: 'money', group: 'world', name: 'Money and power', who: 'For people who think they’d run it better.', art: 'seesaw', tags: 'economy politics finance government war strategy', guess: /\b(econom(y|ic|ics)|money|bank|trade|tariffs?|elections?|votes?|voting|govern(ment)?|policy|markets?|prices?|negotiat\w*|pandemic|war)\b/gi, rows: [
      ['pandemic-room', 'Pandemic Room', 'Outbreak control', 'A new virus lands in India, and you decide what happens next.'],
      ['money-from-nothing', 'Money from nothing', 'Central bank', 'Run a central bank until something breaks.'],
      ['trade-war-board', 'Trade War Board', 'Tariff simulator', 'Put a tariff on any country and watch whose bill it lands on.'],
      ['same-votes', 'Election Engine', 'Voting systems', 'Real votes from seven countries, counted twelve different ways.'],
      ['negotiation-gym', 'Negotiation Gym', 'Bargaining practice', 'Haggle with seven opponents who play by game theory.', 'tug'],
    ] },
    { id: 'india', slug: 'india', group: 'world', name: 'India', who: 'For people who live here, and people who wonder how it all holds together.', art: 'traffic', tags: 'indian bharat desi', guess: /\b(india|indian|indias|bengaluru|bangalore|hindi|railways?|cricket|village)\b/gi, rows: [
      ['reddy-anna-is-coming', 'Reddy Anna Is Coming', 'Driving comedy', 'Drive an auto through the real Bengaluru. Reddy Anna is five minutes away.', 'traffic'],
      ['rail-pulse', 'Rail pulse', 'Train delays', 'Stop one station and watch India’s trains run late.'],
      ['river-ledger', 'River ledger', 'River dams', 'Put a dam on a real Indian river and watch who goes dry.'],
      ['thali-economics', 'Stop the rain', 'Food prices', 'Paint drought on India and watch dinner shrink.'],
      ['lipi', 'Lipi', 'Indian scripts', 'Watch one letter from Ashoka’s rock become the scripts of half of Asia.'],
    ] },
    { id: 'sound', slug: 'music', group: 'make', name: 'Sound and language', who: 'For people who’d rather listen.', art: 'strings', tags: 'audio music song voice talk speech words', guess: /\b(music|songs?|sounds?|ragas?|voice|speech|languages?|words?|stor(y|ies)|films?|poetry)\b/gi, rows: [
      ['raga-engine', 'Raga Mahal', 'Indian music', 'A palace where every window is a note and every raga has its rules.'],
      ['language-time-machine', 'Language time machine', 'Word history', 'Pull a word through 2,000 years and watch its sounds bend, split and vanish.'],
      ['foley', 'Foley', 'Music maker', 'Record any sound and get 15 seconds of music made only from it.', 'strings'],
      ['sound-link', 'Sound Link', 'Sound messages', 'Write on a tin, pull the string, and another device reads it by sound.'],
      ['livestage', 'LiveStage', 'Speech drawing', 'Talk, and the board draws what you say in chalk.', 'doodles'],
    ] },
    { id: 'tools', slug: 'tools', group: 'make', name: 'Tools', who: 'For people with a problem to fix today.', art: 'tug', tags: 'tool useful help utility', guess: /\b(plugin|legal|consumer|privacy|compliance|business(es)?|calculator|tool for)\b/gi, rows: [
      ['lattu', 'Lattu', 'Maker’s toolbox', 'Get one free package and build live worlds, sounds and simulations yourself.'],
      ['paintable', 'Paintable', 'Paint tracer', 'Turn any picture into a numbered sheet you can trace and paint.'],
      ['by-what-rule', 'By what rule?', 'Decision models', 'Put in a table, pick or write the rule, and watch which option it chooses.'],
      ['dpdp-desk', 'DPDP Desk', 'Privacy plugin', 'A free WordPress plugin that makes a site’s trackers wait for a yes.'],
      ['destroyherbalifeindia', 'Destroy Herbalife India', 'Legal help', 'Evidence, law and legal help for India.'],
    ] },
    { id: 'startups', slug: 'startups', group: 'make', name: 'Startups', who: 'For people who want to use the real thing.', art: 'bricks', tags: 'startup company business product', rows: [] },
    { id: 'new', slug: 'new', group: 'make', name: 'Everything else', who: 'Too new for a topic.', art: 'cards', tags: 'recent latest', rows: [] },
  ];
  // The page that lists everything by name.
  const AZ = { id: 'az', slug: 'a-to-z', name: 'A to Z', short: 'A to Z', art: 'cards', who: 'Every project, and what it is in one line.' };
  const all = { FEATURED, CHECKED, BORN, GROUPS, SECTIONS, AZ };
  if (typeof module !== 'undefined') module.exports = all; else root.Sections = all;
})(this);
