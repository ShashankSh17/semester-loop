// Sample course, assignment and questions. Written for this prototype by Team BlueRock.
// Used by the app and by the server function, so both grade against the same slides.

export const DAY0 = Date.UTC(2027, 0, 1);
export const dayOf = (m, d) => Math.round((Date.UTC(2027, m - 1, d) - DAY0) / 864e5);

export const COURSE = {
  id: 'mkt', emoji: '📣', title: 'Principles of Marketing', section: 'B.Com, Section B',
  cr: 'Riddhi', members: 58,
  about: 'This class notebook covers **how companies understand customers** and choose where to compete. It moves from needs, wants and the marketing mix to **consumer behaviour**, then to **segmentation, targeting and positioning**. The case note follows **Maggi noodles** from the June 2015 recall to the November 2015 relaunch, and asks how a brand wins back trust.'
};

export const SOURCES = [
  { id: 'u1', name: 'Unit 1 - Marketing basics.pdf', by: 'Riddhi, CR', on: [1, 14] },
  { id: 'u2', name: 'Unit 2 - Consumer behaviour.pdf', by: 'Riddhi, CR', on: [2, 2] },
  { id: 'u3', name: 'Unit 3 - Segment, target, position.pdf', by: 'Riddhi, CR', on: [2, 9] },
  { id: 'case', name: 'Case note - Maggi 2015.pdf', by: 'Prof. Sen', on: [2, 23], missed: true },
  { id: 'u4', name: 'Unit 4 - Product, price, brand.pdf', by: 'Riddhi, CR', on: [3, 9] }
];

// one slide per idea; mins = time to learn it from zero, marks = weight in the test
export const CONCEPTS = [
  { id: 'needs', src: 'u1', slide: 4, name: 'Needs, wants, demand', on: [1, 14], mins: 20, marks: 4,
    body: ['Need: a basic state of lacking something, such as hunger.', 'Want: the form a need takes, shaped by culture and personality.', 'Demand: a want backed by the ability and willingness to pay.', 'Marketers do not create needs. They shape wants.'] },
  { id: 'mix', src: 'u1', slide: 9, name: 'Marketing mix (4 Ps)', on: [1, 21], mins: 30, marks: 6,
    body: ['Product, price, place and promotion.', 'The four must tell the same story to the customer.', 'Example: a premium product sold at a discount store sends a mixed signal.'] },
  { id: 'value', src: 'u1', slide: 12, name: 'Value and satisfaction', on: [1, 28], mins: 20, marks: 4,
    body: ['Customer value = benefits received minus total cost paid.', 'Cost includes money, time and effort.', 'Satisfaction compares what the customer got with what they expected.'] },
  { id: 'buying', src: 'u2', slide: 6, name: 'Buying decision process', on: [2, 2], mins: 30, marks: 6,
    body: ['Five steps: problem recognition, information search, evaluation, purchase, post-purchase behaviour.', 'Habit purchases skip the middle steps.', 'After purchase, doubt is common. This is called cognitive dissonance.'] },
  { id: 'risk', src: 'u2', slide: 11, name: 'Perceived risk and trust', on: [2, 4], mins: 25, marks: 5,
    body: ['Perceived risk: what the buyer fears could go wrong, even if the real risk is low.', 'Types: health, money, social and performance risk.', 'Proof from outsiders, such as lab tests, lowers it more than the company\'s own claims.'] },
  { id: 'segment', src: 'u3', slide: 5, name: 'Segmentation', on: [2, 9], mins: 30, marks: 6,
    body: ['Dividing a market into groups with similar needs.', 'Bases: demographic, geographic, psychographic and behavioural.', 'A useful segment is measurable, large enough, reachable and different.'] },
  { id: 'target', src: 'u3', slide: 9, name: 'Targeting strategies', on: [2, 11], mins: 25, marks: 5,
    body: ['Undifferentiated: one offer for everyone.', 'Differentiated: a separate offer for each chosen segment. Costs more.', 'Concentrated: one segment only.'] },
  { id: 'position', src: 'u3', slide: 14, name: 'Positioning', on: [2, 16], mins: 35, marks: 8,
    body: ['The place a brand holds in the customer\'s mind, compared with rivals.', 'It is decided by the customer, not by the company.', 'A clear position answers: for whom, against whom, and why us.'] },
  { id: 'reposition', src: 'u3', slide: 16, name: 'Repositioning', on: [2, 18], mins: 30, marks: 6,
    body: ['Changing the place a brand already holds in the customer\'s mind.', 'Needed when the old position is damaged, outdated or crowded.', 'Fix the real cause first. If trust is broken, a lower price does not repair it.'] },
  { id: 'plc', src: 'u4', slide: 5, name: 'Product life cycle', on: [3, 9], mins: 30, marks: 6,
    body: ['Four stages: introduction, growth, maturity, decline.', 'Profit is usually highest in late growth and early maturity.', 'In maturity, firms change the market, the product or the mix to extend it.'] },
  { id: 'price', src: 'u4', slide: 10, name: 'Skimming and penetration', on: [3, 16], mins: 25, marks: 5,
    body: ['Skimming: start high, lower later. Suits a new product with few rivals.', 'Penetration: start low to win share fast. Suits price-sensitive markets.', 'Penetration needs costs that fall as volume grows.'] },
  { id: 'equity', src: 'u4', slide: 14, name: 'Brand equity', on: [3, 23], mins: 30, marks: 6,
    body: ['The extra value a known brand name adds to a product.', 'Built from awareness, associations, perceived quality and loyalty.', 'Strong equity gives a brand a cushion in a crisis, but it is not unlimited.'] }
];

export const CASE = { id: 'case', src: 'case', slide: 1, name: 'Maggi 2015: what happened',
  body: ['5 June 2015: the food regulator (FSSAI) orders Maggi noodles off the market over lead levels.', '13 August 2015: the Bombay High Court sets the order aside and asks for fresh lab tests.', '9 November 2015: Maggi returns to shops. It was away for about five months.', 'Share of instant noodles: about 75% before, 57% by June 2016.'] };

export const ASSIGNMENT = {
  name: 'Maggi assignment - Arjun.pdf', title: 'How Maggi rebuilt its position in India',
  paras: [
    [{ t: 'In June 2015 the food regulator ordered Maggi noodles off the shelves over lead levels. ' },
     { t: 'The ban lasted almost two years', flag: 'clash', src: 'case', why: 'Your case note says about five months: June to November 2015.' },
     { t: ', and sales fell to zero.' }],
    [{ t: 'Before the crisis Maggi stood for speed: a two-minute snack for hungry children. ' },
     { t: 'After the relaunch the brand repositioned itself on trust and safety, not on price.', flag: 'ask', q: 'a1' }],
    [{ t: 'Nestlé used a differentiated targeting strategy', flag: 'ask', q: 'a2' },
     { t: ', with separate offers for children, young adults and families who watch what they eat.' }],
    [{ t: 'Independent lab results lowered the perceived risk of buying again.', flag: 'ask', q: 'a3' },
     { t: ' ' },
     { t: 'The new position was strong because customers believed it, not because the company said it.', flag: 'ask', q: 'a4' },
     { t: ' Within a year Maggi was back above half of the market.' }]
  ]
};

// pts: k = words that count as making the point (used when live AI is off), ex = the point in exam English
export const QUESTIONS = [
  { id: 'a1', c: 'reposition', from: 'file', marks: 5, line: 'the brand repositioned itself on trust and safety, not on price',
    ask: 'You wrote this. Why trust and safety, and not a lower price?',
    pts: [
      { k: 'trust|bharosa|vishwas|believe|faith|confidence', got: 'The real problem was broken trust', miss: 'What was actually broken?', ex: 'The recall damaged consumer trust, not the affordability of the product.' },
      { k: 'price.*(not|nahi|nahin|never)|(not|nahi|nahin).*(price|sasta|mehng|cheap)|sasta|cheap|discount|afford', got: 'Price was never the problem', miss: 'Would a discount have fixed it?', ex: 'A lower price would not have solved the problem, because price was not the reason customers stopped buying.' },
      { k: 'safe|lead|lab|test|health|sehat|bach|quality', got: 'Buyers were worried about safety', miss: 'What were buyers afraid of?', ex: 'Customers feared for their health after reports of lead, so the brand had to prove safety first.' }],
    h1: 'Think about why people stopped buying. Was it their wallet?', h2: 'Slide 16: fix the real cause first. What was the cause here?',
    say: ['Price problem nahi thi, log khareed sakte the. Trust toota tha.', 'Trust toota tha kyunki lead ki news se log dar gaye, bachon ki safety ka sawaal tha. Sasta karne se woh theek nahi hota.'] },
  { id: 'a2', c: 'target', from: 'file', marks: 5, line: 'Nestlé used a differentiated targeting strategy',
    ask: 'What makes this differentiated, and what is the downside of it?',
    pts: [
      { k: 'separate|different|alag|each segment|har segment|multiple|more than one', got: 'A separate offer for each segment', miss: 'How many offers, and for whom?', ex: 'In differentiated targeting, the company makes a separate offer for each segment it chooses to serve.' },
      { k: 'cost|kharch|expens|mehng|paisa|budget', got: 'It costs more', miss: 'What does it do to costs?', ex: 'Its main drawback is higher cost, since every segment needs its own product and promotion.' }],
    h1: 'Compare it with one offer for everybody. What changes?', h2: 'Slide 9 names what this strategy does to costs.',
    say: ['Har segment ke liye alag product, jaise bachon ke liye alag aur families ke liye alag.', 'Alag product aur alag ads banane padte hain, toh cost badh jaati hai.'] },
  { id: 'a3', c: 'risk', from: 'file', marks: 5, line: 'Independent lab results lowered the perceived risk of buying again',
    ask: 'What is perceived risk, and why did outside labs work better than an ad?',
    pts: [
      { k: 'fear|afraid|dar|worr|could go wrong|galat|lagta|feel|think|soch', got: 'It is what the buyer fears', miss: 'Is it the real risk, or what the buyer feels?', ex: 'Perceived risk is what a buyer fears may go wrong, even when the actual risk is low.' },
      { k: 'outside|independent|third|neutral|bahar|company khud|khud|own claim|court|bias', got: 'Outsiders have nothing to sell', miss: 'Why believe a lab over the company?', ex: 'Results from independent laboratories were more credible than the company\'s own claims.' }],
    h1: 'Who would you believe about a product: the seller, or someone with nothing to gain?', h2: 'Slide 11: proof from outsiders, compared with the company\'s own claims.',
    say: ['Perceived risk matlab buyer ko kya dar lagta hai, chahe asli risk kam ho. Lab independent hai, company toh khud ki tareef karegi hi.'] },
  { id: 'a4', c: 'position', from: 'file', marks: 5, line: 'customers believed it, not because the company said it',
    ask: 'So who decides a brand\'s position? Give one example that isn\'t Maggi.',
    pts: [
      { k: 'customer|consumer|buyer|mind|dimaag|dimag|log ', got: 'The customer\'s mind decides', miss: 'Where does a position live?', ex: 'A brand\'s position is decided in the mind of the customer, not in the company\'s advertising.' },
      { k: 'volvo|amul|dettol|apple|nano|tata|surf|colgate|fevicol|parle|rolex|dove|thums|jio|zara|nike|royal enfield|example|jaise', got: 'A real example', miss: 'Name one brand and what people think of it', ex: 'For example, buyers link Dettol with protection from germs, which is why it holds that position.' }],
    h1: 'If the company says "premium" and buyers think "cheap", which one is the position?', h2: 'Slide 14, line 2. Then think of a soap or a car you associate with one word.',
    say: ['Customer ke mind mein jo image hai wahi position hai, company ke ad mein nahi. Jaise Dettol matlab germs se protection.'] },
  { id: 't1', c: 'needs', from: 'throwback', marks: 4,
    ask: 'Throwback from 14 January. What turns a want into a demand?',
    pts: [{ k: 'pay|paisa|paise|afford|money|buy|khareed|purchas|willing', got: 'Ability and willingness to pay', miss: 'What must the buyer be able to do?', ex: 'A want becomes a demand when the customer is able and willing to pay for it.' }],
    say: ['Jab us want ke liye paise dene ki ability aur willingness ho, tab demand banti hai.'] },

  { id: 'c-mix', c: 'mix', from: 'class', marks: 6, ask: 'Name the 4 Ps, and say why they must fit together.',
    pts: [{ k: '(product.*price)|(price.*product)|promotion', got: 'All four named', miss: 'Product, price, and two more', ex: 'The marketing mix has four parts: product, price, place and promotion.' },
      { k: 'same|match|fit|consisten|mixed|confus|ek hi|story|milna|signal', got: 'They must tell one story', miss: 'What happens if they clash?', ex: 'They must support one another, since a premium product in a discount store sends a mixed signal.' }],
    h1: 'Picture a luxury perfume sold on a footpath. What feels wrong?', h2: 'Slide 9: the four must tell the same story.',
    say: ['Product, price, place, promotion. Sab ek hi story bolein, warna customer confuse ho jaata hai.'] },
  { id: 'c-value', c: 'value', from: 'class', marks: 4, ask: 'What is customer value? Include the costs people forget.',
    pts: [{ k: 'benefit|fayda|milta|minus|cost', got: 'Benefits minus cost', miss: 'Compare what you get with what you give', ex: 'Customer value is the benefit a customer receives minus the total cost paid.' },
      { k: 'time|effort|mehnat|waqt|samay', got: 'Time and effort count too', miss: 'Money is not the only cost', ex: 'Total cost includes time and effort as well as money.' }],
    h1: 'Standing in a queue for free food: is it really free?', h2: 'Slide 12 lists three kinds of cost.',
    say: ['Jo benefit milta hai minus jo cost lagti hai, aur cost mein time aur effort bhi aata hai.'] },
  { id: 'c-buying', c: 'buying', from: 'class', marks: 6, ask: 'Walk me through how someone buys a phone, step by step.',
    pts: [{ k: 'need|problem|zaroorat|recogni|toot|purana', got: 'Starts with a problem', miss: 'What starts it all?', ex: 'The process begins with problem recognition, when the buyer notices a need.' },
      { k: 'search|youtube|review|compare|evaluat|dekh|option', got: 'Search and comparison', miss: 'What happens before paying?', ex: 'The buyer then searches for information and evaluates the alternatives.' },
      { k: 'after|baad|regret|dissonance|post|doubt|review de', got: 'After the purchase', miss: 'Does it end at payment?', ex: 'After the purchase, the buyer may feel doubt, which is known as cognitive dissonance.' }],
    h1: 'Think of your own last phone. What did you do before you paid, and after?', h2: 'Slide 6 has five steps. The last one comes after paying.',
    say: ['Pehle phone kharab hua toh need bani, phir YouTube pe reviews dekhe aur compare kiya, kharidne ke baad thoda doubt bhi hota hai.'] },
  { id: 'c-segment', c: 'segment', from: 'class', marks: 6, ask: 'What makes a segment worth going after?',
    pts: [{ k: 'measur|size|big|bada|large|enough|kitne', got: 'Measurable and large enough', miss: 'How big is it, and can you tell?', ex: 'A useful segment is measurable and large enough to be profitable.' },
      { k: 'reach|pahunch|access|channel', got: 'You can reach it', miss: 'Can your ads and shops get to them?', ex: 'The company must be able to reach the segment through its channels.' },
      { k: 'different|alag|distinct|respond', got: 'It behaves differently', miss: 'Why not treat them like everyone else?', ex: 'It must respond differently from other groups, or a separate offer is not needed.' }],
    h1: 'You find 12 people who love blue noodles. Good segment?', h2: 'Slide 5, last line: four tests.',
    say: ['Itna bada hona chahiye ki profit ho, measure kar sakein, untak pahunch sakein, aur unki need alag ho.'] },
  { id: 'c-target', c: 'target', from: 'class', marks: 5, ask: 'When would a small startup choose concentrated targeting?',
    pts: [{ k: 'one|single|ek |niche|focus', got: 'One segment only', miss: 'How many segments does it serve?', ex: 'Concentrated targeting means serving a single segment.' },
      { k: 'budget|money|paisa|resource|kam|limited|small', got: 'Resources are limited', miss: 'What does a startup not have much of?', ex: 'It suits a small firm with limited resources that cannot serve the whole market.' }],
    h1: 'What does a startup have less of than Nestlé?', h2: 'Slide 9: one segment only.',
    say: ['Jab budget kam ho, toh ek hi segment pe focus karo.'] },
  { id: 'c-position', c: 'position', from: 'class', marks: 8, ask: 'Explain positioning using any brand in your room right now.',
    pts: [{ k: 'mind|dimaag|dimag|think|sochte|image|customer', got: 'It lives in the customer\'s mind', miss: 'Where does it live?', ex: 'Positioning is the place a brand holds in the customer\'s mind.' },
      { k: 'compar|rival|compet|than|se better|versus|against|doosr|dusr', got: 'Compared with rivals', miss: 'Compared with whom?', ex: 'It is always relative to competing brands.' }],
    h1: 'One word people think of for that brand. Whose opinion is that?', h2: 'Slide 14, line 1.',
    say: ['Customer ke dimaag mein brand ki jagah, doosre brands ke compare mein. Jaise mera Boat headphone, sasta aur stylish.'] },
  { id: 'c-reposition', c: 'reposition', from: 'class', marks: 6, ask: 'When should a brand reposition, and what must it fix first?',
    pts: [{ k: 'damag|old|outdated|crowd|purana|kharab|crisis|toot', got: 'When the old position fails', miss: 'What has gone wrong with the old position?', ex: 'A brand should reposition when its existing position is damaged, outdated or crowded.' },
      { k: 'cause|root|asli|reason|wajah|trust', got: 'Fix the real cause', miss: 'Symptom or cause?', ex: 'It must first correct the real cause of the problem.' }],
    h1: 'Remember Maggi. Would new packaging have been enough?', h2: 'Slide 16, line 3.',
    say: ['Jab purani image kharab ho jaaye. Pehle asli wajah fix karo, phir nayi image.'] },
  { id: 'c-risk', c: 'risk', from: 'class', marks: 5, ask: 'Name two kinds of perceived risk when buying medicine online.',
    pts: [{ k: 'health|fake|nakli|side effect|safe', got: 'Health risk', miss: 'What could it do to your body?', ex: 'Buyers face health risk, as the medicine may be fake or unsafe.' },
      { k: 'money|paisa|paise|financial|perform|work|kaam|fraud', got: 'Money or performance risk', miss: 'What else could you lose?', ex: 'They also face financial or performance risk if it does not work or never arrives.' }],
    h1: 'What would your mother say if you ordered it from an unknown site?', h2: 'Slide 11 lists four types.',
    say: ['Health risk ki medicine nakli ho sakti hai, aur paise doobne ka risk.'] },
  { id: 'c-plc', c: 'plc', from: 'class', marks: 6, ask: 'Which life-cycle stage are instant noodles in, and how do you know?',
    pts: [{ k: 'matur', got: 'Maturity', miss: 'Name the stage', ex: 'Instant noodles are in the maturity stage of the product life cycle.' },
      { k: 'everyone|sab|slow|compet|variant|flavour|flavor|naye|many|saturat', got: 'Slow growth, many variants', miss: 'What do you see in the shop?', ex: 'Most buyers already use the product, so firms compete through new variants.' }],
    h1: 'Is anybody trying noodles for the first time?', h2: 'Slide 5, line 3: what firms do in this stage.',
    say: ['Maturity, kyunki sab already khaate hain aur companies bas naye flavour nikaal rahi hain.'] },
  { id: 'c-price', c: 'price', from: 'class', marks: 5, ask: 'Jio launched almost free. Skimming or penetration? Why did it suit?',
    pts: [{ k: 'penetrat', got: 'Penetration', miss: 'Which of the two starts low?', ex: 'This was penetration pricing, which starts low to win market share quickly.' },
      { k: 'price.?sensitiv|share|sasta|users|volume|fast|jaldi|zyada log', got: 'Wins users in a price-sensitive market', miss: 'What did it win?', ex: 'It suits a price-sensitive market, where low prices bring in a large number of users.' }],
    h1: 'High first or low first?', h2: 'Slide 10, line 2.',
    say: ['Penetration, kyunki India price sensitive hai aur jaldi zyada users mil gaye.'] },
  { id: 'c-equity', c: 'equity', from: 'class', marks: 6, ask: 'Why could Maggi recover when a new brand might not?',
    pts: [{ k: 'equity|loyal|brand|pyaar|purana|nostalg|bachpan|awareness', got: 'Strong brand equity', miss: 'What did years of selling build?', ex: 'Maggi had strong brand equity, built from awareness and loyalty over many years.' },
      { k: 'cushion|time|forgiv|maaf|wapas|return|come back|miss', got: 'It gave a cushion', miss: 'How does it help in a crisis?', ex: 'This equity acted as a cushion, so customers were willing to return.' }],
    h1: 'What did people feel when Maggi disappeared?', h2: 'Slide 14, line 3.',
    say: ['Brand equity strong thi, bachpan se khaa rahe hain, toh log wapas aane ko ready the.'] },
  { id: 'c-needs', c: 'needs', from: 'class', marks: 4, ask: 'Hunger, pizza, ₹300 in your pocket. Which is need, want and demand?',
    pts: [{ k: 'hung|bhook|bhuk', got: 'Hunger is the need', miss: 'Which one is basic?', ex: 'Hunger is a need, because it is a basic state of lacking something.' },
      { k: 'pay|paisa|paise|300|money|afford|khareed', got: 'Money makes it demand', miss: 'What does the ₹300 change?', ex: 'The want for pizza becomes a demand once the buyer can pay for it.' }],
    h1: 'Which of these would exist on a desert island?', h2: 'Slide 4, line 3.',
    say: ['Bhook need hai, pizza want hai, aur 300 rupaye hain toh demand ban gayi.'] },

  { id: 'g1', from: 'group', marks: 5, owner: 'Kabir', part: 'Pricing', line: 'Launch at ₹20 for 40 g, below branded chips',
    ask: 'This is Kabir\'s slide. The professor asks you: why ₹20 and not ₹35?',
    pts: [{ k: 'low|kam|sasta|cheap|penetrat|chips|compet|rival|student', got: 'Low entry price against chips', miss: 'Who are you up against?', ex: 'A low launch price helps a new snack win trial against established chips.' },
      { k: 'trial|try|share|habit|repeat|volume|log ', got: 'To get people to try it', miss: 'What do you want in month one?', ex: 'The aim in the first months is trial and repeat purchase, not high margin.' }],
    h1: 'What would a student pick at the canteen counter?', h2: 'Ask Kabir, or check slide 7 of your PPT.',
    say: ['Chips se compete karna hai toh price kam rakha, taaki log ek baar try karein.'] },
  { id: 'g2', from: 'group', marks: 5, owner: 'Meher', part: 'Launch plan', line: 'Start with 40 college canteens, then kirana stores',
    ask: 'This is Meher\'s slide. Why canteens first and not supermarkets?',
    pts: [{ k: 'student|young|target|segment|college', got: 'That is where your buyers are', miss: 'Who is your buyer?', ex: 'College canteens reach the target segment directly.' },
      { k: 'cost|cheap|kam|small|shelf|fee|easy|feedback|test', got: 'Cheaper to test', miss: 'What do supermarkets charge for?', ex: 'Canteens are cheaper to enter, so the plan can be tested before a wider launch.' }],
    h1: 'Where does your first customer stand at 1 pm?', h2: 'Slide 10 of your PPT has the cost of each channel.',
    say: ['Hamare target students hain, woh canteen mein milte hain, aur supermarket ki shelf fee bhi nahi lagti.'] },

  { id: 'i1', c: 'position', from: 'interview', marks: 5, ask: 'Pick one of our snack brands. How is it positioned, and against whom?',
    pts: [{ k: 'mind|image|think|customer|consumer|sochte|dimaag|dimag|young|family|kids', got: 'What customers think of it', miss: 'What the customer thinks', ex: 'Its position is the image it holds in the customer\'s mind.' },
      { k: 'compar|rival|compet|than|versus|against|lays|kurkure|bingo|haldiram|doosr|dusr', got: 'Named a rival', miss: 'A named rival', ex: 'It competes against other packaged snacks for the same occasion.' }],
    say: ['Kurkure ko log masaledar family snack sochte hain, Lays ke against jo zyada young aur cool hai.'] },
  { id: 'i2', c: 'segment', from: 'interview', marks: 5, ask: 'We want a snack for hostel students. Is that a good segment?',
    pts: [{ k: 'size|big|bada|large|lakh|crore|measur|kitne|enough', got: 'Is it big enough?', miss: 'Size of the segment', ex: 'I would first check that the segment is measurable and large enough.' },
      { k: 'reach|canteen|pahunch|hostel|channel|different|alag|night|raat', got: 'Reachable, with its own need', miss: 'Reach, and how its need differs', ex: 'It is reachable through hostel canteens and has a distinct late-night need.' }],
    say: ['Haan, lakhs of students hain, canteen se reach kar sakte hain, aur raat ko bhook lagti hai toh need alag hai.'] },
  { id: 'i3', c: 'risk', from: 'interview', marks: 5, ask: 'A rumour says our product is unsafe. What do you do first?',
    pts: [{ k: 'test|lab|independent|third|proof|report', got: 'Outside proof first', miss: 'Proof from an independent lab', ex: 'I would publish independent test results before advertising.' },
      { k: 'trust|fear|dar|risk|safe|bharosa|worry', got: 'It is about trust', miss: 'Name the fear behind it', ex: 'The aim is to lower the perceived risk and rebuild trust.' }],
    say: ['Pehle independent lab ka test karwa ke report public karunga, ad baad mein.'] }
];

export const GROUP = {
  title: 'PPT: a millet snack for Kolkata', when: 'Presentation on 11 March', parts: ['Market', 'Segments', 'Pricing', 'Launch plan'],
  people: [{ n: 'Arjun (you)', own: 0, can: [2, 1, 0, 0] }, { n: 'Sana', own: 1, can: [1, 2, 1, 0] }, { n: 'Kabir', own: 2, can: [0, 1, 2, 1] }, { n: 'Meher', own: 3, can: [1, 0, 1, 2] }]
};

export const SCENES = [
  { id: 'setup', n: 1, title: 'The CR (class rep) sets up', when: 'Mon 4 Jan', clock: '5:10', day: dayOf(1, 4) + .72, role: 'cr',
    what: 'Riddhi, the CR (class rep), adds the timetable, course outlines, marks scheme and exam notice. Every class and date is read in one go.',
    why: 'The CR (class rep) does this work anyway, on WhatsApp, again and again. Here it is done once.', tryIt: 'Tap the card, then Read all four.' },
  { id: 'drop', n: 2, title: 'Files sort themselves', when: 'Tue 9 Feb', clock: '4:18', day: dayOf(2, 9) + .68, role: 'cr',
    what: 'Six things arrive in the class group with useless file names. One share, and each lands in the right subject and unit.',
    why: 'It reads what is inside the file. Copies are skipped, and a changed due date updates the calendar once the CR (class rep) confirms.', tryIt: 'Tap the card, select the files, then share.' },
  { id: 'today', n: 3, title: 'Arjun missed class today', when: 'Tue 16 Feb', clock: '6:35', day: dayOf(2, 16) + .77,
    what: 'The CR (class rep) lists today\'s topics and each one is explained on the spot. Four board photos become one clean note. Any slide line can be tapped.',
    why: 'He came for what he missed. He leaves having explained it once himself.', tryIt: 'Join the class, open the topics, merge the board, then say it back.' },
  { id: 'viva', n: 4, title: 'Night before the viva', when: 'Thu 25 Feb', clock: '10:40', day: dayOf(2, 25) + .94,
    what: 'Viva Simulator checks your assignment against class slides, then asks about the lines you are likely to be questioned on.',
    why: 'You must explain it aloud. Hints come before answers, and the last question is from six weeks ago.', tryIt: 'Open Studio, then Viva Simulator.' },
  { id: 'group', n: 5, title: 'Group presentation', when: 'Tue 9 Mar', clock: '6:20', day: dayOf(3, 9) + .76,
    what: 'It checks the PPT against the professor\'s brief and against itself, balances the speaking time, and each member teaches the others their part.',
    why: 'The mark is shared, so teaching a teammate helps you too.', tryIt: 'Tap the card and go through the four steps.' },
  { id: 'exam', n: 6, title: 'Night before the exam', when: 'Sun 4 Apr', clock: '8:30', day: dayOf(4, 4) + .85,
    what: 'Paper Decoder shows what past papers reward. Night-Before Plan takes your hours, tests you first, and spends time only on what you don\'t know.',
    why: 'Everyone studies the night before. We don\'t ask for new hours. We turn rereading into testing.', tryIt: 'Open Studio, then Paper Decoder and Night-Before Plan.' },
  { id: 'month', n: 7, title: 'A month after the exam', when: 'Wed 5 May', clock: '5:05', day: dayOf(5, 5) + .71,
    what: 'Three questions with no hints, a month after the exam.',
    why: 'This is where we measure real learning: what you can still explain, without AI.', tryIt: 'Tap the check-in card.' },
  { id: 'next', n: 8, title: 'The next batch starts ahead', when: 'Mon 5 Jul', clock: '11:20', day: dayOf(7, 5) + .47,
    what: 'The class notebook passes to the juniors with its papers, board notes and topic list. Private answers never move.',
    why: 'Every batch adds a year of material that no rival app can copy.', tryIt: 'Tap the card, then hand over.' }
];
