import type { APIRoute } from 'astro';
import { apiResponse, loadApi } from '../../../lib/api/load';

// The API's entry point: /api/v1/index.json (docs/api.md).
export const GET: APIRoute = () => apiResponse(loadApi().entry());
