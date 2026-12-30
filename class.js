// The class side of the prototype: everything the CR and the class put in. Sample data written by Team BlueRock.
// EX has one explanation per slide line: [plain English, Hinglish]. With a Gemini key set, "Go deeper" asks the live model.

export const SPACE = {
  name: 'B.Com, Section B', year: '2nd year, 2026-27', members: 58, crs: ['Riddhi', 'Aman'],
  subjects: [
    ['mkt', '📣', 'Principles of Marketing', 't1'], ['stat', '📊', 'Business Statistics', 't3'], ['law', '⚖️', 'Business Law', 't4'],
    ['acc', '🧾', 'Corporate Accounting', 't2'], ['eco', '📈', 'Microeconomics', 't5'], ['evs', '🌱', 'Environmental Studies', 't6']]
};

// Semester Setup: what the photo of the noticeboard and the syllabus turn into
export const TIMETABLE = { days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], slots: ['10:00', '11:00', '12:00'], cells: [['Stats', 'Mktg', 'Law', 'Mktg', 'Accts'], ['Law', 'Accts', 'Stats', 'Eco', 'Mktg'], ['Eco', 'EVS', 'Accts', 'Stats', 'Law']] };
export const DATES = [
  { id: 'quiz', d: [2, 19], t: 'Quiz: Contract Act', s: 'Business Law', k: 'Quiz', from: 'Law syllabus, page 2' },
  { id: 'asg', d: [2, 26], was: [2, 22], t: 'Maggi assignment', s: 'Principles of Marketing', k: 'Submit', from: 'Class group, 9 Feb, 4:12 pm', msg: 'Marketing assignment ab 26 Feb ko submit karna hai, 22 ko nahi. Viva bhi usi din.' },
  { id: 'viva', d: [2, 26], t: 'Viva on the assignment', s: 'Principles of Marketing', k: 'Viva', from: 'Class group, 9 Feb, 4:12 pm' },
  { id: 'ppt', d: [3, 11], t: 'Group presentation', s: 'Principles of Marketing', k: 'PPT', from: 'Marketing syllabus, page 3' },
  { id: 'int', d: [3, 17], t: 'Internal test 2', s: 'Business Statistics', k: 'Test', from: 'Exam notice' },
  { id: 'end', d: [4, 5], t: 'End-term exam', s: 'Principles of Marketing', k: 'Exam', from: 'Exam notice' }
];
// roll-number row read from the professor's sheet: [subject, attended, held]
export const ATTEND = { file: 'sheet_new_5feb.xlsx', roll: 23, rows: [['Principles of Marketing', 14, 17], ['Business Statistics', 17, 20], ['Business Law', 11, 16], ['Corporate Accounting', 19, 22], ['Microeconomics', 15, 18], ['Environmental Studies', 8, 9]] };

// WhatsApp Drop: what arrives in the class group on 9 February, and where each thing goes
export const DROP = [
  { who: 'Prof. Sen', kind: 'pdf', name: 'unit3 FINAL final(2).pdf', to: 'Principles of Marketing', in: 'Unit 3', why: 'Slides on segments, targets and positioning', ic: 'pdf' },
  { who: 'Meher', kind: 'img', name: 'IMG-20270209-WA0014.jpg', to: 'Business Statistics', in: 'Class of 9 Feb', why: 'A board photo about standard deviation', ic: 'image' },
  { who: 'Aman (CR)', kind: 'pdf', name: 'sheet_new_5feb.xlsx', to: 'Semester Setup', in: 'attendance', why: '58 roll numbers. Each student sees only their own row', ic: 'table' },
  { who: 'Kabir', kind: 'pdf', name: 'unit3 new.pdf', to: 'Skipped', in: 'same as Prof. Sen\'s file', why: 'Every page matches', ic: 'dup', dup: true },
  { who: 'Sana', kind: 'link', name: 'youtu.be/… positioning in 20 min', to: 'Lecture Shelf', in: 'Marketing, Unit 3', why: 'Covers slides 14 to 16', ic: 'yt' },
  { who: 'Prof. Sen', kind: 'msg', name: 'Marketing assignment ab 26 Feb ko submit karna hai, 22 ko nahi. Viva bhi usi din.', to: 'Semester Setup', in: '2 dates', why: 'Due date moved from 22 to 26 Feb', ic: 'cal', date: true }
];

// After-Class Recall: the class of 16 February
export const TODAY = {
  date: [2, 16], by: 'Riddhi, CR', at: '11:52', absent: 9,
  topics: [
    { id: 'position', name: 'Positioning', stuck: 6, slide: 'position', x: 'The spot a brand holds in the customer\'s mind, compared with rivals. The company can plan it, but only customers decide it. Ask people for one word about Dettol: that word is its position.', h: 'Customer ke dimaag mein brand ki jagah, doosre brands ke compare mein. Company plan kar sakti hai, par decide customer karta hai. Dettol bolo toh "germs" yaad aata hai: wahi uski position hai.' },
    { id: 'map', name: 'Perceptual map', stuck: 14, slide: 'map', x: 'A two-line graph of what buyers think. Pick two things they care about, such as price and taste, and place each brand on it. An empty corner may be a gap in the market, or a place nobody wants.', h: 'Do cheezon ka graph jo buyer ke liye important hain, jaise price aur taste. Har brand ko us par rakho. Khaali corner matlab gap ho sakta hai, ya phir wahan kisi ko kuch chahiye hi nahi.' },
    { id: 'three', name: 'The three questions', stuck: 3, slide: 'position', x: 'A clear position answers three things: for whom, against whom, and why us. If you can\'t fill all three in one sentence, the position is still vague.', h: 'Clear position teen sawaalon ka jawab deti hai: kiske liye, kiske against, aur hum hi kyun. Ek line mein teeno nahi bol paaye toh position abhi clear nahi hai.' }
  ],
  deeper: { position: 'Two brands can sell the same thing and hold different positions. Boat headphones stand for style at a low price; Sony stands for sound quality. Neither is better. Each is clear to its own buyer.', map: 'Try it on noodles. Put price on one line and "healthy to tasty" on the other. Maggi sits low-price and tasty. Oats noodles sit higher-price and healthy. Low-price and healthy is nearly empty, and that is the corner to ask questions about.', three: 'Maggi before 2015: for busy families and hungry children, against slow-cooked snacks, because it takes two minutes. After the relaunch, the "why us" had to change to safety.' },
  notes: { by: 'Sana', next: 'Kabir', n: 31, lines: ['Position = customer\'s mind, not the ad', 'Map needs 2 things buyers care about', 'Sir\'s example: Maggi, 2 minutes → safe again', 'Said twice: "expect this for 8 marks"', 'Next class: repositioning, read the Maggi case'] },
  earlier: [{ d: [2, 11], t: ['Targeting strategies', 'One offer or many'] }, { d: [2, 9], t: ['Segmentation', 'Four tests of a segment'] }, { d: [2, 4], t: ['Perceived risk', 'Why outside proof works'] }]
};
export const BOARD = { from: ['Meher', 'Kabir', 'Zoya', 'Dev'], prob: ['Glare on the left', 'Right half only', 'Out of focus', 'A head in the way'], unclear: 'Colgate' };

export const EXTRA = { map: { id: 'map', src: 'u3', slide: 15, name: 'Perceptual map', body: ['A graph of how buyers see brands on two things they care about.', 'Brands that sit close together are close rivals.', 'An empty space may be an opportunity, or a place no buyer wants.'] } };

export const EX = {
  needs: [['You feel something is missing: food, safety, belonging. Nobody has to sell you hunger.', 'Kuch kami mehsoos hoti hai: khaana, safety, apnapan. Bhook kisi ko bechni nahi padti.'], ['Hunger becomes "I want a dosa" in Chennai and "I want momos" in Delhi. Same need, different want.', 'Bhook ek hi hai, par Chennai mein dosa chahiye aur Delhi mein momos. Need same, want alag.'], ['Wanting an iPhone is a want. Having the money and choosing to spend it makes it demand.', 'iPhone chahiye toh want hai. Paise bhi hain aur dene ko ready bhi ho, toh demand hai.'], ['Marketing didn\'t invent thirst. It made you think of one brand when you feel it.', 'Pyaas marketing ne nahi banayi. Pyaas lagte hi ek brand yaad aaye, woh marketing hai.']],
  mix: [['The four things a company can control: what it sells, for how much, where, and how it tells you.', 'Chaar cheezein company ke haath mein hain: kya bechna hai, kitne mein, kahan, aur kaise batana hai.'], ['If one of the four says "premium" and another says "cheap", buyers stop believing both.', 'Ek "premium" bole aur doosra "sasta", toh customer dono par bharosa nahi karta.'], ['Imagine a ₹5,000 perfume on a footpath stall. The place is arguing with the price.', 'Socho ₹5,000 ka perfume footpath par. Place aur price aapas mein lad rahe hain.']],
  value: [['What you get, minus everything you give up to get it. A higher price can still be good value.', 'Jo mila, minus jo diya. Mehngi cheez bhi achhi value ho sakti hai.'], ['A free sample with a two-hour queue isn\'t free. You paid with time.', 'Do ghante ki line ke baad free sample free nahi hai. Aapne time diya.'], ['A ₹60 thali can delight you and a ₹600 one can disappoint. It depends what you expected.', '₹60 ki thali khush kar sakti hai aur ₹600 wali niraash. Sab expectation par hai.']],
  buying: [['You notice a problem, look around, compare, pay, and then judge whether it was worth it.', 'Problem dikhi, search kiya, compare kiya, khareeda, phir socha sahi kiya ya nahi.'], ['You don\'t compare ten brands of salt. You pick the usual one.', 'Namak ke dus brand compare nahi karte. Jo hamesha lete ho, wahi uthate ho.'], ['That small "should I have bought the other one?" feeling. Good brands calm it with service.', '"Doosra wala lena chahiye tha kya?" wali feeling. Achhe brand ise service se shaant karte hain.']],
  risk: [['It\'s the fear, not the fact. A safe product can still feel risky, and that stops the sale.', 'Baat dar ki hai, sach ki nahi. Safe product bhi risky lag sakta hai, aur bikri ruk jaati hai.'], ['Will it harm me, waste my money, embarrass me, or simply not work?', 'Nuksaan karega? Paise doobenge? Log hasenge? Ya kaam hi nahi karega?'], ['The seller always says "it\'s safe". A lab with nothing to gain is easier to believe.', 'Bechne wala toh "safe hai" bolega hi. Lab ka koi fayda nahi, isliye us par bharosa hota hai.']],
  segment: [['Split the crowd into groups where people inside each group want roughly the same thing.', 'Bheed ko aise groups mein baanto jahan har group ko lagbhag ek hi cheez chahiye.'], ['Age, place, lifestyle, or how people actually buy. The last one is often the most useful.', 'Umar, jagah, lifestyle, ya log kaise khareedte hain. Aakhri wala aksar sabse kaam ka hota hai.'], ['Can you count them, are there enough, can you reach them, and do they behave differently? Four yeses.', 'Gin sakte ho? Kaafi hain? Pahunch sakte ho? Alag behave karte hain? Chaaron haan hone chahiye.']],
  target: [['Everyone gets the same thing. Cheap to run, and easy for rivals to beat in any one group.', 'Sabko ek hi cheez. Chalana sasta, par har group mein rival aapko hara sakta hai.'], ['A different offer for each group you choose. You win more groups and pay for each one.', 'Har chune hue group ke liye alag offer. Zyada groups jeeto, par har ek ka kharcha do.'], ['Put everything into one group. Right for a small firm, risky if that group shrinks.', 'Sab kuch ek group par lagao. Chhoti company ke liye sahi, par group chhota hua toh risk.']],
  position: [['Not what the ad says. What comes into a buyer\'s head when they hear the name, next to its rivals.', 'Ad kya bolta hai woh nahi. Naam sunte hi buyer ke dimaag mein kya aata hai, rivals ke saath rakh kar.'], ['The company can aim for "premium". If buyers think "overpriced", then overpriced is the position.', 'Company "premium" bol sakti hai. Agar buyer ko "overpriced" lage, toh position overpriced hi hai.'], ['Fill in one line: "For ___, unlike ___, we ___." If you can\'t, the position isn\'t clear yet.', 'Ek line poori karo: "___ ke liye, ___ se alag, hum ___." Nahi ho rahi toh position clear nahi hai.']],
  map: [['Two lines crossing: price up and down, taste left and right. Each brand is a dot where buyers put it.', 'Do lines: ek par price, ek par taste. Har brand ek dot hai, jahan buyers use rakhte hain.'], ['Close dots fight for the same buyer. Far dots hardly compete.', 'Paas wale dots ek hi buyer ke liye ladte hain. Door wale mushkil se compete karte hain.'], ['Before you rush into an empty corner, ask why it\'s empty.', 'Khaali corner dekh kar bhaago mat. Pehle poocho ki khaali kyun hai.']],
  reposition: [['The brand stays. What people think of it is what you\'re trying to move.', 'Brand wahi rehta hai. Log uske baare mein kya sochte hain, woh badalna hai.'], ['Something broke it, time passed it by, or too many brands now say the same thing.', 'Ya toh kuch toot gaya, ya zamana badal gaya, ya sab wahi bol rahe hain.'], ['Maggi\'s problem was fear. A discount would have answered a question nobody asked.', 'Maggi ki problem dar thi. Discount us sawaal ka jawab hota jo kisi ne poocha hi nahi.']],
  plc: [['Launch, take off, level out, fade. Sales trace a hill.', 'Launch, tez growth, phir flat, phir girawat. Sales ek pahaad jaisi dikhti hai.'], ['Early on you spend more than you earn. The money comes once many people buy and costs have settled.', 'Shuru mein kamai se zyada kharcha. Paisa tab aata hai jab bahut log khareedte hain aur cost settle ho jaati hai.'], ['New flavours, new uses, new cities. It\'s why there are so many kinds of noodles.', 'Naye flavour, naye use, naye sheher. Isiliye noodles ki itni varieties hain.']],
  price: [['Charge the keenest buyers first, then come down. New phones do this.', 'Pehle unse lo jo sabse zyada chahte hain, phir price ghatao. Naye phone aise hi aate hain.'], ['Go in low, fill the market fast. Jio in 2016 is the example everyone remembers.', 'Kam price se ghuso, jaldi sabko pakdo. 2016 ka Jio sabko yaad hai.'], ['A low price only survives if making more units makes each one cheaper.', 'Kam price tabhi tikti hai jab zyada banane se har piece sasta pade.']],
  equity: [['Same biscuit, two wrappers. What you\'d pay extra for the known one is its equity.', 'Same biscuit, do wrapper. Jaane-maane wale ke liye jo extra doge, wahi equity hai.'], ['People know it, link good things to it, trust its quality, and come back.', 'Log jaante hain, achhi cheezein jodte hain, quality par bharosa hai, aur wapas aate hain.'], ['Buyers forgave Maggi because they missed it. A new brand would have ended there.', 'Logon ne Maggi ko maaf kiya kyunki use miss kar rahe the. Naya brand wahin khatam ho jaata.']]
};

// Lecture Shelf: which minutes to watch, matched to slides
export const SHELF = [
  { u: 'Unit 3', t: 'Positioning in 20 minutes', len: '21:40', from: '4:10', to: '11:30', why: 'Slides 14 and 15', by: 'Sana' },
  { u: 'Unit 3', t: 'STP full lecture', len: '58:12', from: '12:05', to: '24:50', why: 'Slide 5, four tests of a segment', by: 'Riddhi, CR' },
  { u: 'Unit 2', t: 'How people decide to buy', len: '16:03', from: '2:20', to: '9:00', why: 'Slide 6', by: 'Prof. Sen', swap: true }
];

// Paper Decoder: marks each topic carried in four past papers of 50 marks
export const PAPERS = { years: [2023, 2024, 2025, 2026], by: 'the 2025-26 batch', marks: { position: [10, 10, 8, 10], segment: [6, 6, 8, 6], plc: [8, 0, 10, 6], mix: [6, 6, 0, 6], buying: [6, 0, 6, 6], equity: [0, 8, 6, 0], target: [5, 0, 8, 0], reposition: [0, 6, 0, 6], price: [5, 5, 0, 5], risk: [0, 5, 0, 5], value: [4, 0, 4, 0], needs: [0, 4, 0, 0] },
  asked: { position: [[2026, 10, 'What is positioning? Explain with a perceptual map of any product you use.'], [2025, 8, '"Position is decided by the customer." Discuss.'], [2024, 10, 'Explain positioning and its three questions, with an example.'], [2023, 10, 'Define positioning. How does it differ from promotion?']], segment: [[2026, 6, 'State the tests of a useful segment.'], [2025, 8, 'Segment the market for two-wheelers in India.'], [2024, 6, 'What are the bases of segmentation?'], [2023, 6, 'Why do firms segment a market?']] } };

// Squad Teach-Back: the group presentation room
export const SQUAD = {
  title: 'A millet snack for Kolkata', file: 'Group 4 - Millet snack.pptx', brief: 'Presentation brief - Prof. Sen.pdf', limit: 8,
  issues: [
    { id: 'miss', who: 'Meher', bad: true, h: 'The brief asks for a launch budget', p: 'None of your 12 slides has one. It carries 5 of 25 marks.', src: 'Brief, point 4' },
    { id: 'clash', who: 'Sana and Meher', bad: true, h: 'Two slides disagree', p: 'Slide 4 says your buyers are 18 to 24. Slide 9 says 18 to 30.', src: 'Slides 4 and 9' },
    { id: 'term', who: 'Kabir', bad: true, h: 'Wrong word on slide 7', p: 'It calls ₹20 "skimming". Your class slide says starting low is penetration pricing.', src: 'Unit 4, slide 10', c: 'price' },
    { id: 'src', who: 'You', bad: false, h: 'Slide 3 has no source', p: '"Healthy snacks are growing fast." Expect "says who?"', src: 'Slide 3' }],
  parts: [{ n: 'You', p: 'Market', s: 'Slides 1-3', t: 125 }, { n: 'Sana', p: 'Segments', s: 'Slides 4-6', t: 120 }, { n: 'Kabir', p: 'Pricing', s: 'Slides 7-8', t: 105 }, { n: 'Meher', p: 'Launch plan', s: 'Slides 9-12', t: 200, cut: 70 }],
  teach: { Sana: ['Buyers are 18 to 24, hostel and PG students.', 'They snack after 10 pm, and chips are the usual choice.', 'We checked size, reach and need. All three pass.'], Kabir: ['₹20 for 40 g, just under branded chips.', 'Low price first, so people try it.', 'Costs fall once we cross 5,000 packs a week.'], Meher: ['40 college canteens first, then kirana shops.', 'Canteens charge no shelf fee.', 'We move on when half the buyers come back.'] },
  len: { Sana: 54, Kabir: 48, Meher: 57 }
};

export const HANDOVER = { to: 'B.Com, Section B, 2027-28', give: [['pdf', 'Slides and case notes', '41 files'], ['paper', 'Past papers', '5 years, with this year\'s added'], ['photos', 'Clean board notes', '19 classes'], ['today', 'Day-by-day topic list', '64 topics, in the order they were taught'], ['play2', 'Lecture Shelf', '17 videos, with minutes']], keep: ['Your assignments and spoken answers', 'Your Memory Meter and attendance', 'Names on doubts and notes'] };

export const SQ = {  // the question each student answers about their own part
  id: 'g0', from: 'teach', marks: 5, ask: 'Teach your three slides in 60 seconds, as if Meher has never seen them.',
  pts: [
    { k: 'health|millet|bajra|ragi|snack', got: 'What the market is', miss: 'Which market is this?', ex: 'The market is healthy packaged snacks for students.' },
    { k: 'grow|badh|trend|demand|zyada', got: 'That it is growing', miss: 'Is it growing or shrinking, and how do you know?', ex: 'Demand for healthy snacks is growing.' },
    { k: 'gap|nahi milt|no one|koi nahi|missing|canteen|available|option', got: 'The gap we fill', miss: 'So what is missing in Kolkata today?', ex: 'College canteens have no cheap healthy option, and that is our gap.' }],
  h1: 'You said the market is growing. So what is missing in it?', h2: 'Look at slide 3: what can\'t a student buy in the canteen today?',
  say: ['Log ab healthy snacks zyada khareed rahe hain, millet ka trend badh raha hai.', 'Par college canteen mein sasta healthy option milta hi nahi, wahi gap hai jo hum bhar rahe hain.']
};
