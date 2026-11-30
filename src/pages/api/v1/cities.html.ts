import type { APIRoute } from 'astro';
import { apiResponse, loadApi } from '../../../lib/api/load';

export const GET: APIRoute = () => apiResponse(loadApi().cities());
