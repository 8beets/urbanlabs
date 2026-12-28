import { parseGeography } from '../locations/geography';
import type { DiscoveryFilters } from '../catalog/types';
import { isAudience, isTopic } from './categories';
import { isDayPart } from './sessions';
import { parsePage } from '../pagination';
import { isStartMonth } from './start-month';

export function parseFilters(params: URLSearchParams): DiscoveryFilters {
  const page = parsePage(params);
  const q = (params.get('q') ?? '').trim();
  const category = (params.get('category') ?? '').trim();
  const centre = params.get('centre') ?? '';
  const cancellation = params.get('cancellation') ?? '';
  if (cancellation !== '' && cancellation !== 'hide' && cancellation !== 'only')
    throw new Error('Invalid cancellation filter');
  if (centre && !/^[a-z0-9-]{1,100}$/.test(centre))
    throw new Error('Invalid centre');
  if (category && !isTopic(category)) throw new Error('Invalid category');
  // Keeps search terms short and bounded; long input is rejected, not truncated.
  if (new TextEncoder().encode(q).length > 40)
    throw new Error('Search too long');
  const maxPrice = params.get('maxPrice') ?? '';
  if (maxPrice && !/^\d{1,4}(\.\d{1,2})?$/.test(maxPrice))
    throw new Error('Invalid price');
  const places = params.get('places') ?? '';
  if (places !== '' && places !== 'available')
    throw new Error('Invalid places filter');
  const archive = params.get('archive') ?? '';
  if (archive !== '' && archive !== '1')
    throw new Error('Invalid archive flag');
  const audience = params.get('audience') ?? '';
  if (audience && !isAudience(audience))
    throw new Error('Invalid audience filter');
  const startMonth = params.get('start') ?? '';
  if (startMonth && !isStartMonth(startMonth))
    throw new Error('Invalid start month');
  const day = params.get('day') ?? '';
  if (day && !/^[1-7]$/.test(day)) throw new Error('Invalid day');
  const time = params.get('time') ?? '';
  if (time && !isDayPart(time)) throw new Error('Invalid time');
  return {
    ...parseGeography(params),
    q,
    category,
    audience: isAudience(audience) ? audience : '',
    centre,
    cancellation,
    page,
    startMonth,
    weekday: Number(day),
    dayPart: isDayPart(time) ? time : '',
    places,
    archive: archive === '1',
    maxPriceCents: maxPrice ? Math.round(Number(maxPrice) * 100) : null,
  };
}
