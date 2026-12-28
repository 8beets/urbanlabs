import { m } from '../../paraglide/messages.js';
import { centrePath, courseSearchPath } from '../../i18n/paths';
import { formatLocalDate, categoryLabel, type Locale } from '../../i18n/ui';
import { formatSchedule, weekdayName } from '../../i18n/schedule';
import { editionSchedule } from './sessions';
import { formatCourseTitle } from './title';
import { isTopic } from './categories';
import { escapeHtml } from '../html';
import type { CourseListing } from '../catalog/types';

// One renderer for course cards, used by prerendered pages and by the browser search,
// so both always produce the same markup. Every interpolated value is escaped.

// Drawn by CSS masks (global.css) so each card does not repeat the SVG markup.
export type IconName = 'external';

export function iconHtml(name: IconName): string {
  return `<span class="icon icon-${name}" aria-hidden="true"></span>`;
}

function priceText(course: CourseListing, locale: Locale): string {
  if (course.price_cents === null)
    return course.organizer
      ? m.priceFromOrganizer({ organizer: course.organizer }, { locale })
      : m.unknownPrice({}, { locale });
  if (course.price_cents === 0) return m.freePrice({}, { locale });
  return m.priceAmount({ amount: course.price_cents / 100 }, { locale });
}

const clock = (minutes: number) =>
  `${Math.floor(minutes / 60) % 24}:${String(minutes % 60).padStart(2, '0')}`;

// More weekdays than these do not fit the ticket's stub.
const MAX_STUB_DAYS = 3;

/**
 * The ticket's stub: weekday and time where the source states them plainly. The full
 * schedule text is shown as well whenever it says more than the stub.
 */
function stub(course: CourseListing, locale: Locale) {
  const { sessions, extra } = editionSchedule(course);
  const days = [...new Set(sessions.map((row) => row.day))];
  const times = new Map(sessions.map((row) => [`${row.from}-${row.to}`, row]));
  const time = times.size === 1 ? [...times.values()][0]! : null;
  const fits = days.length > 0 && days.length <= MAX_STUB_DAYS;
  const names = new Intl.ListFormat(locale, { type: 'conjunction' }).format(
    days.map((day) => weekdayName(day, locale)),
  );
  const parts = [
    fits
      ? `<strong>${escapeHtml(names.charAt(0).toLocaleUpperCase(locale) + names.slice(1))}</strong>`
      : '',
    time?.from != null
      ? `<span class="course-hour">${clock(time.from)}</span>`
      : `<span>${escapeHtml(
          course.schedule_text
            ? times.size > 1
              ? m.scheduleSeveral({}, { locale })
              : m.scheduleSee({}, { locale })
            : m.scheduleUnknown({}, { locale }),
        )}</span>`,
    time?.from != null && time.to !== null
      ? `<span>${escapeHtml(m.until({ time: clock(time.to) }, { locale }))}</span>`
      : '',
  ];
  return {
    html: `<div class="course-when">${parts.join('')}</div>`,
    complete: fits && time?.from != null && !extra,
  };
}

/**
 * Markup of one course card. `filterParams` are the active search filters, kept on
 * the category link so it narrows the current search. `city` is a city label, shown
 * as a badge linking to the city's courses where the listing mixes cities (the
 * homepage). A course in an area section (a comarca) shows its municipality there
 * instead, on every listing, since the section name alone does not say where it is.
 */
export function courseCardHtml(
  course: CourseListing,
  locale: Locale,
  filterParams: URLSearchParams = new URLSearchParams(),
  city?: string,
): string {
  const title = course.title_reviewed
    ? course.title
    : formatCourseTitle(course.title, locale);
  const categoryParams = new URLSearchParams(filterParams);
  categoryParams.delete('page');
  if (course.category) categoryParams.set('category', course.category);
  const dates = course.start_date
    ? formatLocalDate(course.start_date, locale) +
      (course.end_date && course.end_date !== course.start_date
        ? ` – ${formatLocalDate(course.end_date, locale)}`
        : '')
    : m.unknownDates({}, { locale });
  // Canonical cards carry a topic id; "altres" and raw categories keep the neutral card.
  const topic =
    course.category && isTopic(course.category) && course.category !== 'altres'
      ? ` data-topic="${course.category}"`
      : '';
  const verifiedOn = course.last_successfully_verified_at.slice(0, 10);
  const place = course.municipality || city;
  const when = stub(course, locale);
  const parts = [
    `<article class="course"${topic} data-live-until="${escapeHtml(course.end_date ?? '9999-12-31')}">`,
    when.html,
    '<div class="course-body">',
    course.is_cancelled === 1
      ? `<p class="cancelled-label">${escapeHtml(m.cancelled({}, { locale }))}</p>`
      : '',
    course.is_sold_out === 1
      ? `<p class="sold-out-label">${escapeHtml(m.soldOut({}, { locale }))}</p>`
      : '',
    course.category || place
      ? [
          '<div class="course-badges">',
          course.category
            ? `<a class="course-category" href="${escapeHtml(`${courseSearchPath(locale, course.city_id)}?${categoryParams}`)}">${escapeHtml(categoryLabel(course.category, locale))}</a>`
            : '',
          place
            ? `<a class="course-city" href="${escapeHtml(courseSearchPath(locale, course.city_id))}">${escapeHtml(place)}</a>`
            : '',
          '</div>',
        ].join('')
      : '',
    `<h3${title !== course.title ? ` title="${escapeHtml(course.title)}"` : ''}>${escapeHtml(title)}</h3>`,
    `<p class="institution"><a href="${escapeHtml(centrePath(locale, course.city_id, course.institution_slug))}">${escapeHtml(course.institution)}</a></p>`,
    `<p class="course-date"><span>${escapeHtml(dates)}</span></p>`,
    course.schedule_text && !when.complete
      ? `<p class="schedule"><span>${escapeHtml(formatSchedule(course.schedule_text, locale))}</span></p>`
      : '',
    '<div class="course-action">',
    !(course.is_cancelled === 1 && course.price_cents === 0)
      ? `<p class="price${course.price_cents === null ? ' price-unknown' : ''}">${escapeHtml(priceText(course, locale))}</p>`
      : '',
    `<a class="source-link" href="${escapeHtml(course.official_url)}">${escapeHtml(m.source({}, { locale }))}${iconHtml('external')}</a>`,
    '</div>',
    // The visible text is a date, so the machine-readable value is one too.
    `<p class="verified">${escapeHtml(m.verified({}, { locale }))} <time datetime="${escapeHtml(verifiedOn)}">${escapeHtml(formatLocalDate(verifiedOn, locale))}</time></p>`,
    '</div></article>',
  ];
  return parts.join('');
}
