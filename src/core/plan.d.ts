export type Block = {
  id: string; date: string; s: number; e: number; start: number; end: number;
  type: 'study' | 'class' | 'exam' | 'quran' | 'sport' | 'prayer' | 'meal' | 'busy' | 'buffer';
  label?: string; subject?: string; method?: string; movedTo?: Block;
};
export type Exam = { id: string; s: string; date: string; time: string; kind: string; sure: boolean };
export const DATA: { start: string; end: string; breakEnd: string; weights: Record<string, number>; exams: Exam[] };
export function build(opts?: { exams?: Exam[]; offsets?: Record<string, number> }): Record<string, Block[]>;
export function prayers(date: string): Record<'dhuhr' | 'asr' | 'maghrib' | 'isha', number>;
export function hhmm(minutes: number): string;
export function stamp(date: string, time: number | string): number;
export function addDays(date: string, n: number): string;
