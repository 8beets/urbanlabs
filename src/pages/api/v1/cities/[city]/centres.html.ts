import type { APIRoute, GetStaticPaths } from 'astro';
import { apiResponse, loadApi } from '../../../../../lib/api/load';

export const getStaticPaths = (() =>
  loadApi()
    .cityIds()
    .map((city) => ({ params: { city } }))) satisfies GetStaticPaths;

export const GET: APIRoute = ({ params }) =>
  apiResponse(loadApi().cityCentres(params.city!));
