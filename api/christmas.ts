// GET /api/christmas  (Authorization: Bearer <token>)  ->  the text in christmas-content.ts
import { authorizedSite } from './_auth.js';
import { christmasContent } from '../christmas-content.js';

export async function GET(request: Request): Promise<Response> {
  if (authorizedSite(request) !== 'christmas') {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return Response.json(christmasContent, { headers: { 'Cache-Control': 'private, no-store' } });
}
