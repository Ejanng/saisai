import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Local stand-in for Vercel's serverless functions: requests to /api/<name>
 * are routed to the exported GET/POST/... handler in api/<name>.ts.
 * On Vercel itself, the /api folder is picked up automatically.
 */
function apiDevBridge(): Plugin {
  return {
    name: 'api-dev-bridge',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/api/')) return next();
        const url = new URL(req.url, `http://${req.headers.host ?? 'localhost'}`);
        const name = url.pathname.slice('/api/'.length).replace(/\/$/, '');
        const file = path.resolve(process.cwd(), 'api', `${name}.ts`);
        if (!name || name.startsWith('_') || !fs.existsSync(file)) return next();

        try {
          const mod = await server.ssrLoadModule(file);
          const method = req.method ?? 'GET';
          const handler = mod[method];
          if (typeof handler !== 'function') {
            res.statusCode = 405;
            return res.end('Method Not Allowed');
          }

          const chunks: Buffer[] = [];
          for await (const chunk of req) chunks.push(chunk as Buffer);
          const headers = new Headers();
          for (const [k, v] of Object.entries(req.headers)) {
            if (Array.isArray(v)) v.forEach((x) => headers.append(k, x));
            else if (v !== undefined) headers.set(k, v);
          }
          const request = new Request(url, {
            method,
            headers,
            body: method === 'GET' || method === 'HEAD' || !chunks.length ? undefined : Buffer.concat(chunks),
          });

          const response: Response = await handler(request);
          res.statusCode = response.status;
          response.headers.forEach((v, k) => res.setHeader(k, v));
          res.end(Buffer.from(await response.arrayBuffer()));
        } catch (err) {
          server.ssrFixStacktrace(err as Error);
          console.error(err);
          res.statusCode = 500;
          res.end('API error');
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  // expose .env / .env.local values (BIRTHDAY_PIN etc.) to the API handlers in dev
  Object.assign(process.env, loadEnv(mode, process.cwd(), ''));
  return { plugins: [react(), tailwindcss(), apiDevBridge()] };
});
