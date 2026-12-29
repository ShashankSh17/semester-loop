import { COURSE, SOURCES, CONCEPTS, CASE, ASSIGNMENT, QUESTIONS, GROUP, SCENES, dayOf } from './data.js';
import { freshMemory, taught, strength, minsLeft, clock, practise, hm, gradeOffline, plan, qById } from './engine.js';
import { ICONS, I } from './icons.js';

const $ = s => document.querySelector(s);
$('#sprite').innerHTML = `<svg>${ICONS}</svg>`;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n+/g, '<br>');
const NEW = '<span class="new">New</span>';
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'], dm = ([m, d]) => `${d} ${MON[m - 1]}`;
const cName = id => CONCEPTS.find(c => c.id === id);
const cite = c => { const x = typeof c === 'string' ? (c === 'case' ? CASE : cName(c)) : c; return x ? `<button class="cite" data-a="slide" data-v="${x.id}" aria-label="Open slide ${x.slide}">${x.src === 'case' ? 'Case note' : `Slide ${x.slide}`}</button>` : ''; };

const blank = () => ({ scene: 'join', joined: false, mem: freshMemory(), bank: [], done: {}, flags: {}, group: GROUP.people.map(p => [...p.can]), hours: 4, held: null, view: 'home', tab: 'chat', chat: [], mine: [], fix: '', lang: 'Hinglish', filter: 'All' });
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
  if (S.flags.viva) return; S.flags.viva = true; const d = SCENES[1].day;
  ['a1', 'a2', 'a3', 'a4', 't1'].forEach((id, i) => { const q = qById(id); practise(S.mem, q.c, d, i !== 0); saveAnswer(q, q.pts.map(() => true), q.say.join(' ')); S.bank[0].when = SCENES[1].when; });
}
function seedExam() {
  if (S.flags.exam) return; S.flags.exam = true; const d = SCENES[3].day;
  plan(S.mem, d, 240, S.done).go.forEach((b, i) => { const first = i % 3 !== 1; practise(S.mem, b.c.id, d, first); if (!first) practise(S.mem, b.c.id, d + .5, true); S.done[b.c.id] = 1; });
}
function jump(id) {
  const n = SCENES.findIndex(s => s.id === id), cur = SCENES.findIndex(s => s.id === S.scene);
  if (n < cur) { const keep = { lang: S.lang }; S = { ...blank(), ...keep }; }
  S.scene = id; hs = null; stopMic(); closeSheet(); $('#toast').classList.remove('on');
  if (n >= 1) S.joined = true; if (n >= 2) seedViva(); if (n >= 4) seedExam();
  S.view = 'home'; S.tab = n >= 1 ? 'studio' : 'chat'; draw();
}

/* ---------- pieces ---------- */
const top = (t, x = '') => `<header class="top line"><button class="icn" data-a="back" aria-label="Back">${I('back')}</button><h1>${esc(t)}</h1>${x || `<button class="icn" data-a="demo" data-v="Sharing works as it does today" aria-label="Share">${I('share')}</button><button class="icn" data-a="account" aria-label="More">${I('more')}</button>`}</header>`;
const feat = (a, t, ic, name, sub, v = '') => `<button class="feat ${t}" data-a="${a}" data-v="${v}">${I(ic, 27)}<div><b>${name}</b><small>${sub}</small></div>${NEW}</button>`;
const nav = () => `<nav class="nav">${[['sources', 'src', 'Sources'], ['chat', 'chat', 'Chat'], ['studio', 'wand', 'Studio']].map(([k, i, l]) => `<button data-a="tab" data-v="${k}" class="${S.tab === k ? 'on' : ''}" ${S.tab === k ? 'aria-current="page"' : ''}>${I(S.tab === k ? i + 'On' : i, 25)}${l}</button>`).join('')}</nav>`;
const fabs = l => `<div class="fabs"><button class="fab" data-a="demo" data-v="Camera notes work as they do today" aria-label="Camera">${I('camera')}</button><button class="fab" data-a="demo" data-v="The recorder works as it does today" aria-label="Record">${I('mic')}</button><button class="fab w" data-a="create">${I('add', 21)}${l}</button></div>`;

/* ---------- screens ---------- */
const V = {
  home() {
    const s = scene(), card = {
      join: S.joined ? '' : `<button class="feat t1" data-a="invite">${I('group', 27)}<div><b>${COURSE.cr} shared a class notebook</b><small>${COURSE.title} · ${COURSE.section}</small></div>${NEW}</button>`,
      viva: `<button class="feat t1" data-a="open" data-v="studio">${I('voice', 27)}<div><b>Viva tomorrow, 10:00</b><small>Your Maggi assignment hasn't been checked yet</small></div>${NEW}</button>`,
      group: `<button class="feat t2" data-a="open" data-v="studio">${I('group', 27)}<div><b>Group PPT on Thursday</b><small>You can't explain Pricing or the launch plan yet</small></div>${NEW}</button>`,
      exam: `<button class="feat t1" data-a="open" data-v="studio">${I('night', 27)}<div><b>Marketing test tomorrow, 10:00</b><small>You'd need about ${hm(clock(S.mem, day()))} to be ready</small></div>${NEW}</button>`,
      month: `<button class="feat t5" data-a="interview">${I('work', 27)}<div><b>Internship interview on Friday</b><small>Sales, snack brand. 3 questions from Marketing, no hints</small></div>${NEW}</button>`
    }[s.id];
    const n = SOURCES.filter(x => dayOf(...x.on) < day()).length;
    return `<div class="brand"><div><h1>Gemini Notebook</h1><small>Concept prototype · Team BlueRock</small></div><button class="av" data-a="account" aria-label="Account and story">A</button></div>
    <div class="chips">${['All', 'My notebooks', 'Shared', 'Downloaded'].map(c => `<button class="${S.filter === c ? 'on' : ''}" data-a="filter" data-v="${c}">${c}</button>`).join('')}</div>
    <div class="scroll">${card}
    ${S.joined && S.filter !== 'Downloaded' && S.filter !== 'My notebooks' ? `<button class="nb" data-a="open" data-v="chat"><span class="em">${COURSE.emoji}</span><div><b>${COURSE.title}</b><small>${n} class sources • Shared by ${COURSE.cr}</small></div><span class="rd">${I('wand', 22)}</span></button>` : ''}
    ${S.filter === 'All' || S.filter === 'My notebooks' ? S.mine.map(m => `<button class="nb" style="background:var(--t2)" data-a="demo" data-v="Class link copied. Share it on your class group."><span class="em">🎓</span><div><b>${esc(m)}</b><small>Class notebook • You are the CR</small></div></button>`).join('') + `<button class="nb" style="background:var(--t3)" data-a="demo" data-v="Sample notebook. Open Principles of Marketing instead."><span class="em">📒</span><div><b>Business Statistics</b><small>3 sources • 2 days ago</small></div></button>` : ''}
    ${S.filter === 'Downloaded' ? `<p class="mut" style="text-align:center;padding:60px 30px">Notebooks with downloaded studio content will be available here</p>` : ''}</div>${fabs('Create New')}`;
  },
  nb() {
    const n = SOURCES.filter(x => dayOf(...x.on) < day());
    const body = {
      sources: () => `<div class="scroll"><p class="lab">From your class ${NEW}</p><p class="sm mut" style="margin:-4px 4px 6px">Added once by ${COURSE.cr}, the class representative. ${COURSE.members} students have it.</p>
        ${n.map(s => `<div style="display:flex;align-items:center;gap:8px"><button class="src" data-a="source" data-v="${s.id}">${I('pdf', 25)}<div><b>${s.name}</b><small>${s.by} · ${dm(s.on)}</small></div></button>${s.missed && S.scene === 'viva' && !S.flags.catch ? `<button class="pill f" data-a="missed">Missed it?</button>` : ''}</div>`).join('')}
        <p class="lab">Only you can see</p>
        ${S.scene === 'join' ? '' : `<button class="src" data-a="check">${I('pdf', 25)}<div><b>${ASSIGNMENT.name}</b><small>Added by you</small></div></button>`}
        <button class="src" data-a="bank" style="color:inherit"><span style="color:var(--acc)">${I('note', 25)}</span><div><b>My answers</b><small>${S.bank.length} saved in exam English</small></div></button></div>${fabs('Add a source')}`,
      chat: () => `<div class="scroll" id="chat"><div style="font-size:52px;line-height:1.2;padding-top:20px">${COURSE.emoji}</div><h2 style="font-size:29px;font-weight:400;letter-spacing:-.5px;line-height:1.25;margin:10px 0 8px">${COURSE.title}</h2><p style="margin-bottom:14px">${n.length} sources</p><p style="font-size:16.5px;line-height:1.65">${md(COURSE.about)}</p>
        <div class="chips" style="padding:16px 0 4px;gap:8px">${['Who decides a brand\'s position?', 'Why did lab tests matter for Maggi?', 'What is the 4 Ps idea?'].map(q => `<button style="background:var(--bg2);border-radius:14px;font-size:14px;padding:11px 14px" data-a="askchip" data-v="${esc(q)}">${q}</button>`).join('')}</div>
        ${S.chat.map(m => m.me ? `<div class="said" style="margin-top:16px">${esc(m.t)}</div>` : m.wait ? `<p class="mut" style="padding:8px 0">Reviewing the content <span class="dots"><i></i><i></i><i></i></span></p>` : `<div style="font-size:16px;line-height:1.65;padding:4px 0 8px">${md(m.t)} ${m.cites.map(cite).join('')}</div>${m.q ? `<button class="pill f" data-a="hotq" data-v="${m.q}">${I('voice', 19)}Ask me about this ${NEW}</button>` : ''}`).join('')}
        <p class="mut" style="text-align:center;font-size:12px;padding-top:18px">Answers can be inaccurate, so double-check</p></div>
        <form class="composer" data-f="chat"><input name="q" placeholder="Ask ${n.length} sources…" aria-label="Ask your sources" autocomplete="off" maxlength="600"><div class="r"><button class="rnd go" aria-label="Send">${I('send', 21)}</button></div></form>`,
      studio: () => { const left = clock(S.mem, day()); const ex = S.scene === 'exam';
        const f = [
          ['hot', 't1', 'voice', 'Hot Seat', S.flags.viva && S.scene === 'viva' ? 'Done. Go again any time' : 'Get asked about your own assignment'],
          ['night', 't5', 'night', 'Night-Before Plan', 'Tell it your hours. It tests, then fixes'],
          ['group', 't2', 'group', 'Group Hot Seat', 'Can each of you explain the whole PPT?'],
          ['bank', 't4', 'note', 'Answer Bank', S.bank.length ? `${S.bank.length} answers in your words, in exam English` : 'Speak Hinglish, keep it in exam English'],
          ['clock', 't6', 'time', 'Exam-Night Clock', `If the exam were tomorrow: ${hm(left)}`]];
        if (ex) f.unshift(f.splice(1, 1)[0]); if (S.scene === 'group') f.unshift(f.splice(2, 1)[0]);
        return `<div class="scroll"><p class="lab">Get ready</p>${f.map(x => feat(...x)).join('')}<p class="lab">Generate new</p><div class="grid">${[['t1', 'audio', 'Audio Overview'], ['t2', 'video', 'Video Overview'], ['t3', 'deck', 'Slide Deck'], ['t4', 'cards', 'Flashcards'], ['t5', 'quiz', 'Quiz'], ['t6', 'info', 'Infographic'], ['t3', 'report', 'Reports']].map(([t, i, l]) => `<button class="tile ${t}" data-a="demo" data-v="${l} already exists in the app, so it isn't rebuilt here">${I(i)}${l}</button>`).join('')}</div></div>`; }
    }[S.tab]();
    return top(COURSE.title) + body + nav();
  },
  check() {
    const f = ASSIGNMENT.paras.flat(), a = f.filter(x => x.flag === 'ask').length, fixed = Boolean(S.fix);
    return top('File check', ' ') + `<div class="scroll" style="padding-top:14px">${fixed ? '<div class="box ok"><h3>Nothing clashes with your class material</h3><p class="sm">You corrected 1 line.</p></div>' : '<div class="box bad"><h3>1 line clashes with your class material</h3><p class="sm">Tap the red line to see both side by side.</p></div>'}<div class="box warn"><h3>${a} lines you're likely to be asked about</h3><p class="sm">Marked in yellow.</p></div>
      <h2 class="h3" style="margin:18px 0 10px">${ASSIGNMENT.title}</h2><div class="doc">${ASSIGNMENT.paras.map(p => `<p>${p.map(x => x.flag === 'clash' && fixed ? `<mark style="background:var(--okbg)">${esc(S.fix)}</mark>` : x.flag ? `<mark class="${x.flag}" ${x.flag === 'clash' ? 'data-a="clash" role="button" tabindex="0"' : ''}>${esc(x.t)}</mark>` : esc(x.t)).join('')}</p>`).join('')}</div>
      <p class="sm mut" style="display:flex;gap:8px;padding-top:4px">${I('lock', 18)}<span>It never rewrites your work. You fix it, you defend it.</span></p></div><div class="foot"><button class="big" data-a="start">${I('voice', 22)}Start Hot Seat, 5 questions</button></div>`;
  },
  hot() {
    const q = hs.set[hs.i], solo = q.from === 'throwback' || q.from === 'interview', end = hs.phase === 'end', all = hs.hits.every(Boolean);
    const head = { group: 'Group Hot Seat', interview: 'Interview practice', class: hs.kind === 'block' ? 'Night-Before Plan' : 'Hot Seat' }[q.from] || 'Hot Seat';
    const tag = { file: 'From your assignment', throwback: 'Throwback · no hints', group: `From ${q.owner}'s slide`, interview: 'No hints, no slides', class: q.c ? cName(q.c).name : 'Class you missed' }[q.from];
    return `<header class="top"><button class="icn" data-a="quit" aria-label="Close">${I('close')}</button><h1>${head}</h1><button class="icn" data-a="sound" aria-label="${sound ? 'Turn voice off' : 'Read questions aloud'}">${I(sound ? 'vol' : 'mute')}</button></header>
      <div style="padding:0 17px 12px"><div class="bar"><i style="width:${(hs.i + (end ? 1 : 0)) / hs.set.length * 100}%"></i></div></div>
      <div class="scroll" id="hot"><p class="sm mut" style="margin-bottom:8px">${hs.set.length > 1 ? `Question ${hs.i + 1} of ${hs.set.length} · ` : ''}${tag}</p>
      ${q.line ? `<div class="box"><span class="doc" style="font-size:15px;line-height:1.6">“<mark class="ask">${esc(q.line)}</mark>”</span></div>` : ''}<p class="q">${esc(q.ask)}</p>
      ${hs.said.map((t, i) => `<div class="said">${esc(t)}</div>${hs.notes[i] || ''}`).join('')}
      ${hs.phase === 'busy' ? `<p class="mut">Listening to your answer <span class="dots"><i></i><i></i><i></i></span></p>` : ''}
      ${end ? `<div class="box ${hs.own ? 'ok' : all ? 'acc' : 'warn'}"><h3>${hs.own ? 'You can defend this' : all ? `You got there with ${hs.hints} hint${hs.hints > 1 ? 's' : ''}` : solo ? 'Not there yet' : 'Look at this one again'}</h3>${q.pts.map((p, i) => `<div class="li sm">${I(hs.hits[i] ? 'ok' : 'warn', 19)}<span>${esc(hs.hits[i] ? p.got : p.ex)}</span></div>`).join('')}${q.c ? `<p class="sm" style="margin-top:8px">Check it: ${cite(q.c)}</p>` : ''}</div>
        ${hs.exam && q.from !== 'group' ? `<div class="box ln"><p class="sm mut" style="display:flex;gap:7px;align-items:center;margin-bottom:4px">${I('note', 19)}Your points, in exam English</p><p>${esc(hs.exam)}</p></div>` : ''}` : ''}</div>
      <div class="foot" style="${end ? '' : 'border:0;padding-bottom:22px'}">${end ? `<button class="big" data-a="next">${hs.i + 1 < hs.set.length ? 'Next question' : 'Finish'}</button>`
        : hs.typing ? `<form data-f="say"><textarea class="ans" name="t" maxlength="1500" placeholder="Answer in any language, the way you'd say it" aria-label="Your answer"></textarea><div class="row2" style="margin-top:10px"><button type="button" class="big o" data-a="typing">${I('mic', 21)}Speak</button><button class="big">Send</button></div></form>`
        : `<button class="mic ${rec ? 'on' : ''}" data-a="mic" ${hs.phase === 'busy' ? 'disabled' : ''} aria-label="${rec ? 'Stop and send' : 'Speak your answer'}">${I(rec ? 'stop' : 'micon', 34)}</button><p class="sm" style="text-align:center;margin:8px 0 10px">${rec ? 'Listening. Tap to stop' : `Tap and answer in ${S.lang}`}</p>
           <div style="display:flex;justify-content:center;gap:10px"><button class="pill" data-a="typing">${I('kb', 19)}Type</button>${q.say ? `<button class="pill" data-a="sample">${I('play', 19)}Arjun's answer</button>` : ''}</div>`}</div>`;
  },
  result() {
    const r = hs.results, own = r.filter(x => x.own).length, after = clock(S.mem, day()), weak = r.filter(x => !x.own && x.q.from !== 'throwback'), saved = r.filter(x => x.saved).length;
    return `<header class="top"><button class="icn" data-a="studio" aria-label="Close">${I('close')}</button><h1>Hot Seat</h1></header><div class="scroll"><div class="hero"><h2 style="font-size:30px">You can defend ${own} of ${r.length}</h2><p class="mut">without any help</p></div>
      ${r.map(x => `<div class="li" style="padding:7px 4px;border-bottom:1px solid var(--line)"><span style="color:${x.own ? 'var(--ok)' : 'var(--warn)'}">${I(x.own ? 'ok' : 'bulb', 21)}</span><span style="flex:1">${esc(x.q.c ? cName(x.q.c).name : x.q.line || x.q.ask)}</span><small class="mut">${x.own ? 'On your own' : x.all ? 'With a hint' : 'Not yet'}</small></div>`).join('')}
      ${hs.kind === 'file' ? `<button class="feat t6" data-a="clock" style="margin-top:16px">${I('time', 27)}<div><b>${hm(hs.before)} → ${hm(after)}</b><small>Time you'd need if the exam were tomorrow. It creeps back up as you forget.</small></div></button>` : ''}
      ${saved ? `<button class="feat t4" data-a="bank">${I('note', 27)}<div><b>${saved} answers saved</b><small>In your own words, in exam English</small></div></button>` : ''}
      ${weak.length && hs.kind === 'file' ? `<button class="feat t1" data-a="again">${I('bell', 27)}<div><b>Morning re-ask, 9:20</b><small>${weak.length} question${weak.length > 1 ? 's' : ''} again on your way to the viva. Tap to try now</small></div></button>` : ''}</div><div class="foot"><button class="big" data-a="studio">Done</button></div>`;
  },
  clock() {
    const d = day(), t = taught(d), left = clock(S.mem, d), tot = t.reduce((s, c) => s + c.mins, 0), R = 92, C = 2 * Math.PI * R, p = 1 - left / tot;
    return top('Exam-Night Clock', ' ') + `<div class="scroll" style="padding-top:12px"><div class="dial"><svg width="212" height="212" viewBox="0 0 212 212" aria-hidden="true"><circle cx="106" cy="106" r="${R}" fill="none" stroke="var(--line)" stroke-width="13"/><circle cx="106" cy="106" r="${R}" fill="none" stroke="var(--acc)" stroke-width="13" stroke-linecap="round" stroke-dasharray="${Math.max(p * C, 1)} ${C}" transform="rotate(-90 106 106)"/></svg><div><b>${hm(left)}</b><span class="sm mut">if the exam<br>were tomorrow</span></div></div>
      <p class="sm mut" style="text-align:center;margin-bottom:12px">Answers you needed hints for count half.</p>
      ${t.map(c => [c, strength(S.mem, c, d)]).sort((a, b) => a[1] - b[1]).map(([c, s]) => `<div class="cn"><span>${c.name}</span><span class="bar"><i style="width:${s * 100}%"></i></span><em>${Math.max(1, Math.round(minsLeft(S.mem, c, d)))} min</em></div>`).join('')}
      <div class="box sm" style="margin-top:14px"><b>How it's worked out.</b> Each topic starts with the time to learn it from zero. It falls when you can recall the topic and rises as you forget, following published memory research. It's an estimate.</div></div>`;
  },
  bank() {
    return top('Answer Bank', ' ') + `<div class="scroll" style="padding-top:12px">${S.bank.length ? `<p class="mut" style="margin:0 4px 12px">Your own points, cleaned up for the exam. It never adds a point you didn't make.</p>` + S.bank.map(b => `<div class="box ln"><p class="sm mut">${b.c ? cName(b.c).name + ' · ' : ''}${b.marks} marks · ${b.when}</p><h3 style="margin:3px 0 8px">${esc(b.ask)}</h3><p class="sm mut">You said</p><p class="sm" style="margin-bottom:8px">“${esc(b.said)}”</p><p class="sm mut">In exam English</p><p>${esc(b.ex)}</p>${b.left.length ? `<div class="box warn sm" style="margin:10px 0 0"><b>You left out:</b> ${b.left.map(esc).join(' ')}</div>` : ''}<div style="display:flex;gap:8px;margin-top:10px;align-items:center"><button class="pill" data-a="copy" data-v="${b.id}">${I('copy', 18)}Copy</button>${b.c ? cite(b.c) : ''}</div></div>`).join('') : `<div class="hero" style="padding-top:80px"><span class="mut" style="display:inline-block">${I('note', 44)}</span><h2>Nothing here yet</h2><p class="mut">Answer aloud in a Hot Seat. Your points are saved here in exam English.</p></div>`}</div>`;
  },
  night() {
    const d = day(), P = plan(S.mem, d, S.hours * 60 - Object.values(S.done).reduce((a, b) => a + (b > 1 ? b : 0), 0), S.done), need = clock(S.mem, d);
    if (S.scene !== 'exam') return top('Night-Before Plan', ' ') + `<div class="scroll"><div class="hero" style="padding-top:60px"><span style="display:inline-block;color:var(--acc)">${I('night', 48)}</span><h2>No exam tomorrow</h2><p class="mut">This opens the night before. Your next Marketing test is on 5 April.</p></div><button class="big" data-a="jump" data-v="exam">Jump to 4 April</button></div>`;
    let t = 20 * 60 + 30 + Object.values(S.done).reduce((a, b) => a + (b > 1 ? b : 0), 0), run = 0; const fmt = m => `${((Math.floor(m / 60) + 11) % 12) + 1}:${String(Math.round(m % 60)).padStart(2, '0')}`;
    const rows = P.go.map(b => { let br = ''; if (run >= 70) { br = `<p class="sm mut" style="text-align:center;margin:2px 0 10px">${fmt(t)} · 10 minute break</p>`; t += 10; run = 0; } const h = `${br}<button class="blk" data-a="block" data-v="${b.c.id}"><time>${fmt(t)}</time><div><b>${b.c.name}</b><small class="mut">2 min test, then ${Math.round(b.left)} min to fix · ${b.c.marks} marks${S.bank.some(x => x.c === b.c.id) ? ' · your answer saved' : ''}</small></div>${I('next')}</button>`; t += b.cost; run += b.cost; return h; }).join('');
    const dn = Object.keys(S.done).filter(k => S.done[k]);
    return top('Night-Before Plan', ' ') + `<div class="scroll" style="padding-top:14px"><label for="hrs" style="display:flex;align-items:baseline"><span style="flex:1">Hours you have tonight</span><b style="font-size:24px;font-weight:500">${S.hours} h</b></label><input type="range" id="hrs" min="1" max="7" step="0.5" value="${S.hours}">
      <div class="box acc" style="margin-top:8px"><h3>${need <= S.hours * 60 ? 'You have enough time' : `Everything needs ${hm(need)}. You have ${hm(S.hours * 60)}`}</h3><p class="sm">${P.skip.length ? 'So start with the topics that earn the most marks for each minute.' : 'Weak topics come first.'} Lights out at ${fmt(t)}.</p></div>
      ${dn.map(k => `<div class="blk done"><time>${I('ok', 21)}</time><div><b>${cName(k).name}</b><small class="mut">Done tonight</small></div></div>`).join('')}${rows}
      ${P.skip.length ? `<p class="lab">Only if there's time left</p>${P.skip.map(b => `<div class="cn"><span>${b.c.name}</span><em style="width:auto">${b.cost} min · ${b.c.marks} marks</em></div>`).join('')}` : ''}
      <div class="feat t1" style="margin-top:12px">${I('bell', 27)}<div><b>Morning re-ask, 9:15</b><small>Tonight's misses come back once more before you walk in</small></div></div></div>`;
  },
  group() {
    const only = GROUP.parts.map((p, j) => S.group.filter((r, i) => i !== GROUP.people.findIndex(x => x.own === j) && r[j] >= 1).length);
    const gaps = GROUP.parts.filter((_, j) => S.group[0][j] === 0);
    return top('Group Hot Seat', ' ') + `<div class="scroll" style="padding-top:14px"><h2 class="h3">${GROUP.title}</h2><p class="mut sm" style="margin-bottom:14px">${GROUP.when} · one mark for all four of you</p>
      <div class="mx"><span></span>${GROUP.parts.map(p => `<span class="mut">${p}</span>`).join('')}${GROUP.people.map((p, i) => `<span class="n">${p.n}</span>${S.group[i].map((v, j) => `<span class="c${v === 2 ? 2 : v ? 1 : 0}">${v === 2 ? 'Own part' : v ? 'Yes' : 'Not yet'}</span>`).join('')}`).join('')}</div>
      <div class="box ${only.some(x => x < 1) ? 'warn' : 'acc'}" style="margin-top:14px"><h3>${gaps.length ? `You can't explain ${gaps.join(' or ')} yet` : 'You can now explain every part'}</h3><p class="sm">${gaps.length ? 'If the professor turns to you on those slides, the group loses the mark.' : 'Whoever the professor picks, you have an answer.'}</p></div>
      <p class="sm mut" style="display:flex;gap:8px">${I('lock', 18)}<span>Only your group sees this. No scores and no ranking.</span></p></div><div class="foot"><div class="row2"><button class="big o" data-a="demo" data-v="Invite link copied">Invite</button><button class="big" data-a="groupgo">${gaps.length ? 'Ask me' : 'Again'}</button></div></div>`;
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
  invite: () => sheet(hd('Join a class notebook') + `<div class="scroll"><div class="hero"><div class="em">${COURSE.emoji}</div><h2>${COURSE.title}</h2><p class="mut">${COURSE.section} · shared by ${COURSE.cr}, class representative</p></div>
    <div class="box"><h3>Everyone in class gets</h3><div class="li sm">${I('check', 19)}<span>Every slide deck and case note, added once</span></div><div class="li sm">${I('check', 19)}<span>A 4-minute catch-up for a class you missed</span></div></div>
    <div class="box acc"><h3 style="display:flex;gap:8px">${I('lock', 21)}Only you get</h3><p class="sm">Your assignments, your answers and your clock. ${COURSE.cr}, your classmates and your professor can't see them.</p></div></div><div class="foot"><button class="big" data-a="join">Join</button></div>`),
  create: () => sheet(`<div class="hd"><h2></h2><button class="icn" data-a="close" aria-label="Close">${I('close')}</button></div><div class="scroll"><button class="feat t1" data-a="crform">${I('school', 27)}<div><b>Class notebook</b><small>For class representatives. Add once, the whole class has it</small></div>${NEW}</button><p style="text-align:center;margin:18px 0 12px">Or upload your files</p>${[['pdf', 'PDF'], ['audio', 'Audio'], ['image', 'Image'], ['web', 'Website'], ['yt', 'YouTube'], ['paste', 'Copied text'], ['drive', 'Drive']].map(([i, l]) => `<button class="up" data-a="${l === 'PDF' || l === 'Copied text' ? 'ownfile' : 'demo'}" data-v="${l} works as it does today">${I(i)}${l}</button>`).join('')}</div>`, true),
  crform: () => sheet(hd('New class notebook') + `<form data-f="cr" style="display:contents"><div class="scroll"><label class="sm mut" for="crn">Course and section</label><input class="ans" style="min-height:0;margin:6px 0 16px" id="crn" name="n" maxlength="60" placeholder="Business Law, B.Com Section B"><div class="box"><div class="li">${I('check', 20)}<span>You add files. Classmates can read them.</span></div><div class="li">${I('check', 20)}<span>Each classmate's answers stay private, even from you.</span></div><div class="li">${I('check', 20)}<span>Your professor can remove a file or close the notebook.</span></div></div></div><div class="foot"><button class="big">Create and copy link</button></div></form>`),
  hot: () => sheet(`<div class="hd"><h2></h2><button class="icn" data-a="close" aria-label="Close">${I('close')}</button></div><div class="scroll"><div class="hero" style="padding-top:0"><span class="rnd" style="margin:0 auto 6px;background:var(--accbg);color:var(--acc);width:58px;height:58px">${I('voice', 29)}</span><h2>Hot Seat</h2><p class="mut">They'll ask you, not the AI. Practise here first.</p></div>
    <p class="lab">What will you be asked about?</p><button class="src" data-a="check">${I('pdf', 26)}<div><b>${ASSIGNMENT.name}</b><small>Viva tomorrow, 10:00</small></div>${I('next')}</button><button class="src" data-a="ownfile"><span style="color:var(--acc)">${I('add', 26)}</span><div><b>Another file of yours</b><small>PDF or pasted text</small></div>${I('next')}</button>
    <p class="lab">Answer in</p><div style="display:flex;flex-wrap:wrap;gap:8px">${['Hinglish', 'English', 'Hindi', 'Bengali'].map(l => `<button class="pill ${S.lang === l ? 'f' : ''}" data-a="lang" data-v="${l}" aria-pressed="${S.lang === l}">${S.lang === l ? I('check', 18) : ''}${l}</button>`).join('')}</div></div><div class="foot"><button class="big" data-a="check">Check my file</button></div>`),
  ownfile: () => sheet(hd('Your own file') + (live ? `<form data-f="own" style="display:contents"><div class="scroll"><p class="mut" style="margin-bottom:12px">It picks four lines you're likely to be asked about. Nothing is stored.</p><label class="up" style="cursor:pointer">${I('pdf')}<span id="fn">Choose a PDF, up to 2.5 MB</span><input type="file" name="pdf" accept="application/pdf" hidden></label><p style="text-align:center;margin:4px 0 10px" class="mut">or paste the text</p><textarea class="ans" style="min-height:170px" name="t" maxlength="20000" aria-label="Paste your assignment"></textarea><p class="sm" id="ferr" style="color:var(--bad);min-height:22px" aria-live="polite"></p></div><div class="foot"><button class="big" id="ownbtn">Get my questions</button></div></form>`
    : `<div class="scroll"><div class="box warn"><h3>Live AI is off on this copy</h3><p class="sm">Checking a new file needs the Gemini key to be set. Arjun's assignment works fully without it.</p></div></div><div class="foot"><button class="big" data-a="check">Use Arjun's assignment</button></div>`)),
  clash: () => { const x = ASSIGNMENT.paras.flat().find(p => p.flag === 'clash'); sheet(hd('These two don\'t match') + `<div class="scroll"><p class="sm mut">You wrote</p><div class="box bad">“${esc(x.t)}”</div><p class="sm mut">Your class case note says</p><div class="box ok">${CASE.body[0]}<br>${CASE.body[2]}</div><form id="fixf" data-f="fix"><label for="fx">Correct the line yourself</label><textarea class="ans" id="fx" name="t" maxlength="160" style="margin-top:6px">${esc(x.t)}</textarea><p class="sm" id="fxe" style="color:var(--bad);min-height:22px" aria-live="polite"></p></form></div><div class="foot"><button class="big" form="fixf">Save my line</button></div>`); },
  slide: id => { const c = id === 'case' ? CASE : cName(id); sheet(hd(c.name) + `<div class="scroll"><p class="sm mut" style="margin-bottom:10px">${SOURCES.find(s => s.id === c.src).name}${c.src === 'case' ? '' : ` · slide ${c.slide}`}</p>${c.body.map(b => `<div class="box">${esc(b)}</div>`).join('')}</div>`); },
  source: id => { const list = id === 'case' ? [CASE] : CONCEPTS.filter(c => c.src === id); sheet(hd(SOURCES.find(s => s.id === id).name) + `<div class="scroll">${list.map(c => `<div class="box"><p class="sm mut">Slide ${c.slide}</p><h3 style="margin-bottom:6px">${c.name}</h3>${c.body.map(b => `<div class="li sm"><span>•</span><span>${esc(b)}</span></div>`).join('')}</div>`).join('')}</div>`, true); },
  missed: () => sheet(hd('The class you missed, in 4 minutes') + `<div class="scroll"><p class="sm mut" style="margin-bottom:10px">Case note - Maggi 2015 · 23 Feb</p>${CASE.body.map(b => `<div class="box">${esc(b)}</div>`).join('')}<p class="mut">Now say it back in your own words. That's the part that sticks.</p></div><div class="foot"><button class="big" data-a="catch">${I('voice', 22)}Explain it back</button></div>`),
  account: () => sheet(hd('Story and settings') + `<div class="scroll"><p class="mut sm" style="margin-bottom:10px">Concept prototype by Team BlueRock for Product Decode 2026. Not a Google product. People and dates are made up.</p>${steps()}<p class="lab">Settings</p><div style="display:flex;flex-wrap:wrap;gap:8px">${tools()}</div><p class="sm mut" style="margin-top:14px">${live ? 'Live AI is on. Answers you give are sent to the Gemini API.' : 'Live AI is off. Answers are checked on this device.'}</p></div>`)
};
const steps = () => SCENES.map(s => `<button class="st blk ${s.id === S.scene ? 'on' : ''}" data-a="jump" data-v="${s.id}" ${s.id === S.scene ? 'aria-current="step"' : ''}><i style="font-style:normal">${s.n}</i><span><b>${s.title}</b><small class="mut">${s.when}</small></span></button>`).join('');
const tools = () => `<button class="pill" data-a="theme">${I(document.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon', 19)}${document.documentElement.dataset.theme === 'dark' ? 'Light' : 'Dark'} mode</button><button class="pill" data-a="reset">${I('reset', 19)}Start over</button>`;

/* ---------- draw ---------- */
function guide() {
  const s = scene();
  $('#guide').innerHTML = `<h2>Semester Loop</h2><p>One student, one course, one semester.</p>${steps().replaceAll('st blk', 'st')}<div class="tools">${tools()}</div>`;
  $('#notes').innerHTML = `<h3>${s.title}</h3><p>${s.what}</p><h4>Why it works</h4><p>${s.why}</p><h4>Try it</h4><p>${s.tryIt}</p><p class="fine">Concept prototype by Team BlueRock for Product Decode 2026. Not a Google product. Arjun, his class and the dates are made up; the Maggi facts are from news reports.<br>${live ? 'Live AI is on. Answers are sent to the Gemini API.' : 'Live AI is off. Answers are checked on this device.'}</p>`;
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
function startHot(set, kind) { hs = { set, kind, i: 0, results: [], before: clock(S.mem, day()) }; openQ(); S.view = 'hot'; closeSheet(); draw(); speak(); }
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
    const saved = q.from !== 'group' && q.from !== 'interview' && saveAnswer(q, hs.hits, hs.said.join(' '), hs.exam);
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
  if (hs.kind === 'group') return go('group');
  if (hs.kind === 'block') { S.done[hs.set[0].c] = hs.cost; toast(hs.results[0].own ? 'Done. You knew this one.' : 'Done. It comes back at 9:15 tomorrow.'); return go('night'); }
  if (hs.kind === 'catch') S.flags.catch = true;
  go('nb', hs.kind === 'chat' ? 'chat' : 'sources');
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
  m.q = QUESTIONS.find(x => x.from === 'class' && x.c && x.c === m.cites[0])?.id; log.pop(); log.push(m); if (S.view === 'nb' && S.tab === 'chat' && S.chat === log) { draw(true); bottom('#chat'); }
}

/* ---------- actions ---------- */
const A = {
  back: () => S.view === 'nb' ? go('home') : go('nb', S.view === 'bank' || S.view === 'check' ? S.tab : 'studio'), home: () => go('home'), studio: () => go('nb', 'studio'),
  open: v => go('nb', v), tab: v => go('nb', v), filter: v => { S.filter = v; draw(); }, demo: v => { closeSheet(); toast(v); }, close: closeSheet, account: X.account, invite: X.invite,
  join: () => { S.joined = true; closeSheet(); go('nb', 'sources'); toast('Joined. Five weeks of slides, already here.'); },
  create: X.create, crform: X.crform, ownfile: X.ownfile, clash: X.clash, slide: X.slide, source: X.source, missed: X.missed,
  hot: X.hot, lang: v => { S.lang = v; X.hot(); }, check: () => { closeSheet(); go('check'); }, clock: () => go('clock'), bank: () => go('bank'), night: () => go('night'), group: () => go('group'),
  start: () => startHot(['a1', 'a2', 'a3', 'a4', 't1'].map(qById), 'file'), again: () => startHot(hs.results.filter(r => !r.own && r.q.from !== 'throwback').map(r => r.q), 'file'),
  catch: () => startHot([qById('m1')], 'catch'), hotq: v => startHot([qById(v)], 'chat'), interview: () => startHot(['i1', 'i2', 'i3'].map(qById), 'interview'),
  groupgo: () => { const g = ['g1', 'g2'].map(qById), left = g.filter(q => !S.group[0][GROUP.parts.indexOf(q.part)]); startHot(left.length ? left : g, 'group'); },
  block: v => { const c = cName(v), cost = 2 + Math.round(minsLeft(S.mem, c, day())); startHot([QUESTIONS.find(q => q.from === 'class' && q.c === v)], 'block'); hs.cost = Math.max(cost, 2); },
  next: () => { if (hs.i + 1 < hs.set.length) { hs.i++; openQ(); draw(); speak(); } else finish(); },
  quit: () => { stopMic(); const k = hs.kind; hs = null; k === 'interview' ? go('home') : k === 'group' ? go('group') : k === 'block' ? go('night') : go('nb', k === 'catch' ? 'sources' : k === 'chat' ? 'chat' : 'studio'); },
  sound: () => { sound = !sound; draw(true); speak(); }, typing: () => { hs.typing = !hs.typing; draw(true); $('.ans')?.focus(); bottom('#hot'); }, mic,
  sample: () => { const q = hs.set[hs.i]; answer(q.say[Math.min(hs.said.length, q.say.length - 1)]); },
  copy: v => { navigator.clipboard?.writeText(S.bank.find(b => b.id === v).ex).then(() => toast('Copied'), () => toast('Couldn\'t copy')); },
  jump, theme: () => { const d = document.documentElement; d.dataset.theme = d.dataset.theme === 'dark' ? 'light' : 'dark'; store.set('sl-theme', d.dataset.theme); $('#sheet').hidden ? guide() : X.account(); guide(); },
  reset: () => { stopMic(); S = blank(); hs = null; closeSheet(); draw(); }
};
document.addEventListener('click', e => { if (e.target.id === 'sheet') return closeSheet(); const b = e.target.closest('[data-a]'); if (b) A[b.dataset.a]?.(b.dataset.v); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('mark[data-a]')) { e.preventDefault(); e.target.click(); } });
document.addEventListener('input', e => { if (e.target.id === 'hrs') { S.hours = +e.target.value; draw(true); $('#hrs').focus(); } });
document.addEventListener('change', e => { if (e.target.name === 'pdf' && e.target.files[0]) $('#fn').textContent = e.target.files[0].name; });
document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, d = new FormData(f);
  if (f.dataset.f === 'chat') { const q = d.get('q'); f.reset(); chat(q); }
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
A.askchip = chat;
const fit = () => $('#device').style.setProperty('--z', Math.min(1, (innerHeight - 28) / 844).toFixed(3)); addEventListener('resize', fit); fit();
if (store.get('sl-theme') === 'dark') document.documentElement.dataset.theme = 'dark';
const h = location.hash.slice(1); SCENES.some(s => s.id === h) ? jump(h) : draw();
