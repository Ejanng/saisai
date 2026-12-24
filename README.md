# Merry Christmas Saisai 🎄

React + TypeScript (Vite) site with a tiny backend (Vercel serverless functions in `/api`).

## Run locally
```bash
npm install
npm run dev        # http://localhost:5173
```
Settings live in `.env.local` (copy from `.env.example`):
- `CHRISTMAS_PIN`: the 4-digit PIN that opens the Christmas page
- `BIRTHDAY_PIN`: optional, opens the birthday page. Leave it out to keep that page off.
- `SESSION_SECRET`: any random string
- `PHOTOS_API_URL`: your GitHub-hosted photo JSON. If you leave it empty, placeholder photos are shown.

The Christmas text is in `christmas-content.ts`. The name and the birthday text are in `src/config.ts`.

## Photo API (GitHub)
Photos live in the sibling folder `../private-image/`, meant to be its own GitHub Pages repo; see its README.

`PHOTOS_API_URL` can point at any of these:
1. **GitHub Pages / raw JSON** (recommended), e.g. `https://<user>.github.io/<repo>/photos.json`
   ```json
   { "main": "main.jpg", "photos": ["1.jpg", "2.jpg", "3.jpg"], "message": "optional, overrides config.ts" }
   ```
   Relative paths are resolved against the JSON's URL.
2. A JSON array of image URLs. The first one is used as the main photo.
3. The GitHub contents API: `https://api.github.com/repos/<user>/<repo>/contents/<folder>`.
   A file named `main.*` is used as the main photo.

Photos are only served after the right PIN is entered (`/api/photos` checks the token).

## Deploy to Vercel (later)
1. Push this folder to GitHub and import it in Vercel. It is detected as a Vite project.
2. Under Project → Settings → Environment Variables, add `CHRISTMAS_PIN`, `SESSION_SECRET` and `PHOTOS_API_URL`.
3. Deploy. The files in `/api/*.ts` become serverless functions automatically.

## Structure
```
api/verify-pin.ts   POST: checks the PIN and returns a signed token
api/photos.ts       GET: returns the photos from GitHub (needs the token)
src/components/
  PinGate.tsx       4-digit PIN keypad (also works with the keyboard)
  Book.tsx          book that flips open: her photo on the left, message on the right
  PhotoRope.tsx     photos hanging on a bunting rope, gently swinging
  FadingBackground  photos fading in and out behind everything
  Pet.tsx           the streak pet with a speech bubble
vite.config.ts      includes a dev bridge so /api works under `npm run dev`
```
