// Memory model, grading without AI, and the night-before planner.
import { CONCEPTS, QUESTIONS, dayOf } from './data.js';
import { PAPERS } from './class.js';

// marks a topic has carried on average in the four past papers
export const worth = id => PAPERS.marks[id].reduce((a, b) => a + b, 0) / PAPERS.years.length;

// Stability in days, set so that recall after 7 days matches Roediger & Karpicke (2006):
// 40% after rereading, 61% after testing yourself.
export const S_READ = 7 / (9 * (1 / .40 - 1)), S_TEST = 7 / (9 * (1 / .61 - 1)), GAIN = S_TEST / S_READ;
export const recall = (days, S) => 1 / (1 + Math.max(days, 0) / (9 * S));

export const freshMemory = () => Object.fromEntries(CONCEPTS.map(c => [c.id, { S: S_READ * .6, last: dayOf(...c.on) + .5, helped: false }]));
export const taught = day => CONCEPTS.filter(c => dayOf(...c.on) + .5 < day);
// an answer that needed hints counts half until it is given unaided
export const strength = (mem, c, day) => recall(day - mem[c.id].last, mem[c.id].S) * (mem[c.id].helped ? .5 : 1);
export const minsLeft = (mem, c, day) => c.mins * (1 - strength(mem, c, day));
export const clock = (mem, day) => taught(day).reduce((s, c) => s + minsLeft(mem, c, day), 0);

export function practise(mem, id, day, onOwn) {
  const m = mem[id]; if (!m) return;
  m.S = onOwn ? m.S * GAIN : Math.max(m.S * 1.1, S_READ);   // with hints it counts as one good read
  m.last = day; m.helped = !onOwn;
}

export const hm = min => { const m = Math.max(0, Math.round(min / 5) * 5); const h = Math.floor(m / 60), r = m % 60; return h ? (r ? `${h} h ${r} min` : `${h} h`) : `${r} min`; };

const norm = s => ' ' + s.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ') + ' ';
export function gradeOffline(q, said) {
  const t = norm(said);
  return { hits: q.pts.map(p => new RegExp(p.k, 'u').test(t)), short: t.trim().split(' ').length < 4 };
}

// Best marks per minute first. Every block starts with a two-minute test.
export function plan(mem, day, budget, done = {}) {
  const all = taught(day).map(c => { const left = minsLeft(mem, c, day); const cost = 2 + Math.round(left); return { c, cost, left, rate: worth(c.id) * (1 - strength(mem, c, day)) / cost }; })
    .filter(b => !done[b.c.id]).sort((a, b) => b.rate - a.rate);
  const go = [], skip = []; let left = budget;
  for (const b of all) if (b.cost <= left) { go.push(b); left -= b.cost; } else skip.push(b);
  return { go, skip, used: budget - left };
}
export const qById = id => QUESTIONS.find(q => q.id === id);
