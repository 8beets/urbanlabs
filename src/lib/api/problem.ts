// Problem Details for HTTP APIs (RFC 9457, https://www.rfc-editor.org/rfc/rfc9457).
// The API's documents are static files; the Worker only sees requests that match no
// file (an unknown path) or that use a method the files do not answer, and answers them
// with a problem document instead of the HTML 404 page.

export const PROBLEM_MEDIA_TYPE = 'application/problem+json';
export const ALLOWED_METHODS = 'GET, HEAD, OPTIONS';

export interface Problem {
  /** "about:blank": the problem is exactly what the HTTP status says (RFC 9457 §4.2.1). */
  type: 'about:blank';
  title: string;
  status: number;
  detail: string;
  instance: string;
}

const TITLES: Record<number, string> = {
  404: 'Not Found',
  405: 'Method Not Allowed',
};

/** The problem for a request to an API path that no static document answered. */
export function apiProblem(method: string, path: string): Problem {
  const status = method === 'GET' || method === 'HEAD' ? 404 : 405;
  return {
    type: 'about:blank',
    title: TITLES[status]!,
    status,
    detail:
      status === 404
        ? 'No API document exists at this path. Start from /api/v1/index.json.'
        : `The API is read-only; use one of: ${ALLOWED_METHODS}.`,
    instance: path,
  };
}

export function problemResponse(problem: Problem, head = false): Response {
  const headers: Record<string, string> = {
    'Content-Type': PROBLEM_MEDIA_TYPE,
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': 'no-store',
  };
  if (problem.status === 405) headers.Allow = ALLOWED_METHODS;
  return new Response(head ? null : JSON.stringify(problem), {
    status: problem.status,
    headers,
  });
}
