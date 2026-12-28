import { getISODay } from 'date-fns';
import { foldText } from '../catalog/title-match';
import { parseIsoDate } from '../time/dates';

// Centres publish schedules as free text ("Dimarts d'11.30 a 13 h", "Lunes y miércoles,
// 19:00 (1 hora)"). This reads the weekdays and times that the text states, so courses
// can be filtered by them. It never guesses: a day or time it cannot read stays unknown,
// and an edition without a readable day matches no day or time filter.

/** One weekly session: ISO weekday (1 = Monday) and minutes since midnight. */
export interface Session {
  day: number;
  from: number | null;
  to: number | null;
}

export interface ParsedSchedule {
  sessions: Session[];
  /** The text says something the sessions do not (a venue, "2º sábado de mes"…). */
  extra: boolean;
}

export const DAY_PARTS = ['morning', 'afternoon', 'evening'] as const;
export type DayPart = (typeof DAY_PARTS)[number];
export const isDayPart = (value: string): value is DayPart =>
  (DAY_PARTS as readonly string[]).includes(value);

const AFTERNOON = 14 * 60;
const EVENING = 19 * 60;
// "de 6 a 8" can be morning or evening, so early hours need two digits ("07:00").
const EARLIEST_UNAMBIGUOUS_HOUR = 8;

const DAYS: Record<string, number> = {
  dilluns: 1,
  lunes: 1,
  dimarts: 2,
  martes: 2,
  dimecres: 3,
  miercoles: 3,
  dijous: 4,
  jueves: 4,
  divendres: 5,
  viernes: 5,
  dissabte: 6,
  sabado: 6,
  diumenge: 7,
  domingo: 7,
};
const day = `(?:${Object.keys(DAYS).join('|')})s?`;
const clock = String.raw`(?<![\d.,:/])\d{1,2}(?:[:.]\d{2}(?::\d{2})?)?(?![\d:/]|\.\d)`;
const hours = String.raw`(?:\s*h(?:or[ae]s|rs)?\b\.?)?`;
const TOKENS = new RegExp(
  [
    String.raw`\((?<hours>\d{1,2})\s*h(?:or[ae]s?)?(?:,?\s*(?<minutes>\d{1,2})\s*min)?\)`,
    String.raw`\b(?<first>${day})\s*(?:a|-|–)\s*(?<last>${day})\b`,
    String.raw`\b(?<day>${day})\b`,
    String.raw`(?<from>${clock})${hours}\s*(?:a|-|–|—|fins a|hasta)\s*(?:l[ae]s\s+)?(?<to>${clock})${hours}(?!\s*(?:anys|anos)\b)`,
    String.raw`(?:\bl[ae]s\s+(?<at>${clock})|(?<exact>(?<![\d.,:/])\d{1,2}[:.]\d{2}(?::\d{2})?(?![\d:/]|\.\d))|(?<whole>(?<![\d.,:/])\d{1,2})(?=\s*h(?:or[ae]s)?\b(?!\s*\d+\s*min)))${hours}`,
  ].join('|'),
  'gu',
);
const FILLER =
  /\b(?:de|del|dels|d|a|les|las|los|els|el|i|y|e|h|hores|horas)\b/gu;

const dayNumber = (word: string) =>
  DAYS[word] ?? DAYS[word.replace(/s$/u, '')]!;

function minutes(value: string): number | null {
  const [hour = '', minute = '0'] = value.split(/[:.]/u);
  if (Number(hour) > 23 || Number(minute) > 59) return null;
  if (Number(hour) < EARLIEST_UNAMBIGUOUS_HOUR && !/^0\d$/u.test(hour))
    return null;
  return Number(hour) * 60 + Number(minute);
}

interface Group {
  days: number[];
  times: { from: number | null; to: number | null }[];
}

/**
 * Weekly sessions stated by a schedule text. `onlyDate` is the edition's date when it
 * lasts a single day: its weekday is a fact even if the text gives just an hour.
 */
export function parseSchedule(
  text: string | null,
  onlyDate: string | null = null,
): ParsedSchedule {
  if (!text) return { sessions: [], extra: false };
  const folded = foldText(text);
  const groups: Group[] = [];
  let group: Group = { days: [], times: [] };
  let timesFirst: boolean | null = null;
  const next = () => {
    groups.push(group);
    group = { days: [], times: [] };
  };
  for (const { groups: found = {} } of folded.matchAll(TOKENS)) {
    const word = found.day ?? found.first;
    if (word) {
      timesFirst ??= false;
      if (!timesFirst && group.times.length) next();
      const first = dayNumber(word);
      const last = found.last ? dayNumber(found.last) : first;
      for (let n = first; n <= Math.max(first, last); n++) group.days.push(n);
      continue;
    }
    if (found.hours) {
      const time = group.times.at(-1);
      if (time?.from != null && time.to === null)
        time.to =
          time.from + Number(found.hours) * 60 + Number(found.minutes ?? 0);
      continue;
    }
    const from = found.from ?? found.at ?? found.exact ?? found.whole;
    if (!from) continue;
    timesFirst ??= true;
    if (timesFirst && group.days.length) next();
    group.times.push({
      from: minutes(from),
      to: found.to ? minutes(found.to) : null,
    });
  }
  next();
  const undated = groups.every(({ days }) => !days.length);
  if (undated && onlyDate)
    for (const row of groups) row.days.push(getISODay(parseIsoDate(onlyDate)));
  const all = groups.flatMap(({ days, times }) =>
    days.flatMap((n): Session[] =>
      times.length
        ? times.map((time) => ({ day: n, ...time }))
        : [{ day: n, from: null, to: null }],
    ),
  );
  // "Sábado 11:30. 2º sábado de mes": the second mention adds no session.
  const timed = new Set(
    all.filter((row) => row.from !== null).map((row) => row.day),
  );
  const seen = new Set<string>();
  const sessions = all.filter((row) => {
    const key = `${row.day} ${row.from}`;
    if (seen.has(key) || (row.from === null && timed.has(row.day)))
      return false;
    seen.add(key);
    return true;
  });
  const rest = folded.replace(TOKENS, ' ').replace(FILLER, ' ');
  return {
    sessions,
    extra:
      /[\p{L}\d]/u.test(rest) ||
      groups.length > new Set(sessions.map((row) => row.day)).size,
  };
}

function part(from: number | null): number {
  if (from === null) return 0;
  return from < AFTERNOON ? 1 : from < EVENING ? 2 : 3;
}

interface Scheduled {
  schedule_text: string | null;
  start_date: string | null;
  end_date: string | null;
  sessions_mask?: number;
}

export function editionSchedule(edition: Scheduled): ParsedSchedule {
  return parseSchedule(
    edition.schedule_text,
    edition.start_date === edition.end_date ? edition.start_date : null,
  );
}

/**
 * An edition's sessions packed for the search index: four bits per weekday, one for an
 * unknown time and one per part of the day. 0 when no weekday is known.
 */
export function sessionsMask(edition: Scheduled): number {
  return (
    edition.sessions_mask ??
    editionSchedule(edition).sessions.reduce(
      (mask, row) => mask | (1 << ((row.day - 1) * 4 + part(row.from))),
      0,
    )
  );
}

/** Whether one session is on the given weekday (0 = any) in the given part of the day. */
export function matchesSessions(
  mask: number,
  weekday: number,
  dayPart: DayPart | '',
): boolean {
  const parts = dayPart ? 1 << (DAY_PARTS.indexOf(dayPart) + 1) : 0b1111;
  for (let n = 1; n <= 7; n++)
    if ((!weekday || weekday === n) && (mask >> ((n - 1) * 4)) & parts)
      return true;
  return false;
}
