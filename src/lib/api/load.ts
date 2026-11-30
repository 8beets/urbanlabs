import { catalogContext } from '../catalog/pages';
import type { Snapshot } from '../catalog/types';
import { buildApi, MEDIA_TYPE, type ApiDocument } from './jsonapi';

// Built once per snapshot: every API route of a build reads the same documents.
const apis = new WeakMap<Snapshot, ReturnType<typeof buildApi>>();

export function loadApi(): ReturnType<typeof buildApi> {
  const { snapshot, today } = catalogContext();
  let api = apis.get(snapshot);
  if (!api) apis.set(snapshot, (api = buildApi(snapshot, today)));
  return api;
}

/** A prerendered document; the served Content-Type comes from public/_headers. */
export const apiResponse = (document: ApiDocument) =>
  new Response(JSON.stringify(document), {
    headers: { 'Content-Type': MEDIA_TYPE },
  });
