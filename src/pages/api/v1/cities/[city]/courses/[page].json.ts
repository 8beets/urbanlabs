import type { APIRoute, GetStaticPaths } from 'astro';
import { apiResponse, loadApi } from '../../../../../../lib/api/load';

export const getStaticPaths = (() => {
  const api = loadApi();
  return api.cityIds().flatMap((city) =>
    api.coursePages(city).map((page) => ({
      params: { city, page: String(page) },
    })),
  );
}) satisfies GetStaticPaths;

export const GET: APIRoute = ({ params }) =>
  apiResponse(loadApi().cityCourses(params.city!, Number(params.page)));
