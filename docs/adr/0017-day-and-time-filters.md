# ADR 0017: Day and time filters read from the published schedule

Status: accepted

## Context

People choose a course by when they are free, but centres publish schedules as free text
("Dimarts d'11.30 a 13 h", "Lunes y miércoles, 19:00 (1 hora)"). D1 stores that text
unchanged and has no normalized sessions. The redesign asks for a day and a time of day
in its search sentence, and shows both on each course card.

## Decision

- `src/lib/courses/sessions.ts` reads weekdays and times from the stored text with fixed
  rules. It runs at build time, like the topic rules (ADR 0009), so improving it needs a
  rebuild and no migration or reimport.
- It never guesses. A day or time it cannot read stays unknown, and a course without a
  readable day or time does not match that filter. An hour that could be morning or
  evening ("de 6 a 8") is unknown. A single-day course takes its weekday from its date.
- The search index carries one number per edition: the parts of the day in which a
  session starts, for each weekday. The parts are morning (before 14:00), afternoon and
  evening (from 19:00). The schedule text stays in the card details (ADR 0013).
- The URL parameters are `day` (1 = Monday to 7) and `time` (`morning`, `afternoon`,
  `evening`). Day and time must match the same session.
- The card shows the weekday and time when the text states one time, and the original
  text whenever it says anything more. The public JSON API is unchanged.

## Consequences

- Filtering by day or time hides courses whose schedule is missing or unreadable. The
  unfiltered search still lists them, and their cards say that the schedule is unknown
  or show its text.
- A new source with an unusual schedule format needs a case in
  `tests/unit/sessions.test.ts`.
