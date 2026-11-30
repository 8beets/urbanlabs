import type { APIRoute, GetStaticPaths } from 'astro';
import { apiResponse, loadApi } from '../../../../../lib/api/load';

export const getStaticPaths = (() =>
  loadApi()
    .centreIds()
    .map((centre) => ({ params: { centre } }))) satisfies GetStaticPaths;

export const GET: APIRoute = ({ params }) =>
  apiResponse(loadApi().centreCourses(params.centre!));
