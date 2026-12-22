import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { basename } from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import { detectPlatform, type ApiResolvedMedia } from './src/data/platforms';

const app = express();
const projectDir = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(projectDir, '.env.local') });
const port = Number(process.env.PORT || 3000);
const apiHost = process.env.RAPIDAPI_HOST ||
  'instagram-downloader-download-instagram-videos-stories1.p.rapidapi.com';
const apiEndpoint = `https://${apiHost}/fetch`;
const downloads = new Map<string, { url: string; filename: string; expiresAt: number }>();
const DOWNLOAD_TOKEN_TTL_MS = 15 * 60 * 1000;

function registerDownload(rawUrl: string): { proxyUrl: string; fileName: string } {
  const mediaUrl = new URL(rawUrl);
  const token = randomUUID();
  const fileName = basename(mediaUrl.pathname).replace(/[^a-zA-Z0-9._-]/g, '_') || 'linkdrop-media';
  downloads.set(token, { url: mediaUrl.href, filename: fileName, expiresAt: Date.now() + DOWNLOAD_TOKEN_TTL_MS });
  return { proxyUrl: `/api/download/${token}`, fileName };
}

app.disable('x-powered-by');
app.use(express.json({ limit: '8kb' }));

app.get('/api/health', (_request, response) => {
  response.json({ ok: true, configured: Boolean(process.env.RAPIDAPI_KEY) });
});

app.get('/api/download/:token', async (request, response) => {
  const transfer = downloads.get(request.params.token);
  if (!transfer || transfer.expiresAt < Date.now()) {
    downloads.delete(request.params.token);
    response.status(410).json({ error: 'This download link expired. Resolve the post again.' });
    return;
  }

  try {
    const upstream = await fetch(transfer.url, { signal: AbortSignal.timeout(5 * 60_000) });
    if (!upstream.ok || !upstream.body) {
      response.status(502).json({ error: 'The media provider could not deliver this file. Resolve the post again.' });
      return;
    }

    response.setHeader('Content-Type', upstream.headers.get('content-type') || 'application/octet-stream');
    response.setHeader('Content-Disposition', `attachment; filename="${transfer.filename}"`);
    const contentLength = upstream.headers.get('content-length');
    if (contentLength) response.setHeader('Content-Length', contentLength);
    const mediaStream = Readable.fromWeb(upstream.body as unknown as import('node:stream/web').ReadableStream);
    await pipeline(mediaStream, response);
  } catch {
    if (!response.headersSent) {
      response.status(502).json({ error: 'Download failed. Resolve the post again and retry.' });
    } else {
      response.destroy();
    }
  } finally {
    downloads.delete(request.params.token);
  }
});

app.post('/api/resolve', async (request: Request, response: Response) => {
  const apiKey = process.env.RAPIDAPI_KEY;
  if (!apiKey) {
    response.status(503).json({ error: 'Media API is not configured. Add RAPIDAPI_KEY to .env.local.' });
    return;
  }

  const rawUrl = typeof request.body?.url === 'string' ? request.body.url.trim() : '';
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(rawUrl);
  } catch {
    response.status(400).json({ error: 'Enter a valid public media URL.' });
    return;
  }

  if (parsedUrl.protocol !== 'https:' || !detectPlatform(parsedUrl.href)) {
    response.status(400).json({ error: 'Use a public HTTPS link from a supported platform.' });
    return;
  }

  try {
    const endpoint = new URL(apiEndpoint);
    endpoint.searchParams.set('url', parsedUrl.href);
    const upstream = await fetch(endpoint, {
      method: 'GET',
      headers: {
        accept: 'application/json',
        'x-rapidapi-key': apiKey,
        'x-rapidapi-host': apiHost,
      },
      signal: AbortSignal.timeout(20_000),
    });

    const payload: unknown = await upstream.json().catch(() => null);
    if (!upstream.ok) {
      const upstreamMessage =
        payload && typeof payload === 'object' && 'message' in payload && typeof payload.message === 'string'
          ? payload.message
          : 'The media provider could not resolve this link.';
      response.status(upstream.status === 429 ? 429 : 502).json({ error: upstreamMessage });
      return;
    }

  if (payload && typeof payload === 'object' && 'ok' in payload && payload.ok === false) {
    const message = 'message' in payload && typeof payload.message === 'string'
      ? payload.message
      : 'No downloadable media was found for that public link.';
    response.status(422).json({ error: message });
    return;
  }

  if (!payload || typeof payload !== 'object' || !('download_url' in payload) || typeof payload.download_url !== 'string') {
      response.status(502).json({ error: 'The media provider returned an unexpected response.' });
      return;
    }

    const result = payload as ApiResolvedMedia;
    if (result.ok === false || !result.download_url.startsWith('https://')) {
      response.status(422).json({ error: 'No downloadable media was found for that public link.' });
      return;
    }

    const download = registerDownload(result.download_url);
    const soundtrack = result.music_url ? registerDownload(result.music_url) : undefined;
    response.json({
      ...result,
      ok: true,
      download_proxy_url: download.proxyUrl,
      music_proxy_url: soundtrack?.proxyUrl,
      items: result.items?.map((item) => ({
        ...item,
        download_proxy_url: registerDownload(item.download_url).proxyUrl,
      })),
    });
  } catch (error) {
    const isTimeout = error instanceof Error && error.name === 'TimeoutError';
    response.status(isTimeout ? 504 : 502).json({
      error: isTimeout
        ? 'The media provider took too long to respond. Please try again.'
        : 'Could not reach the media provider. Please try again shortly.',
    });
  }
});

if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(projectDir, 'dist')));
  app.get('*', (_request, response) => response.sendFile(path.join(projectDir, 'dist', 'index.html')));
} else {
  const vite = await createViteServer({
    configFile: path.join(projectDir, 'vite.config.ts'),
    server: { middlewareMode: true, hmr: { server: undefined } },
    appType: 'spa',
  });
  app.use(vite.middlewares);
}

app.listen(port, '0.0.0.0', () => {
  console.log(`LinkDrop is ready at http://localhost:${port}`);
});
