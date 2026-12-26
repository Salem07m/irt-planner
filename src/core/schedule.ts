// The plan plus what the user changed, and the words used to show it.
import { DATA, build, hhmm, stamp, addDays, type Block, type Exam } from './plan.js';
import { T } from './strings.js';

export type Saved = {
  lang: 0 | 1 | 2;
  done: Record<string, 1>;
  moves: Record<string, string>;
  dates: Record<string, { date: string; time: string }>;
  offsets: Record<string, number>;
  chapters: Record<string, string>;
  ticked: Record<string, 1>;
  sprint: number | null;
};

export const EMPTY: Saved = { lang: 0, done: {}, moves: {}, dates: {}, offsets: {}, chapters: {}, ticked: {}, sprint: null };

export function buildSchedule(saved: Pick<Saved, 'dates' | 'offsets' | 'moves'>) {
  const exams: Exam[] = DATA.exams.map((x) => ({ ...x, ...saved.dates[x.id], sure: x.sure || !!saved.dates[x.id] }));
  const days = build({ exams, offsets: saved.offsets });
  const byId = new Map(Object.values(days).flat().map((b) => [b.id, b]));
  // A moved block hands its subject to the catch-up slot.
  for (const [from, to] of Object.entries(saved.moves)) {
    const a = byId.get(from), b = byId.get(to);
    if (a?.type === 'study' && b?.type === 'buffer') {
      Object.assign(b, { type: 'study', subject: a.subject, method: a.method });
      a.movedTo = b;
    }
  }
  return { days, exams, all: [...byId.values()] };
}

export const tr = (lang: number, key: string, vars: Record<string, string | number> = {}) =>
  (T[key]?.[lang] ?? key).replace(/\{(\w)\}/g, (_, v: string) => String(vars[v]));

export function blockName(lang: number, b: Block): string {
  if (b.type === 'study') return tr(lang, b.subject!);
  if (b.type === 'prayer' || b.type === 'meal') return tr(lang, b.label!);
  if (b.type === 'exam') {
    const [s, kind] = b.label!.split(' ');
    return `${tr(lang, s)}: ${tr(lang, kind)}`;
  }
  if (b.type === 'class') return T[b.label!] ? tr(lang, b.label!) : `${tr(lang, 'classOf')} ${b.label}`;
  return tr(lang, b.type);
}

const ALERTED: Block['type'][] = ['study', 'quran', 'sport', 'prayer', 'exam'];

/** Alerts for the next 14 days. Android allows 500 pending alarms per app; this stays well below. */
export function upcomingAlerts(all: Block[], lang: number, from: number) {
  return all
    .filter((b) => ALERTED.includes(b.type) && !b.movedTo && b.start > from && b.start < from + 14 * 864e5)
    .sort((a, b) => a.start - b.start)
    .slice(0, 400)
    .map((b) => ({
      at: b.start,
      title: blockName(lang, b),
      body: `${tr(lang, 'alertStart')}, ${hhmm(b.s)}–${hhmm(b.e)}` + (b.method ? `. ${tr(lang, b.method)}` : ''),
    }));
}

export const today = (now: number) => new Date(now).toISOString().slice(0, 10);
export const clampDate = (d: string) => (d < DATA.start ? DATA.start : d > DATA.end ? DATA.end : d);

export function streak(days: Record<string, Block[]>, done: Saved['done'], now: number) {
  const has = (d: string) => (days[d] ?? []).some((b) => done[b.id]);
  let d = today(now), n = 0;
  if (!has(d)) d = addDays(d, -1);
  while (has(d)) { n++; d = addDays(d, -1); }
  return n;
}

export const duration = (ms: number) => {
  const m = Math.max(0, Math.ceil(ms / 6e4));
  return m >= 60 ? `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}` : `${m} min`;
};

// Month and day names are spelled out here because Android's Intl support varies between phones.
const WEEKDAYS = [
  ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'],
  ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
];
const MONTHS: Record<string, string[]> = { '12': ['December', 'décembre', 'دجنبر'], '01': ['January', 'janvier', 'يناير'] };
export const weekday = (lang: number, d: string) => WEEKDAYS[lang][new Date(stamp(d, 0)).getUTCDay()];
export const longDate = (lang: number, d: string) => `${weekday(lang, d)} ${+d.slice(8)} ${MONTHS[d.slice(5, 7)]?.[lang] ?? d.slice(5, 7)}`;
