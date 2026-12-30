import { COURSE, SOURCES, CONCEPTS, CASE, ASSIGNMENT, QUESTIONS, GROUP, SCENES, dayOf } from './data.js';
import { freshMemory, taught, strength, minsLeft, clock, practise, hm, gradeOffline, plan, qById } from './engine.js';
import { ICONS, I } from './icons.js';
import { install } from './views.js';
import { SPACE, PAPERS, SQ, TODAY } from './class.js';
import { EXPLAIN } from './explain.js';

const $ = s => document.querySelector(s);
$('#sprite').innerHTML = `<svg>${ICONS}</svg>`;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n+/g, '<br>');
const NEW = '<span class="new">New</span>';
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'], dm = ([m, d]) => `${d} ${MON[m - 1]}`;
const cName = id => CONCEPTS.find(c => c.id === id);
const cite = c => { const x = typeof c === 'string' ? (c === 'case' ? CASE : cName(c)) : c; return x ? `<button class="cite" data-a="slide" data-v="${x.id}" aria-label="Open slide ${x.slide}">${x.src === 'case' ? 'Case note' : `Slide ${x.slide}`}</button>` : ''; };

const blank = () => ({ scene: 'setup', joined: false, mem: freshMemory(), bank: [], done: {}, flags: {}, group: GROUP.people.map(p => [...p.can]), hours: 4, held: null, view: 'home', tab: 'class', chat: [], mine: [], fix: '', lang: 'Hinglish', filter: 'All', setup: false, su: 0, dr: 0, bd: 0, bx: null, bq: false, topic: null, deep: null, hin: false, stuck: {}, extra: [], seen: {}, caught: false, sqd: {}, cut: false, sq: 'check', taught: false, run: null, sent: false });
const L = {};
let S = blank(), hs = null, live = false, sound = false, rec = null;
const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };
const scene = () => SCENES.find(s => s.id === S.scene), day = () => scene().day;

/* ---------- live AI, with an on-device fallback ---------- */
const api = async body => { const r = await fetch('/api/gemini', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }); if (!r.ok) throw new Error(r.status); return r.json(); };
fetch('/api/gemini').then(r => r.ok ? r.json() : {}).then(j => { live = Boolean(j.live); guide(); }).catch(() => {});

async function grade(q, said) {
  if (live) try {
    const r = await api(q.custom ? { mode: 'grade', custom: q, said } : { mode: 'grade', id: q.id, said });
    return { hits: q.pts.map((_, i) => Boolean(r.hits?.[i])), reply: r.reply, exam: r.exam };
  } catch { if (q.custom) throw new Error('offline'); }
  return gradeOffline(q, said);
}

/* ---------- story ---------- */
function saveAnswer(q, hits, said, exam) {
  const ex = exam || q.pts.filter((_, i) => hits[i]).map(p => p.ex).join(' ');
  if (!ex) return false;
  S.bank = S.bank.filter(b => b.id !== q.id);
  S.bank.unshift({ id: q.id, ask: q.ask.replace(/^Throwback[^.]*\. /, ''), c: q.c, marks: q.marks, said, ex, left: q.pts.filter((_, i) => !hits[i]).map(p => p.miss), when: scene().when });
  return true;
}
function seedViva() {
  if (S.flags.viva) return; S.flags.viva = true; const d = SCENES[3].day;
  ['a1', 'a2', 'a3', 'a4', 't1'].forEach((id, i) => { const q = qById(id); practise(S.mem, q.c, d, i !== 0); saveAnswer(q, q.pts.map(() => true), q.say.join(' ')); S.bank[0].when = SCENES[3].when; });
}
function seedExam() {
  if (S.flags.exam) return; S.flags.exam = true; const d = SCENES[5].day;
  plan(S.mem, d, 240, S.done).go.forEach((b, i) => { const first = i % 3 !== 1; practise(S.mem, b.c.id, d, first); if (!first) practise(S.mem, b.c.id, d + .5, true); S.done[b.c.id] = 1; });
}
function jump(id) {
  const n = SCENES.findIndex(s => s.id === id), cur = SCENES.findIndex(s => s.id === S.scene);
  if (n < cur) { const keep = { lang: S.lang }; S = { ...blank(), ...keep }; }
  S.scene = id; hs = null; stopMic(); closeSheet(); $('#toast').classList.remove('on');
  if (n >= 1) S.setup = true; if (n >= 3 || n === 7) S.joined = true; if (n >= 3) { S.caught = true; S.bd = 2; S.bq = true; }
  if (n >= 4) seedViva(); if (n >= 6) seedExam();
  S.view = 'home'; S.tab = n >= 3 ? 'studio' : 'class'; draw();
}

/* ---------- pieces ---------- */
const top = (t, x = '') => `<header class="top line"><button class="icn" data-a="back" aria-label="Back">${I('back')}</button><h1>${esc(t)}</h1>${x || `<button class="icn" data-a="demo" data-v="Sharing works as it does today" aria-label="Share">${I('share')}</button><button class="icn" data-a="account" aria-label="More">${I('more')}</button>`}</header>`;
const feat = (a, t, ic, name, sub, v = '') => `<button class="feat ${t}" data-a="${a}" data-v="${v}">${I(ic, 27)}<div><b>${name}</b><small>${sub}</small></div>${NEW}</button>`;
const nav = () => `<nav class="nav">${[['class', 'today', 'Class'], ['sources', 'src', 'Sources'], ['chat', 'chat', 'Chat'], ['studio', 'wand', 'Studio']].map(([k, i, l]) => `<button data-a="tab" data-v="${k}" class="${S.tab === k ? 'on' : ''}" ${S.tab === k ? 'aria-current="page"' : ''}>${I(S.tab === k && k !== 'class' ? i + 'On' : i, 25)}${l}</button>`).join('')}</nav>`;
const fabs = l => `<div class="fabs"><button class="fab" data-a="demo" data-v="Camera notes work as they do today" aria-label="Camera">${I('camera')}</button><button class="fab" data-a="demo" data-v="The recorder works as it does today" aria-label="Record">${I('mic')}</button><button class="fab w" data-a="create">${I('add', 21)}${l}</button></div>`;

/* ---------- screens ---------- */
const V = {
  home() {
    const c = (t, a, v, ic, h, p) => `<button class="feat ${t}" data-a="${a}" data-v="${v}">${I(ic, 27)}<div><b>${h}</b><small>${p}</small></div>${NEW}</button>`, d = clock(S.mem, day());
    const card = {
      setup: S.setup ? '' : c('t1', 'setup', '', 'cal', 'Start your class notebook', 'You\'re the CR (class rep) of B.Com, Section B'),
      drop: c('t1', 'drop', '', 'share', '6 new things in the class group', 'Send them to the class notebook together'),
      today: S.joined ? c('t1', 'open', 'class', 'today', 'You missed Marketing today', '3 topics. Catch up in about 6 minutes') : c('t1', 'invite', '', 'group', 'Riddhi invited you to B.Com, Section B', 'All six subjects, in one class notebook'),
      viva: c('t1', 'open', 'studio', 'voice', 'Viva tomorrow, 10:00', 'Your Maggi assignment hasn\'t been checked yet'),
      group: c('t2', 'squad', '', 'group', 'Group presentation on Thursday', '4 things in your PPT need fixing'),
      exam: c('t1', 'open', 'studio', 'night', 'Marketing end-term tomorrow, 10:00', `You'd need about ${hm(d)} to be ready`),
      month: c('t5', 'interview', '', 'history', 'After-Exam Check-in', 'A month since Marketing. 3 questions, no hints'),
      next: c('t5', 'handover', '', 'handover', 'Your semester is over', 'Pass the class notebook to your juniors')
    }[S.scene], cls = S.scene === 'setup' ? S.setup : L.isCR() || S.joined;
    return `<div class="brand"><div><h1>Gemini Notebook</h1><small>Concept prototype · Team BlueRock</small></div><button class="av ${L.isCR() ? '' : 'v2'}" data-a="account" aria-label="Account and story">${L.isCR() ? 'R' : 'A'}</button></div>
    <div class="chips">${['All', 'My notebooks', 'Shared', 'Downloaded'].map(c => `<button class="${S.filter === c ? 'on' : ''}" data-a="filter" data-v="${c}">${c}</button>`).join('')}</div>
    <div class="scroll">${card}
    ${cls && S.filter !== 'Downloaded' && S.filter !== 'My notebooks' ? `<button class="nb" data-a="space"><span class="em">🎓</span><div><b>${SPACE.name}</b><small>Class notebook • 6 subjects • ${SPACE.members} students</small></div><span class="rd">${I('people', 22)}</span></button>` : ''}
    ${S.filter === 'All' || S.filter === 'My notebooks' ? S.mine.map(m => `<button class="nb" style="background:var(--t2)" data-a="demo" data-v="Class link copied. Share it on your class group."><span class="em">🎓</span><div><b>${esc(m)}</b><small>Class notebook • You are the CR (class rep)</small></div></button>`).join('') + `<button class="nb" style="background:var(--t3)" data-a="demo" data-v="A personal notebook, as it works today"><span class="em">📒</span><div><b>Spoken English</b><small>3 sources • 2 days ago</small></div></button>` : ''}
    ${S.filter === 'Downloaded' ? `<p class="mut" style="text-align:center;padding:60px 30px">Notebooks with downloaded studio content will be available here</p>` : ''}</div>${LAPTOP}${fabs('Create New')}`;
  },
  nb() {
    const n = SOURCES.filter(x => dayOf(...x.on) < day());
    const body = {
      class: () => L.classTab(),
      sources: () => `<div class="scroll"><p class="lab">From your class ${NEW}</p><p class="sm mut" style="margin:-4px 4px 6px">Added once by your CRs (class reps). Tap a file, then tap any line to have it explained.</p>
        ${n.map(s => `<div style="display:flex;align-items:center;gap:8px"><button class="src" data-a="slide" data-v="${s.id === 'case' ? 'case' : CONCEPTS.find(c => c.src === s.id).id}">${I('pdf', 25)}<div><b>${s.name}</b><small>${s.by} · ${dm(s.on)}</small></div></button></div>`).join('')}
        ${n.some(x => x.id === 'u3') ? L.shelf() : ''}${L.isCR() ? '' : `<p class="lab">Only you can see</p>`}
        ${['setup', 'drop', 'today'].includes(S.scene) ? '' : `<button class="src" data-a="check">${I('pdf', 25)}<div><b>${ASSIGNMENT.name}</b><small>Added by you</small></div></button>`}
        ${L.isCR() ? '' : `<button class="src" data-a="bank" style="color:inherit"><span style="color:var(--acc)">${I('note', 25)}</span><div><b>My answers</b><small>${S.bank.length} saved in exam English</small></div></button>`}</div>${fabs('Add a source')}`,
      chat: () => `<div class="scroll" id="chat"><div style="font-size:52px;line-height:1.2;padding-top:20px">${COURSE.emoji}</div><h2 style="font-size:29px;font-weight:400;letter-spacing:-.5px;line-height:1.25;margin:10px 0 8px">${COURSE.title}</h2><p style="margin-bottom:14px">${n.length} sources</p><p style="font-size:16.5px;line-height:1.65">${md(COURSE.about)}</p>
        <div class="chips" style="padding:16px 0 4px;gap:8px">${['Who decides a brand\'s position?', 'Why did lab tests matter for Maggi?', 'What is the 4 Ps idea?'].map(q => `<button style="background:var(--bg2);border-radius:14px;font-size:14px;padding:11px 14px" data-a="askchip" data-v="${esc(q)}">${q}</button>`).join('')}</div>
        ${S.chat.map(m => m.me ? `<div class="said" style="margin-top:16px">${esc(m.t)}</div>` : m.wait ? `<p class="mut" style="padding:8px 0">Reviewing the content <span class="dots"><i></i><i></i><i></i></span></p>` : `<div style="font-size:16px;line-height:1.65;padding:4px 0 8px">${m.hold ? `<b>Quick think first.</b> ${esc(m.hold)}` : `${md(m.t)} ${m.cites.map(cite).join('')}`}</div>${m.hold ? `<div style="display:flex;gap:8px"><button class="pill f" data-a="hotq" data-v="${m.q}">${I('voice', 19)}I'll try</button><button class="pill" data-a="reveal">Show me</button></div>` : m.q ? `<button class="pill f" data-a="hotq" data-v="${m.q}">${I('voice', 19)}Ask me about this ${NEW}</button>` : ''}`).join('')}
        <p class="mut" style="text-align:center;font-size:12px;padding-top:18px">Answers can be inaccurate, so double-check</p></div>
        <form class="composer" data-f="chat"><input name="q" placeholder="Ask ${n.length} sources…" aria-label="Ask your sources" autocomplete="off" maxlength="600"><div class="r"><button class="rnd go" aria-label="Send">${I('send', 21)}</button></div></form>`,
      studio: () => { const left = clock(S.mem, day()); const ex = S.scene === 'exam';
        const f = [
          ['hot', 't1', 'voice', 'Viva Simulator', S.flags.viva && S.scene === 'viva' ? 'Done. Go again any time' : 'Get asked about your own assignment'],
          ['squad', 't2', 'group', 'Squad Teach-Back', 'Get your group presentation ready'],
          ['papers', 't4', 'paper', 'Paper Decoder', '4 past papers matched to your slides'],
          ['night', 't5', 'night', 'Night-Before Plan', 'Tell it your hours. It tests, then fixes'],
          ['clock', 't6', 'meter', 'Memory Meter', `If the exam were tomorrow: ${hm(left)}`]];
        if (ex) f.unshift(...f.splice(2, 2));
        return `<div class="scroll"><p class="lab">Get ready</p>${f.map(x => feat(...x)).join('')}<p class="lab">Generate new</p><div class="grid">${[['t1', 'audio', 'Audio Overview'], ['t2', 'video', 'Video Overview'], ['t3', 'deck', 'Slide Deck'], ['t4', 'cards', 'Flashcards'], ['t5', 'quiz', 'Quiz'], ['t6', 'info', 'Infographic'], ['t3', 'report', 'Reports']].map(([t, i, l]) => `<button class="tile ${t}" data-a="demo" data-v="${l} already exists in the app, so it isn't rebuilt here">${I(i)}${l}</button>`).join('')}</div></div>`; }
    }[S.tab]();
    return top(COURSE.title) + body + nav();
  },
  check() {
    const f = ASSIGNMENT.paras.flat(), a = f.filter(x => x.flag === 'ask').length, fixed = Boolean(S.fix);
    return top('File check', ' ') + `<div class="scroll" style="padding-top:14px">${fixed ? '<div class="box ok"><h3>Nothing clashes with your class material</h3><p class="sm">You corrected 1 line.</p></div>' : '<div class="box bad"><h3>1 line clashes with your class material</h3><p class="sm">Tap the red line to see both side by side.</p></div>'}<div class="box warn"><h3>${a} lines you're likely to be asked about</h3><p class="sm">Marked in yellow.</p></div>
      <h2 class="h3" style="margin:18px 0 10px">${ASSIGNMENT.title}</h2><div class="doc">${ASSIGNMENT.paras.map(p => `<p>${p.map(x => x.flag === 'clash' && fixed ? `<mark style="background:var(--okbg)">${esc(S.fix)}</mark>` : x.flag ? `<mark class="${x.flag}" ${x.flag === 'clash' ? 'data-a="clash" role="button" tabindex="0"' : ''}>${esc(x.t)}</mark>` : esc(x.t)).join('')}</p>`).join('')}</div>
      <p class="sm mut" style="display:flex;gap:8px;padding-top:4px">${I('lock', 18)}<span>It never rewrites your work. You fix it, you defend it.</span></p></div><div class="foot"><button class="big" data-a="start">${I('voice', 22)}Start the viva, 5 questions</button></div>`;
  },
  hot() {
    const q = hs.set[hs.i], solo = q.from === 'throwback' || q.from === 'interview', end = hs.phase === 'end', all = hs.hits.every(Boolean);
    const head = { group: 'Squad Teach-Back', teach: 'Squad Teach-Back', interview: 'After-Exam Check-in', class: { block: 'Night-Before Plan', class: 'After-Class Recall', paper: 'Paper Decoder' }[hs.kind] || 'Your turn' }[q.from] || 'Viva Simulator';
    const tag = { file: 'From your assignment', throwback: 'Throwback · no hints', group: `From ${q.owner}'s slide`, teach: 'Your slides, 1 to 3', interview: 'No hints, no slides', class: q.c ? cName(q.c).name : 'Class you missed' }[q.from];
    return `<header class="top"><button class="icn" data-a="quit" aria-label="Close">${I('close')}</button><h1>${head}</h1><button class="icn" data-a="sound" aria-label="${sound ? 'Turn voice off' : 'Read questions aloud'}">${I(sound ? 'vol' : 'mute')}</button></header>
      <div style="padding:0 17px 12px"><div class="bar"><i style="width:${(hs.i + (end ? 1 : 0)) / hs.set.length * 100}%"></i></div></div>
      <div class="scroll" id="hot"><p class="sm mut" style="margin-bottom:8px">${hs.set.length > 1 ? `Question ${hs.i + 1} of ${hs.set.length} · ` : ''}${tag}</p>
      ${q.line ? `<div class="box"><span class="doc" style="font-size:15px;line-height:1.6">“<mark class="ask">${esc(q.line)}</mark>”</span></div>` : ''}<p class="q">${esc(q.ask)}</p>
      ${hs.said.map((t, i) => `<div class="said">${esc(t)}</div>${hs.notes[i] || ''}`).join('')}
      ${hs.phase === 'busy' ? `<p class="mut">Listening to your answer <span class="dots"><i></i><i></i><i></i></span></p>` : ''}
      ${end ? `<div class="box ${hs.own ? 'ok' : all ? 'acc' : 'warn'}"><h3>${hs.own ? (q.from === 'teach' ? 'Clear. Your group can use this' : q.from === 'class' ? 'You\'ve got this one' : 'You can defend this') : all ? `You got there with ${hs.hints} hint${hs.hints > 1 ? 's' : ''}` : solo ? 'Not there yet' : 'Look at this one again'}</h3>${q.pts.map((p, i) => `<div class="li sm">${I(hs.hits[i] ? 'ok' : 'warn', 19)}<span>${esc(hs.hits[i] ? p.got : p.ex)}</span></div>`).join('')}${q.c ? `<p class="sm" style="margin-top:8px">Check it: ${cite(q.c)}</p>` : ''}</div>
        ${hs.exam && !['group', 'teach'].includes(q.from) ? `<div class="box ln"><p class="sm mut" style="display:flex;gap:7px;align-items:center;margin-bottom:4px">${I('note', 19)}Your points, in exam English</p><p>${esc(hs.exam)}</p></div>` : ''}` : ''}</div>
      <div class="foot" style="${end ? '' : 'border:0;padding-bottom:22px'}">${end ? `<button class="big" data-a="next">${hs.i + 1 < hs.set.length ? 'Next question' : 'Finish'}</button>`
        : hs.typing ? `<form data-f="say"><textarea class="ans" name="t" maxlength="1500" placeholder="Answer in any language, the way you'd say it" aria-label="Your answer"></textarea><div class="row2" style="margin-top:10px"><button type="button" class="big o" data-a="typing">${I('mic', 21)}Speak</button><button class="big">Send</button></div></form>`
        : `<button class="mic ${rec ? 'on' : ''}" data-a="mic" ${hs.phase === 'busy' ? 'disabled' : ''} aria-label="${rec ? 'Stop and send' : 'Speak your answer'}">${I(rec ? 'stop' : 'micon', 34)}</button><p class="sm" style="text-align:center;margin:8px 0 10px">${rec ? 'Listening. Tap to stop' : `Tap and answer in ${S.lang}`}</p>
           <div style="display:flex;justify-content:center;gap:10px"><button class="pill" data-a="typing">${I('kb', 19)}Type</button>${q.say ? `<button class="pill" data-a="sample">${I('play', 19)}Arjun's answer</button>` : ''}</div>`}</div>`;
  },
  result() {
    const r = hs.results, own = r.filter(x => x.own).length, after = clock(S.mem, day()), weak = r.filter(x => !x.own && x.q.from !== 'throwback'), saved = r.filter(x => x.saved).length;
    return `<header class="top"><button class="icn" data-a="studio" aria-label="Close">${I('close')}</button><h1>Viva Simulator</h1></header><div class="scroll"><div class="hero"><h2 style="font-size:30px">You can defend ${own} of ${r.length}</h2><p class="mut">without any help</p></div>
      ${r.map(x => `<div class="li" style="padding:7px 4px;border-bottom:1px solid var(--line)"><span style="color:${x.own ? 'var(--ok)' : 'var(--warn)'}">${I(x.own ? 'ok' : 'bulb', 21)}</span><span style="flex:1">${esc(x.q.c ? cName(x.q.c).name : x.q.line || x.q.ask)}</span><small class="mut">${x.own ? 'On your own' : x.all ? 'With a hint' : 'Not yet'}</small></div>`).join('')}
      ${hs.kind === 'file' ? `<button class="feat t6" data-a="clock" style="margin-top:16px">${I('time', 27)}<div><b>${hm(hs.before)} → ${hm(after)}</b><small>Time you'd need if the exam were tomorrow. It creeps back up as you forget.</small></div></button>` : ''}
      ${saved ? `<button class="feat t4" data-a="bank">${I('note', 27)}<div><b>${saved} answers saved</b><small>In your own words, in exam English</small></div></button>` : ''}
      ${weak.length && hs.kind === 'file' ? `<button class="feat t1" data-a="again">${I('bell', 27)}<div><b>Morning re-ask, 9:20</b><small>${weak.length} question${weak.length > 1 ? 's' : ''} again on your way to the viva. Tap to try now</small></div></button>` : ''}</div><div class="foot"><button class="big" data-a="studio">Done</button></div>`;
  },
  clock() {
    const d = day(), t = taught(d), left = clock(S.mem, d), tot = t.reduce((s, c) => s + c.mins, 0), R = 92, C = 2 * Math.PI * R, p = 1 - left / tot;
    return top('Memory Meter', ' ') + `<div class="scroll" style="padding-top:12px"><div class="dial"><svg width="212" height="212" viewBox="0 0 212 212" aria-hidden="true"><circle cx="106" cy="106" r="${R}" fill="none" stroke="var(--line)" stroke-width="13"/><circle cx="106" cy="106" r="${R}" fill="none" stroke="var(--acc)" stroke-width="13" stroke-linecap="round" stroke-dasharray="${Math.max(p * C, 1)} ${C}" transform="rotate(-90 106 106)"/></svg><div><b>${hm(left)}</b><span class="sm mut">if the exam<br>were tomorrow</span></div></div>
      <p class="sm mut" style="text-align:center;margin-bottom:12px">Answers you needed hints for count half.</p>
      ${t.map(c => [c, strength(S.mem, c, d)]).sort((a, b) => a[1] - b[1]).map(([c, s]) => `<div class="cn"><span>${c.name}</span><span class="bar"><i style="width:${s * 100}%"></i></span><em>${Math.max(1, Math.round(minsLeft(S.mem, c, d)))} min</em></div>`).join('')}
      <div class="box sm" style="margin-top:14px"><b>How it's worked out.</b> Each topic starts with the time to learn it from zero. It falls when you can recall the topic and rises as you forget, following published memory research. It's an estimate.</div></div>`;
  },
  bank() {
    return top('My answers', ' ') + `<div class="scroll" style="padding-top:12px">${S.bank.length ? `<p class="mut" style="margin:0 4px 12px">Your own points, cleaned up for the exam. It never adds a point you didn't make.</p>` + S.bank.map(b => `<div class="box ln"><p class="sm mut">${b.c ? cName(b.c).name + ' · ' : ''}${b.marks} marks · ${b.when}</p><h3 style="margin:3px 0 8px">${esc(b.ask)}</h3><p class="sm mut">You said</p><p class="sm" style="margin-bottom:8px">“${esc(b.said)}”</p><p class="sm mut">In exam English</p><p>${esc(b.ex)}</p>${b.left.length ? `<div class="box warn sm" style="margin:10px 0 0"><b>You left out:</b> ${b.left.map(esc).join(' ')}</div>` : ''}<div style="display:flex;gap:8px;margin-top:10px;align-items:center"><button class="pill" data-a="copy" data-v="${b.id}">${I('copy', 18)}Copy</button>${b.c ? cite(b.c) : ''}</div></div>`).join('') : `<div class="hero" style="padding-top:80px"><span class="mut" style="display:inline-block">${I('note', 44)}</span><h2>Nothing here yet</h2><p class="mut">Answer aloud in the Viva Simulator. Your points are saved here in exam English.</p></div>`}</div>`;
  },
  night() {
    const d = day(), P = plan(S.mem, d, S.hours * 60 - Object.values(S.done).reduce((a, b) => a + (b > 1 ? b : 0), 0), S.done), need = [...P.go, ...P.skip].reduce((a, b) => a + b.cost, 0), have = S.hours * 60 - Object.values(S.done).reduce((a, b) => a + (b > 1 ? b : 0), 0);
    if (S.scene !== 'exam') return top('Night-Before Plan', ' ') + `<div class="scroll"><div class="hero" style="padding-top:60px"><span style="display:inline-block;color:var(--acc)">${I('night', 48)}</span><h2>No exam tomorrow</h2><p class="mut">This opens the night before. Your next Marketing test is on 5 April.</p></div><button class="big" data-a="jump" data-v="exam">Jump to 4 April</button></div>`;
    let t = 20 * 60 + 30 + Object.values(S.done).reduce((a, b) => a + (b > 1 ? b : 0), 0), run = 0; const fmt = m => `${((Math.floor(m / 60) + 11) % 12) + 1}:${String(Math.round(m % 60)).padStart(2, '0')}`;
    const rows = P.go.map(b => { let br = ''; if (run >= 70) { br = `<p class="sm mut" style="text-align:center;margin:2px 0 10px">${fmt(t)} · 10 minute break</p>`; t += 10; run = 0; } const h = `${br}<button class="blk" data-a="block" data-v="${b.c.id}"><time>${fmt(t)}</time><div><b>${b.c.name}</b><small class="mut">2 min test, ${Math.round(b.left)} min fix · ${PAPERS.marks[b.c.id].filter(Boolean).length} of 4 papers</small></div>${I('next')}</button>`; t += b.cost; run += b.cost; return h; }).join('');
    const dn = Object.keys(S.done).filter(k => S.done[k]);
    return top('Night-Before Plan', ' ') + `<div class="scroll" style="padding-top:14px"><label for="hrs" style="display:flex;align-items:baseline"><span style="flex:1">Hours you have tonight</span><b style="font-size:24px;font-weight:500">${S.hours} h</b></label><input type="range" id="hrs" min="1" max="7" step="0.5" value="${S.hours}">
      <div class="box acc" style="margin-top:8px"><h3>${!P.skip.length ? 'You have enough time' : `You need ${hm(need)}. You have ${hm(have)}`}</h3><p class="sm">${P.skip.length ? 'So start with topics that past papers reward most for each minute.' : 'Weak topics come first.'} Lights out at ${fmt(t)}.</p></div>
      ${dn.map(k => `<div class="blk done"><time>${I('ok', 21)}</time><div><b>${cName(k).name}</b><small class="mut">Done tonight</small></div></div>`).join('')}${rows}
      ${P.skip.length ? `<p class="lab">Only if there's time left</p>${P.skip.map(b => `<div class="cn"><span>${b.c.name}</span><em style="width:auto">${b.cost} min · in ${PAPERS.marks[b.c.id].filter(Boolean).length} of 4 papers</em></div>`).join('')}` : ''}
      <div class="feat t1" style="margin-top:12px">${I('bell', 27)}<div><b>Morning re-ask, 9:15</b><small>Tonight's misses come back once more before you walk in</small></div></div></div>`;
  },
  held() {
    const r = hs.results, k = r.filter(x => x.all).length;
    return `<header class="top"><button class="icn" data-a="home" aria-label="Close">${I('close')}</button><h1>A month later</h1></header><div class="scroll"><div class="hero"><h2 style="font-size:30px">You still hold ${k} of ${r.length}</h2><p class="mut">31 days after the exam, with no hints</p></div>${r.map(x => `<div class="box ${x.all ? 'ok' : 'warn'}"><h3>${cName(x.q.c).name}</h3><p class="sm">${x.all ? 'Explained on your own.' : 'Fading. Two minutes would bring it back.'} ${cite(x.q.c)}</p></div>`).join('')}
      <div class="box ln"><h3>Why this screen matters</h3><p class="sm">It is our main measure: 30-Day Retained Understanding. It counts only what a student can still explain, unaided, about something first practised 28 or more days ago.</p></div></div><div class="foot"><button class="big" data-a="home">Done</button></div>`;
  }
};

/* ---------- sheets ---------- */
const sheet = (h, full) => { const w = $('#sheet'); w.innerHTML = `<div class="sheet ${full ? 'full' : ''}" role="dialog" aria-modal="true">${h}</div>`; w.hidden = false; w.querySelector('button')?.focus({ preventScroll: true }); };
const closeSheet = () => { $('#sheet').hidden = true; $('#sheet').innerHTML = ''; };
const hd = t => `<div class="hd"><h2>${t}</h2><button class="icn" data-a="close" aria-label="Close">${I('close')}</button></div>`;
const X = {
  invite: () => sheet(hd('Join your class') + `<div class="scroll"><div class="hero"><div class="em">🎓</div><h2>${SPACE.name}</h2><p class="mut">Kept by Riddhi and Aman, your CRs (class reps) · ${SPACE.members - 1} have joined</p></div>
    <div class="box"><h3>Everyone in class gets</h3>${['Every file, in the right subject', 'Exam dates, deadlines and changes', 'What was taught each day, explained'].map(t => `<div class="li sm">${I('check', 19)}<span>${t}</span></div>`).join('')}</div>
    <div class="box acc"><h3 style="display:flex;gap:8px">${I('lock', 21)}Only you get</h3><p class="sm">Your assignments, your answers and your Memory Meter. Your CRs, classmates and professors can't see them, and doubts go without a name.</p></div></div><div class="foot"><button class="big" data-a="join">Join</button></div>`),
  create: () => sheet(`<div class="hd"><h2></h2><button class="icn" data-a="close" aria-label="Close">${I('close')}</button></div><div class="scroll"><button class="feat t1" data-a="crform">${I('school', 27)}<div><b>Class notebook</b><small>For CRs (class reps). Add once, the whole class has it</small></div>${NEW}</button><p style="text-align:center;margin:18px 0 12px">Or upload your files</p>${[['pdf', 'PDF'], ['audio', 'Audio'], ['image', 'Image'], ['web', 'Website'], ['yt', 'YouTube'], ['paste', 'Copied text'], ['drive', 'Drive']].map(([i, l]) => `<button class="up" data-a="${l === 'PDF' || l === 'Copied text' ? 'ownfile' : 'demo'}" data-v="${l} works as it does today">${I(i)}${l}</button>`).join('')}</div>`, true),
  crform: () => sheet(hd('New class notebook') + `<form data-f="cr" style="display:contents"><div class="scroll"><label class="sm mut" for="crn">Course and section</label><input class="ans" style="min-height:0;margin:6px 0 16px" id="crn" name="n" maxlength="60" placeholder="Business Law, B.Com Section B"><div class="box"><div class="li">${I('check', 20)}<span>You add files. Classmates can read them.</span></div><div class="li">${I('check', 20)}<span>Each classmate's answers stay private, even from you.</span></div><div class="li">${I('check', 20)}<span>Your professor can remove a file or close the notebook.</span></div></div></div><div class="foot"><button class="big">Create and copy link</button></div></form>`),
  hot: () => sheet(`<div class="hd"><h2></h2><button class="icn" data-a="close" aria-label="Close">${I('close')}</button></div><div class="scroll"><div class="hero" style="padding-top:0"><span class="rnd" style="margin:0 auto 6px;background:var(--accbg);color:var(--acc);width:58px;height:58px">${I('voice', 29)}</span><h2>Viva Simulator</h2><p class="mut">The professor will ask you, not the AI. Practise here first.</p></div>
    <p class="lab">What will you be asked about?</p><button class="src" data-a="check">${I('pdf', 26)}<div><b>${ASSIGNMENT.name}</b><small>Viva tomorrow, 10:00</small></div>${I('next')}</button><button class="src" data-a="ownfile"><span style="color:var(--acc)">${I('add', 26)}</span><div><b>Another file of yours</b><small>PDF or pasted text</small></div>${I('next')}</button>
    <p class="lab">Answer in</p><div style="display:flex;flex-wrap:wrap;gap:8px">${['Hinglish', 'English', 'Hindi', 'Bengali'].map(l => `<button class="pill ${S.lang === l ? 'f' : ''}" data-a="lang" data-v="${l}" aria-pressed="${S.lang === l}">${S.lang === l ? I('check', 18) : ''}${l}</button>`).join('')}</div></div><div class="foot"><button class="big" data-a="check">Check my file</button></div>`),
  ownfile: () => sheet(hd('Your own file') + (live ? `<form data-f="own" style="display:contents"><div class="scroll"><p class="mut" style="margin-bottom:12px">It picks four lines you're likely to be asked about. Nothing is stored.</p><label class="up" style="cursor:pointer">${I('pdf')}<span id="fn">Choose a PDF, up to 2.5 MB</span><input type="file" name="pdf" accept="application/pdf" hidden></label><p style="text-align:center;margin:4px 0 10px" class="mut">or paste the text</p><textarea class="ans" style="min-height:170px" name="t" maxlength="20000" aria-label="Paste your assignment"></textarea><p class="sm" id="ferr" style="color:var(--bad);min-height:22px" aria-live="polite"></p></div><div class="foot"><button class="big" id="ownbtn">Get my questions</button></div></form>`
    : `<div class="scroll"><div class="box warn"><h3>Live AI is off on this copy</h3><p class="sm">Checking a new file needs the Gemini key to be set. Arjun's assignment works fully without it.</p></div></div><div class="foot"><button class="big" data-a="check">Use Arjun's assignment</button></div>`)),
  clash: () => { const x = ASSIGNMENT.paras.flat().find(p => p.flag === 'clash'); sheet(hd('These two don\'t match') + `<div class="scroll"><p class="sm mut">You wrote</p><div class="box bad">“${esc(x.t)}”</div><p class="sm mut">Your class case note says</p><div class="box ok">${CASE.body[0]}<br>${CASE.body[2]}</div><form id="fixf" data-f="fix"><label for="fx">Correct the line yourself</label><textarea class="ans" id="fx" name="t" maxlength="160" style="margin-top:6px">${esc(x.t)}</textarea><p class="sm" id="fxe" style="color:var(--bad);min-height:22px" aria-live="polite"></p></form></div><div class="foot"><button class="big" form="fixf">Save my line</button></div>`); },
  account: () => sheet(hd('Story and settings') + `<div class="scroll"><p class="mut sm" style="margin-bottom:10px">Concept prototype by Team BlueRock for Product Decode 2026. Not a Google product. People and dates are made up.</p>${LAPTOP}${steps()}<p class="lab">Settings</p><div style="display:flex;flex-wrap:wrap;gap:8px">${tools()}</div><p class="sm mut" style="margin-top:14px">${live ? 'Live AI is on. Answers you give are sent to the Gemini API.' : 'Live AI is off. Answers are checked on this device.'}</p></div>`)
};
// Every feature, one tap away. Each opens at the moment of the semester where a student would meet it.
const FEATS = [
  ['Get the class together', [
    ['space', 'people', 'Class Notebook', 'All six subjects in one place, kept by two CRs (class reps)', 'today', () => go('space')],
    ['setup', 'cal', 'Semester Setup', 'Timetable, outlines and exam notice become one calendar', 'setup', () => go('setup')],
    ['drop', 'share', 'WhatsApp Drop', 'Files from the class group sort themselves', 'drop', () => A.drop()],
    ['attend', 'table', 'Attendance row', 'Your own row from the professor\'s sheet', 'today', () => { go('space'); A.attend(); }]]],
  ['After class', [
    ['recall', 'today', 'After-Class Recall', 'What was taught today, already explained', 'today', () => go('nb', 'class')],
    ['board', 'photos', 'Board Merge', 'Four half photos become one clean note', 'today', () => { S.bd = 0; S.bq = false; go('board'); }],
    ['explain', 'tap', 'Explain Here', 'Tap any line on a slide', 'today', () => { go('nb', 'class'); A.slide('map'); }],
    ['pulse', 'hand', 'Professor Pulse', 'Where the class is stuck, without names', 'today', () => { go('nb', 'class'); A.pulse(); }],
    ['shelf', 'yt', 'Lecture Shelf', 'Only the minutes of a video that you need', 'today', () => { go('nb', 'sources'); requestAnimationFrame(() => $('.shelf')?.scrollIntoView({ block: 'start' })); }]]],
  ['Before you are tested', [
    ['viva', 'voice', 'Viva Simulator', 'Questions from your own assignment', 'viva', () => { go('nb', 'studio'); A.hot(); }],
    ['squad', 'group', 'Squad Teach-Back', 'Check, split, teach and rehearse the group PPT', 'group', () => go('squad')],
    ['papers', 'paper', 'Paper Decoder', 'What the past papers reward', 'exam', () => A.papers()],
    ['night', 'night', 'Night-Before Plan', 'Tests first, then fixes only what is weak', 'exam', () => go('night')],
    ['clock', 'meter', 'Memory Meter', 'Hours you would need if the exam were tomorrow', 'exam', () => go('clock')]]],
  ['After the exam', [
    ['month', 'history', 'After-Exam Check-in', 'Three questions, no hints, a month later', 'month', () => A.interview()],
    ['handover', 'handover', 'Senior Handover', 'The next batch starts with your notebook', 'next', () => go('handover')]]]];
X.features = () => sheet(hd('All features') + `<div class="scroll">${LAPTOP}${FEATS.map(([h, l]) => `<p class="lab">${h}</p>${l.map(([id, ic, n, d]) => `<button class="rt" data-a="feature" data-v="${id}" style="width:100%"><span class="ri">${I(ic, 22)}</span><div><b>${n}</b><small>${d}</small></div>${I('next')}</button>`).join('')}`).join('')}</div>`, true);
const LAPTOP = `<p class="lapt">${I('bulb', 16)}<span>For a full explanation of every feature, open this link on a laptop.</span></p>`;
const gt = () => { $('#gt').textContent = document.body.classList.contains('g') ? 'Hide explanation' : 'Show explanation'; };
const steps = () => SCENES.map(s => `<button class="st blk ${s.id === S.scene ? 'on' : ''}" data-a="jump" data-v="${s.id}" ${s.id === S.scene ? 'aria-current="step"' : ''}><i style="font-style:normal">${s.n}</i><span><b>${s.title}</b><small class="mut">${s.when}</small></span></button>`).join('');
const tools = () => `<button class="pill f" data-a="features">${I('spark', 19)}All features</button><button class="pill" data-a="theme">${I(document.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon', 19)}${document.documentElement.dataset.theme === 'dark' ? 'Light' : 'Dark'} mode</button><button class="pill" data-a="reset">${I('reset', 19)}Start over</button>`;

/* ---------- which feature is on screen, for the laptop explanation ---------- */
let noted = '', sheetFeat = null;
const ON_SHEET = { slide: 'explain', line: 'explain', slgo: 'explain', slhin: 'explain', sldeep: 'explain', pulse: 'pulse', attend: 'attend', changed: 'setup', dateinfo: 'setup', alldates: 'setup', photo: 'setup', hot: 'viva', lang: 'viva', clash: 'viva', ownfile: 'viva', paper: 'papers', teachof: 'squad', notes: 'recall', members: 'space', suggest: 'space', invite: 'space', crform: 'space' };
function curFeat() {
  if (!$('#sheet').hidden && sheetFeat) return sheetFeat;
  if (S.view === 'hot') return { file: 'viva', class: 'recall', slide: 'explain', group: 'squad', teach: 'squad', block: 'night', paper: 'papers', interview: 'month', chat: 'chat' }[hs.kind];
  if (S.view === 'nb') return { class: 'recall', sources: 'shelf', chat: 'chat', studio: null }[S.tab];
  return { space: 'space', setup: 'setup', drop: 'drop', board: 'board', check: 'viva', result: 'viva', bank: 'viva', clock: 'clock', night: 'night', papers: 'papers', squad: 'squad', held: 'month', handover: 'handover' }[S.view] || null;
}

/* ---------- draw ---------- */
function guide() {
  const s = scene();
  const now = curFeat(), all = FEATS.flatMap(g => g[1]);
  const gy = $('#guide').scrollTop;
  $('#guide').innerHTML = `<h2>Semester Loop</h2><p>One class, one semester. Tap any feature to open it and read why it is there.</p>${SCENES.map(x => `<button class="st ${x.id === S.scene ? 'on' : ''}" data-a="jump" data-v="${x.id}" ${x.id === S.scene ? 'aria-current="step"' : ''}><i>${x.n}</i><span><b>${x.title}</b><small>${x.when}</small></span></button><div class="fs">${all.filter(f => f[4] === x.id).map(f => `<button class="fc ${f[0] === now ? 'on' : ''}" data-a="feature" data-v="${f[0]}">${f[2]}</button>`).join('')}</div>`).join('')}<div class="tools">${tools()}</div>`;
  $('#guide').scrollTop = gy;
  const x = EXPLAIN[now], top0 = noted !== (now || s.id); noted = now || s.id;
  $('#notes').innerHTML = (x ? `<p class="kick">Step ${s.n} of ${SCENES.length} · ${s.title}</p><h3>${x.t}</h3><h4>The problem</h4><p>${x.p}</p><h4>How it works</h4><ol>${x.s.map(t => `<li>${t}</li>`).join('')}</ol><h4>Why it helps you learn</h4><p>${x.l}</p><h4>What backs it</h4><p>${x.e}</p><div class="qa"><b>${x.q}</b><p>${x.a}</p></div><h4>Its limit</h4><p>${x.g}</p>`
    : `<p class="kick">Step ${s.n} of ${SCENES.length} · ${s.when}</p><h3>${s.title}</h3><p>${s.what}</p><h4>Why it works</h4><p>${s.why}</p><h4>Try it</h4><p>${s.tryIt}</p><h4>Features in this step</h4>${all.filter(f => f[4] === s.id).map(f => `<button class="fl" data-a="feature" data-v="${f[0]}"><b>${f[2]}</b><small>${f[3]}</small></button>`).join('')}`) + `<p class="fine">Concept prototype by Team BlueRock for Product Decode 2026. Not a Google product. The timetable, outline and marks scheme are real pages from our college; the class, other files and dates are made up; the Maggi facts are from news reports.<br>${live ? 'Live AI is on. Answers are sent to the Gemini API.' : 'Live AI is off. Answers are checked on this device.'}</p>`;
  if (top0) { $('#notes').scrollTop = 0; const g = $('#guide'), o = g.querySelector('.fc.on') || g.querySelector('.st.on'); if (o && (o.offsetTop < g.scrollTop + 40 || o.offsetTop + 60 > g.scrollTop + g.clientHeight)) g.scrollTop = o.offsetTop - g.clientHeight / 2; }
  const n = SCENES.indexOf(s);
  $('#story').innerHTML = `<button class="icn" data-a="step" data-v="-1" ${n ? '' : 'disabled'} aria-label="Previous moment">${I('back', 22)}</button><button class="stn" data-a="account" aria-label="Open the story"><small>Step ${s.n} of ${SCENES.length}</small><b>${s.title}</b></button><button class="icn" data-a="step" data-v="1" ${n < SCENES.length - 1 ? '' : 'disabled'} aria-label="Next moment" style="transform:scaleX(-1)">${I('back', 22)}</button><button class="pill f" data-a="features">All features</button>`;
  $('#status').innerHTML = `<span>${s.clock}</span><span class="bt"><i></i></span>`;
}
function draw(keep) {
  const sc = keep && $('.screen .scroll')?.scrollTop;
  $('#screen').innerHTML = V[S.view](); guide();
  const el = $('.screen .scroll'); if (el && sc) el.scrollTop = sc;
}
const go = (v, tab) => { S.view = v; if (tab) S.tab = tab; draw(); };
let tt; const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2600); };
const bottom = id => requestAnimationFrame(() => { const e = $(id); if (e) e.scrollTo({ top: e.scrollHeight, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); });

/* ---------- hot seat ---------- */
function startHot(set, kind) { const back = kind === 'slide' ? [S.view, S.tab] : null; hs = { set, kind, back, i: 0, results: [], before: clock(S.mem, day()) }; openQ(); S.view = 'hot'; closeSheet(); draw(); speak(); }
function openQ() { Object.assign(hs, { phase: 'ask', hints: 0, said: [], notes: [], hits: hs.set[hs.i].pts.map(() => false), exam: '', typing: false, n: 0 }); }
function speak() { try { speechSynthesis.cancel(); if (!sound) return; const u = new SpeechSynthesisUtterance(hs.set[hs.i].ask); u.lang = 'en-IN'; speechSynthesis.speak(u); } catch { /* no voice */ } }

async function answer(text) {
  text = text.trim(); if (!text || hs.phase !== 'ask') return;
  const me = hs, q = hs.set[hs.i], solo = q.from === 'throwback' || q.from === 'interview';
  hs.said.push(text); hs.phase = 'busy'; hs.typing = false; draw(); bottom('#hot');
  let g; try { [g] = await Promise.all([grade(q, text), new Promise(r => setTimeout(r, 650))]); } catch { hs.said.pop(); hs.phase = 'ask'; draw(); return toast('The AI is busy. Try again in a moment.'); }
  if (hs !== me || S.view !== 'hot') return;
  const fresh = q.pts.filter((_, i) => g.hits[i] && !hs.hits[i]);
  hs.hits = hs.hits.map((h, i) => h || g.hits[i]); const all = hs.hits.every(Boolean);
  if (g.exam && fresh.length) hs.exam = (hs.exam ? hs.exam + ' ' : '') + g.exam;
  if (all || solo || hs.hints >= 2) {
    hs.phase = 'end'; hs.own = all && hs.hints === 0;
    if (!hs.exam) hs.exam = q.pts.filter((_, i) => hs.hits[i]).map(p => p.ex).join(' ');
    const saved = !['group', 'interview', 'teach'].includes(q.from) && saveAnswer(q, hs.hits, hs.said.join(' '), hs.exam);
    if (q.c) practise(S.mem, q.c, day(), hs.own);
    if (q.from === 'group' && all) S.group[0][GROUP.parts.indexOf(q.part)] = 1;
    hs.results = hs.results.filter(r => r.q !== q); hs.results.push({ q, own: hs.own, all, saved });
  } else {
    hs.hints++; hs.phase = 'ask'; const n = hs.said.length - 1;
    hs.notes[n] = (g.reply ? `<p style="margin:0 0 10px">${esc(g.reply)}</p>` : g.short ? '<p style="margin:0 0 10px">Say a little more, in any language.</p>' : '')
      + (fresh.length ? `<div class="box ok">${fresh.map(p => `<div class="li sm">${I('ok', 19)}<span>${esc(p.got)}</span></div>`).join('')}</div>` : '')
      + `<div class="box warn"><div class="li">${I('bulb', 20)}<span><b>Hint ${hs.hints}.</b> ${esc(hs.hints === 1 ? q.h1 : q.h2)} ${hs.hints === 2 && q.c ? cite(q.c) : ''}</span></div></div>`;
  }
  draw(); bottom('#hot');
}
function finish() {
  if (hs.kind === 'file') { S.flags.viva = true; return go('result'); }
  if (hs.kind === 'interview') return go('held');
  if (hs.kind === 'group') { S.sq = 'teach'; return go('squad'); }
  if (hs.kind === 'teach') { S.taught = true; S.sq = 'teach'; toast('Shared with your group'); return go('squad'); }
  if (hs.kind === 'paper') return go('papers');
  if (hs.kind === 'class') { S.caught = true; toast('Caught up'); return go('nb', 'class'); }
  if (hs.kind === 'block') { S.done[hs.set[0].c] = hs.cost; toast(hs.results[0].own ? 'Done. You knew this one.' : 'Done. It comes back at 9:15 tomorrow.'); return go('night'); }
  hs.back ? go(...hs.back) : go('nb', 'chat');
}

/* ---------- voice ---------- */
const LANG = { Hinglish: 'en-IN', English: 'en-IN', Hindi: 'hi-IN', Bengali: 'bn-IN' };
function stopMic() { if (!rec) return; const r = rec; rec = null; try { r.cancel(); } catch { /* already stopped */ } }
async function mic() {
  if (rec) return rec.stop();
  if (live && navigator.mediaDevices && window.MediaRecorder) return record();
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { hs.typing = true; draw(true); return toast('This browser has no voice typing, so type it instead'); }
  const r = new SR(); let text = '', dead = false; r.lang = LANG[S.lang]; r.continuous = true; r.interimResults = false;
  r.onresult = e => { for (let i = e.resultIndex; i < e.results.length; i++) text += ' ' + e.results[i][0].transcript; };
  r.onerror = e => { if (e.error === 'not-allowed') toast('Allow the microphone, or type your answer'); };
  r.onend = () => { if (dead) return; rec = null; draw(true); text.trim() ? answer(text) : toast('I didn\'t catch that. Try again or type'); };
  rec = { stop: () => r.stop(), cancel: () => { dead = true; r.abort(); } }; r.start(); draw(true);
}
async function record() {
  let st; try { st = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { return toast('Allow the microphone, or type your answer'); }
  const m = new MediaRecorder(st), parts = []; let dead = false; const me = hs;
  m.ondataavailable = e => parts.push(e.data);
  m.onstop = async () => {
    st.getTracks().forEach(t => t.stop()); clearTimeout(cap); if (dead) return; rec = null; hs.phase = 'busy'; draw(true);
    let text = ''; try { text = (await api({ mode: 'transcribe', data: await wav(new Blob(parts)) })).text; } catch { /* handled below */ }
    if (hs !== me) return; hs.phase = 'ask'; draw(true); text?.trim() ? answer(text) : toast('I didn\'t catch that. Try again or type');
  };
  const cap = setTimeout(() => m.state === 'recording' && m.stop(), 60000);
  rec = { stop: () => m.stop(), cancel: () => { dead = true; m.stop(); } }; m.start(); draw(true);
}
async function wav(blob) {   // 16 kHz mono, small enough for the server function
  const ctx = new AudioContext(), a = await ctx.decodeAudioData(await blob.arrayBuffer()); ctx.close();
  const off = new OfflineAudioContext(1, Math.ceil(a.duration * 16000), 16000), s = off.createBufferSource(); s.buffer = a; s.connect(off.destination); s.start();
  const d = (await off.startRendering()).getChannelData(0), v = new DataView(new ArrayBuffer(44 + d.length * 2)), w = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + d.length * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, d.length * 2, true);
  d.forEach((x, i) => v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x)) * 32767, true));
  return b64(new Blob([v]));
}
const b64 = f => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = no; r.readAsDataURL(f); });

/* ---------- chat ---------- */
function searchSlides(q) {
  const w = q.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu)?.filter(x => !['the', 'what', 'why', 'did', 'for', 'and', 'who', 'how', 'does', 'idea', 'was', 'are', 'maggi'].includes(x)) || [];
  const syn = { lab: 'risk', tests: 'risk', decides: 'mind', ps: 'mix' }, best = [...taught(day()), ...(/maggi/i.test(q) ? [CASE] : [])].map(c => { const t = (c.name + ' ' + c.name + ' ' + c.body.join(' ')).toLowerCase(); return [w.reduce((s, x) => s + (t.includes(x.replace(/s$/, '')) ? 1 : 0) + (syn[x] && t.includes(syn[x]) ? 1 : 0), 0) + (/4 ?ps/i.test(q) && c.id === 'mix' ? 3 : 0), c]; }).sort((a, b) => b[0] - a[0])[0];
  return best?.[0] ? best[1] : null;
}
async function chat(q) {
  q = q.trim(); if (!q || S.chat.at(-1)?.wait) return; const log = S.chat; log.push({ me: 1, t: q }, { wait: 1 }); draw(true); bottom('#chat');
  let m; if (live) try { const r = await api({ mode: 'chat', q }); m = { t: r.answer, cites: r.cites.filter(c => c === 'case' || cName(c)).slice(0, 3) }; } catch { /* fall back */ }
  if (!m) { await new Promise(r => setTimeout(r, 600)); const c = searchSlides(q); m = c ? { t: `**${c.name}.** ${c.body.slice(0, 3).join(' ')}`, cites: [c.id] } : { t: 'Your class slides don\'t cover that yet. Try asking about positioning, perceived risk or the 4 Ps.', cites: [] }; }
  m.q = QUESTIONS.find(x => x.from === 'class' && x.c && x.c === m.cites[0])?.id; m.hold = m.q && qById(m.q).h1; log.pop(); log.push(m); if (S.view === 'nb' && S.tab === 'chat' && S.chat === log) { draw(true); bottom('#chat'); }
}

/* ---------- actions ---------- */
const A = {
  back: () => { const v = S.view; S.run = null; v === 'nb' ? go('space') : v === 'space' ? go('home') : v === 'setup' ? go(S.setup ? 'space' : 'home') : v === 'drop' ? go('space') : v === 'handover' ? go(S.scene === 'next' ? 'home' : 'space') : v === 'board' ? go('nb', 'class') : go('nb', ['bank', 'check'].includes(v) ? S.tab : 'studio'); }, home: () => go('home'), studio: () => go('nb', 'studio'),
  open: v => go('nb', v), tab: v => go('nb', v), filter: v => { S.filter = v; draw(); }, demo: v => { closeSheet(); toast(v); }, close: closeSheet, account: X.account, invite: X.invite,
  join: () => { S.joined = true; closeSheet(); go('space'); toast('Joined. Six weeks of files, already sorted.'); },
  create: X.create, crform: X.crform, ownfile: X.ownfile, clash: X.clash, 
  hot: X.hot, lang: v => { S.lang = v; X.hot(); }, check: () => { closeSheet(); go('check'); }, clock: () => go('clock'), bank: () => go('bank'), night: () => go('night'),
  start: () => startHot(['a1', 'a2', 'a3', 'a4', 't1'].map(qById), 'file'), again: () => startHot(hs.results.filter(r => !r.own && r.q.from !== 'throwback').map(r => r.q), 'file'),
  reveal: () => { S.chat.at(-1).hold = ''; draw(true); bottom('#chat'); }, hotq: v => startHot([qById(v)], 'chat'), interview: () => startHot(['i1', 'i2', 'i3'].map(qById), 'interview'),
  groupgo: () => { const g = ['g1', 'g2'].map(qById), left = g.filter(q => !S.group[0][GROUP.parts.indexOf(q.part)]); startHot(left.length ? left : g, 'group'); },
  block: v => { const c = cName(v), cost = 2 + Math.round(minsLeft(S.mem, c, day())); startHot([QUESTIONS.find(q => q.from === 'class' && q.c === v)], 'block'); hs.cost = Math.max(cost, 2); },
  next: () => { if (hs.i + 1 < hs.set.length) { hs.i++; openQ(); draw(); speak(); } else finish(); },
  quit: () => { stopMic(); const { kind: k, back } = hs; hs = null; k === 'interview' ? go('home') : k === 'group' || k === 'teach' ? go('squad') : k === 'block' ? go('night') : k === 'paper' ? go('papers') : back ? go(...back) : go('nb', k === 'class' ? 'class' : k === 'chat' ? 'chat' : 'studio'); },
  sound: () => { sound = !sound; draw(true); speak(); }, typing: () => { hs.typing = !hs.typing; draw(true); $('.ans')?.focus(); bottom('#hot'); }, mic,
  sample: () => { const q = hs.set[hs.i]; answer(q.say[Math.min(hs.said.length, q.say.length - 1)]); },
  copy: v => { navigator.clipboard?.writeText(S.bank.find(b => b.id === v).ex).then(() => toast('Copied'), () => toast('Couldn\'t copy')); },
  jump, theme: () => { const d = document.documentElement; d.dataset.theme = d.dataset.theme === 'dark' ? 'light' : 'dark'; store.set('sl-theme', d.dataset.theme); $('#sheet').hidden ? guide() : X.account(); guide(); },
  guide: () => { const g = document.body.classList.toggle('g'); store.set('sl-explain', g ? '1' : '0'); gt(); guide(); },
  features: X.features, step: v => { const t = SCENES[SCENES.indexOf(scene()) + +v]; if (t) { jump(t.id); toast(t.tryIt); } },
  feature: v => { const f = FEATS.flatMap(g => g[1]).find(x => x[0] === v); jump(f[4]); if (f[4] !== 'setup' && f[4] !== 'drop') S.joined = true; f[5](); },
  reset: () => { stopMic(); S = blank(); hs = null; closeSheet(); draw(); }
};
document.addEventListener('click', e => { if (e.target.id === 'sheet') { closeSheet(); return guide(); } const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
  if (a === 'feature') sheetFeat = { attend: 'attend', explain: 'explain', pulse: 'pulse', viva: 'viva' }[b.dataset.v] || null; else if (ON_SHEET[a]) sheetFeat = ON_SHEET[a]; else if (!b.closest('#sheet')) sheetFeat = null;
  A[a]?.(b.dataset.v); if (document.body.classList.contains('g') && a !== 'theme') guide(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeSheet(); guide(); } if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('mark[data-a]')) { e.preventDefault(); e.target.click(); } });
document.addEventListener('input', e => { if (e.target.id === 'hrs') { S.hours = +e.target.value; draw(true); $('#hrs').focus(); } });
document.addEventListener('change', e => { if (e.target.name === 'board' && e.target.files.length) return L.ownBoard(e.target.files); if (e.target.name === 'pdf' && e.target.files[0]) $('#fn').textContent = e.target.files[0].name; });
document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, d = new FormData(f);
  if (f.dataset.f === 'chat') { const q = d.get('q'); f.reset(); chat(q); }
  if (f.dataset.f === 'topic') { const t = d.get('t').trim(); if (t) L.addTopic(t); }
  if (f.dataset.f === 'say') answer(d.get('t'));
  if (f.dataset.f === 'fix') { const t = d.get('t').trim(); if (!/(five|5)[\s-]*months?/i.test(t)) { $('#fxe').textContent = 'Still doesn\'t match the case note. How long was Maggi away?'; return; } S.fix = t; closeSheet(); draw(true); }
  if (f.dataset.f === 'cr') { const n = d.get('n').trim(); if (!n) return f.querySelector('input').focus(); S.mine.push(n); closeSheet(); go('home'); toast('Class notebook created'); }
  if (f.dataset.f === 'own') {
    const file = d.get('pdf'), text = d.get('t').trim(), err = m => { $('#ferr').textContent = m; };
    if (!file?.size && text.length < 80) return err('Choose a PDF or paste at least a few sentences.'); if (file?.size > 2.5e6) return err('That PDF is over 2.5 MB. Paste the text instead.');
    const btn = $('#ownbtn'); btn.disabled = true; btn.innerHTML = 'Reading your file <span class="dots"><i></i><i></i><i></i></span>'; err('');
    try { const r = await api(file?.size ? { mode: 'build', pdf: await b64(file) } : { mode: 'build', text }); if (!r.questions?.length) throw 0;
      if (!document.contains(f)) return; startHot(r.questions.slice(0, 5).map((q, i) => ({ ...q, id: 'own' + i, from: 'file', marks: 5, custom: true })), 'file'); }
    catch { if (document.contains(f)) { btn.disabled = false; btn.textContent = 'Get my questions'; err('The AI is busy right now. Try again in a minute.'); } }
  }
});
Object.assign(L, install({ get S() { return S; }, get live() { return live; }, I, esc, md, NEW, top, feat, sheet, hd, closeSheet, go, draw, toast, scene, day, cName, dm, startHot, qById, api, searchSlides, bottom }));
Object.assign(V, L.V); Object.assign(A, L.A); X.slide = L.X.slide;
A.askchip = chat;
const fit = () => $('#device').style.setProperty('--z', Math.min(1, (innerHeight - 28) / 844).toFixed(3)); addEventListener('resize', fit); fit();
document.body.classList.toggle('g', new URLSearchParams(location.search).has('guide') || (store.get('sl-explain') !== '0' && !new URLSearchParams(location.search).has('app'))); gt();
if (store.get('sl-theme') === 'dark') document.documentElement.dataset.theme = 'dark';
const h = location.hash.slice(1); SCENES.some(s => s.id === h) ? jump(h) : draw();
