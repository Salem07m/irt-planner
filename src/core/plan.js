// Schedule engine. All times are Nouakchott time (UTC+0).
// Edit DATA below when exam dates or classes change.
export const DATA = {
  start: '2026-12-26',
  end: '2027-01-18',
  breakEnd: '2027-01-03',
  weights: { IRT34: 15, IRT37: 13, IRT33: 13, IRT35: 11, IRT36: 5, IRT38: 3, IRT32: 3, IRT31: 2, ENG: 2 },
  exams: [
    { id: 'e34', s: 'IRT34', date: '2027-01-04', time: '15:10', kind: 'exam', sure: true },
    { id: 'e37', s: 'IRT37', date: '2027-01-05', time: '15:10', kind: 'exam', sure: true },
    { id: 'd35', s: 'IRT35', date: '2027-01-06', time: '15:10', kind: 'quiz', sure: true },
    { id: 't33', s: 'IRT33', date: '2027-01-08', time: '08:00', kind: 'lab', sure: true },
    { id: 'e33', s: 'IRT33', date: '2027-01-08', time: '09:45', kind: 'exam', sure: true },
    { id: 'e36', s: 'IRT36', date: '2027-01-11', time: '15:10', kind: 'exam', sure: false },
    { id: 'e38', s: 'IRT38', date: '2027-01-12', time: '15:10', kind: 'exam', sure: false },
    { id: 'e35', s: 'IRT35', date: '2027-01-14', time: '15:10', kind: 'exam', sure: false },
    { id: 'p32', s: 'IRT32', date: '2027-01-15', time: '08:00', kind: 'talk', sure: true },
    { id: 'e32', s: 'IRT32', date: '2027-01-18', time: '09:45', kind: 'exam', sure: true }
  ],
  // [period, label] from the "Plan" sheet, weeks S13 to S15
  classes: {
    '2027-01-04': [[1, 'MIL'], [2, 'TD IRT37']],
    '2027-01-06': [[5, 'MIL']],
    '2027-01-07': [[1, 'PIE'], [2, 'TP IRT35'], [3, 'TP IRT35'], [4, 'TD IRT38']],
    '2027-01-11': [[1, 'MIL']],
    '2027-01-12': [[2, 'VISIT'], [3, 'VISIT']],
    '2027-01-13': [[5, 'MIL']],
    '2027-01-14': [[1, 'PIE']],
    '2027-01-18': [[1, 'MIL']]
  },
  periods: { 1: ['08:00', '09:30'], 2: ['09:45', '11:15'], 3: ['11:30', '13:00'], 4: ['15:10', '16:40'], 5: ['17:00', '18:30'] }
};

const DAY = 864e5;
const mins = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const hhmm = n => String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');
const stamp = (date, t) => Date.parse(date + 'T00:00:00Z') + (typeof t === 'number' ? t : mins(t)) * 6e4;
const addDays = (date, n) => new Date(stamp(date, 0) + n * DAY).toISOString().slice(0, 10);

// Approximate prayer times for Nouakchott (Fajr falls before 07:00 and is not listed).
function prayers(date) {
  const lat = 18.08, lng = -15.98, rad = Math.PI / 180;
  const d = stamp(date, 720) / DAY - 10957.5;
  const g = (357.529 + 0.98560028 * d) * rad;
  const q = 280.459 + 0.98564736 * d;
  const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad;
  const e = (23.439 - 3.6e-7 * d) * rad;
  const decl = Math.asin(Math.sin(e) * Math.sin(L));
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)) / rad;
  const eqt = (((q - ra) % 360 + 540) % 360 - 180) / 15;
  const noon = 12 - lng / 15 - eqt;
  const angle = alt => Math.acos((Math.sin(alt) - Math.sin(lat * rad) * Math.sin(decl)) / (Math.cos(lat * rad) * Math.cos(decl))) / rad / 15;
  const asr = angle(Math.atan(1 / (1 + Math.tan(Math.abs(lat * rad - decl)))));
  const set = angle(-0.833 * rad);
  const r = h => Math.ceil(h * 12) * 5; // next 5 minutes
  return { dhuhr: r(noon), asr: r(noon + asr), maghrib: r(noon + set), isha: r(noon + angle(-17 * rad)) };
}

function fixedBlocks(date, opts) {
  const wd = new Date(stamp(date, 0)).getUTCDay(), weekend = wd === 0 || wd === 6;
  const list = [];
  const add = (s, e, type, label) => {
    // Trim against what is already placed, keeping the pieces that remain.
    let parts = [[s, Math.min(e, 1320)]];
    for (const b of list) parts = parts.flatMap(([a, z]) => b.e <= a || b.s >= z ? [[a, z]] : [[a, b.s], [b.e, z]].filter(p => p[1] - p[0] > 0));
    // Your own time keeps every piece around a prayer; other items keep the longest one.
    if (type !== 'busy') parts = parts.sort((x, y) => (y[1] - y[0]) - (x[1] - x[0])).slice(0, 1);
    for (const [a, z] of parts) if (z - a >= 10) list.push({ s: a, e: z, type, label });
  };
  add(420, 450, 'quran');
  for (const [p, label] of DATA.classes[date] || []) add(mins(DATA.periods[p][0]), mins(DATA.periods[p][1]), 'class', label);
  for (const x of opts.exams) if (x.date === date) add(mins(x.time), mins(x.time) + 90, 'exam', x.s + ' ' + x.kind);
  const pt = prayers(date);
  for (const k of ['dhuhr', 'asr', 'maghrib', 'isha']) {
    let at = pt[k] + (opts.offsets[k] || 0);
    // If a class or exam covers the prayer time, place it right after.
    const busy = list.find(b => (b.type === 'class' || b.type === 'exam') && at >= b.s && at < b.e);
    if (busy) at = busy.e;
    add(at, at + (k === 'dhuhr' && wd === 5 ? 60 : 20), 'prayer', k);
  }
  if (weekend) add(900, 1140, 'busy');
  // Sport takes the first free hour from this list.
  const free = (weekend ? [465, 1140] : [1035, 990, 930, 1140, 450]).find(a => list.every(b => b.e <= a || b.s >= a + 60));
  add(free ?? 1140, (free ?? 1140) + 60, 'sport');
  add(810, 840, 'meal', 'lunch');
  add(1215, 1245, 'meal', 'dinner');
  add(1260, 1320, 'buffer');
  return list;
}

function studySlots(fixed) {
  const out = [];
  let cursor = 420;
  for (const b of [...fixed].sort((a, b) => a.s - b.s).concat({ s: 1320, e: 1320 })) {
    let s = Math.ceil(cursor / 5) * 5;
    while (b.s - s >= 35) {
      const gap = b.s - s;
      let len = Math.min(gap, 100);
      if (gap > 100 && gap < 145) len = Math.floor((gap - 10) / 10) * 5;
      out.push({ s, e: s + len, type: 'study' });
      s += len + 10;
    }
    cursor = Math.max(cursor, b.e);
  }
  return out;
}

const METHODS = ['recall', 'practice', 'teach', 'cards', 'map'];

function build(opts = {}) {
  const o = { exams: opts.exams || DATA.exams, offsets: opts.offsets || {} };
  const credit = {}, days = {};
  let prev = null, n = 0;
  for (let date = DATA.start; date <= DATA.end; date = addDays(date, 1)) {
    const fixed = fixedBlocks(date, o);
    const slots = studySlots(fixed);
    const tomorrow = addDays(date, 1);
    let eveTurn = 0;
    for (const slot of slots) {
      const at = stamp(date, slot.s);
      const weight = {};
      for (const [s, w] of Object.entries(DATA.weights)) {
        const mine = o.exams.filter(x => x.s === s);
        const next = mine.map(x => stamp(x.date, x.time)).filter(t => t > at).sort((a, b) => a - b)[0];
        if (mine.length && !next) continue;            // all its exams are over
        if (date <= DATA.breakEnd) weight[s] = w;
        else weight[s] = next ? w / Math.max(1, (next - at) / DAY) : w / 20;
      }
      const total = Object.values(weight).reduce((a, b) => a + b, 0);
      for (const s in weight) credit[s] = (credit[s] || 0) + weight[s] / total;
      // Same day or day before an exam: that subject takes every other block.
      const soon = o.exams.filter(x => (x.date === tomorrow || x.date === date) && stamp(x.date, x.time) > at)
        .sort((a, b) => stamp(a.date, a.time) - stamp(b.date, b.time)).map(x => x.s);
      let pick, method;
      if (soon.length && eveTurn++ % 2 === 0) {
        pick = soon[Math.floor((eveTurn - 1) / 2) % soon.length];
        method = 'past';
      } else {
        pick = Object.keys(weight).filter(s => s !== prev).sort((a, b) => credit[b] - credit[a])[0] || Object.keys(weight)[0];
        method = METHODS[n++ % METHODS.length];
      }
      credit[pick] -= 1;
      prev = pick;
      slot.subject = pick;
      slot.method = method;
    }
    // Holiday mornings are for the closest exams: reorder the day without repeating a subject back to back.
    if (date <= DATA.breakEnd) {
      const due = s => Math.min(...o.exams.filter(x => x.s === s && stamp(x.date, x.time) > stamp(date, 0)).map(x => stamp(x.date, x.time)), stamp(DATA.end, 1440));
      const queue = slots.map(x => [x.subject, x.method]).sort((a, b) => due(a[0]) - due(b[0]));
      let last = null;
      for (const slot of slots) {
        const i = Math.max(0, queue.findIndex(q => q[0] !== last));
        [slot.subject, slot.method] = queue.splice(i, 1)[0];
        last = slot.subject;
      }
      prev = last;
    }
    days[date] = fixed.concat(slots).sort((a, b) => a.s - b.s)
      .map(b => Object.assign(b, { date, id: date + 'T' + hhmm(b.s), start: stamp(date, b.s), end: stamp(date, b.e) }));
  }
  return days;
}

export { build, prayers, hhmm, mins, stamp, addDays };
