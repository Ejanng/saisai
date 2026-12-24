// POST /api/verify-pin  { pin: "MMDD" }  ->  { token, site }
// Runs as a Vercel serverless function (and locally through the Vite dev bridge).
import { hasPins, unlock } from './_auth.js';

export async function POST(request: Request): Promise<Response> {
  if (!hasPins()) {
    return Response.json({ error: 'No PIN is configured on the server' }, { status: 500 });
  }

  let guess = '';
  try {
    const body = (await request.json()) as { pin?: unknown };
    if (typeof body.pin === 'string') guess = body.pin;
  } catch {
    return Response.json({ error: 'Bad request' }, { status: 400 });
  }

  const result = unlock(guess);
  if (!result) {
    // small delay to make guessing tedious
    await new Promise((r) => setTimeout(r, 600));
    return Response.json({ error: 'Wrong PIN' }, { status: 401 });
  }

  return Response.json(result);
}
