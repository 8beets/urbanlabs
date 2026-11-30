import type { APIRoute } from 'astro';
import { apiProblem, problemResponse } from '../../lib/api/problem';

// Runs on the Worker for /api/ requests that match no static document (docs/api.md):
// an unknown path, or a method other than GET and HEAD. Answers with Problem Details
// (RFC 9457) instead of the HTML 404 page, and CORS preflights with 204.
export const prerender = false;

export const ALL: APIRoute = ({ request, url }) => {
  if (request.method === 'OPTIONS')
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
        'Access-Control-Allow-Headers': 'Accept',
        'Access-Control-Max-Age': '86400',
      },
    });
  return problemResponse(
    apiProblem(request.method, url.pathname),
    request.method === 'HEAD',
  );
};
