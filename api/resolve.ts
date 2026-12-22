import type { IncomingMessage, ServerResponse } from 'node:http';
import { detectPlatform, type ApiResolvedMedia } from '../src/data/platforms.js';
import { createDownloadToken } from '../lib/download-token.js';

interface ResolveRequest extends IncomingMessage {
  body?: unknown;
}

interface ResolveResponse extends ServerResponse<IncomingMessage> {
  status(code: number): ResolveResponse;
  json(value: unknown): void;
}

const apiHost = process.env.RAPIDAPI_HOST ||
  'instagram-downloader-download-instagram-videos-stories1.p.rapidapi.com';

export default async function handler(request: ResolveRequest, response: ResolveResponse) {
  response.setHeader('Cache-Control', 'no-store');
  if (request.method !== 'POST') return response.status(405).json({ error: 'Use POST to resolve a media link.' });

  const apiKey = process.env.RAPIDAPI_KEY;
  if (!apiKey) return response.status(503).json({ error: 'Media API is not configured on the server.' });

  const rawUrl = request.body && typeof request.body === 'object' && 'url' in request.body &&
    typeof request.body.url === 'string' ? request.body.url.trim() : '';
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(rawUrl);
  } catch {
    return response.status(400).json({ error: 'Enter a valid public media URL.' });
  }
  if (parsedUrl.protocol !== 'https:' || !detectPlatform(parsedUrl.href)) {
    return response.status(400).json({ error: 'Use a public HTTPS link from a supported platform.' });
  }

  try {
    const endpoint = new URL(`https://${apiHost}/fetch`);
    endpoint.searchParams.set('url', parsedUrl.href);
    const upstream = await fetch(endpoint, {
      headers: { accept: 'application/json', 'x-rapidapi-key': apiKey, 'x-rapidapi-host': apiHost },
      signal: AbortSignal.timeout(20_000),
    });
    const payload: unknown = await upstream.json().catch(() => null);
    if (!upstream.ok) {
      const message = payload && typeof payload === 'object' && 'message' in payload && typeof payload.message === 'string'
        ? payload.message
        : 'The media provider could not resolve this link.';
      return response.status(upstream.status === 429 ? 429 : 502).json({ error: message });
    }
    if (!payload || typeof payload !== 'object' || !('download_url' in payload) ||
      typeof payload.download_url !== 'string' || !payload.download_url.startsWith('https://')) {
      return response.status(422).json({ error: 'No downloadable media was found for that public link.' });
    }

    const result = payload as ApiResolvedMedia;
    if (result.ok === false) return response.status(422).json({ error: 'No downloadable media was found for that public link.' });
    const download = createDownloadToken(result.download_url);
    const music = result.music_url ? createDownloadToken(result.music_url) : undefined;
    return response.status(200).json({
      ...result,
      download_proxy_url: `/api/download/${download.token}`,
      music_proxy_url: music ? `/api/download/${music.token}` : undefined,
      items: result.items?.map((item) => ({
        ...item,
        download_proxy_url: `/api/download/${createDownloadToken(item.download_url).token}`,
      })),
    });
  } catch (error) {
    const isTimeout = error instanceof Error && error.name === 'TimeoutError';
    return response.status(isTimeout ? 504 : 502).json({
      error: isTimeout ? 'The media provider took too long to respond. Please try again.' :
        'Could not reach the media provider. Please try again shortly.',
    });
  }
}
