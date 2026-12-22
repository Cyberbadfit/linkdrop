import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { readDownloadToken } from '../../lib/download-token.js';

interface DownloadRequest extends IncomingMessage {
  query: { token?: string | string[] };
}

export default async function handler(request: DownloadRequest, response: ServerResponse) {
  if (request.method !== 'GET') {
    response.statusCode = 405;
    response.end('Method not allowed');
    return;
  }
  const token = Array.isArray(request.query.token) ? request.query.token[0] : request.query.token;
  const claims = token ? readDownloadToken(token) : null;
  if (!claims) {
    response.statusCode = 410;
    response.setHeader('Content-Type', 'application/json');
    response.end(JSON.stringify({ error: 'This download link expired. Resolve the post again.' }));
    return;
  }

  try {
    const upstream = await fetch(claims.url, { signal: AbortSignal.timeout(5 * 60_000) });
    if (!upstream.ok || !upstream.body) {
      response.statusCode = 502;
      response.end('The media provider could not deliver this file. Resolve the post again.');
      return;
    }
    response.statusCode = 200;
    response.setHeader('Content-Type', upstream.headers.get('content-type') || 'application/octet-stream');
    response.setHeader('Content-Disposition', `attachment; filename="${claims.filename}"`);
    const contentLength = upstream.headers.get('content-length');
    if (contentLength) response.setHeader('Content-Length', contentLength);
    await pipeline(Readable.fromWeb(upstream.body as unknown as import('node:stream/web').ReadableStream), response);
  } catch {
    if (!response.headersSent) {
      response.statusCode = 502;
      response.end('Download failed. Resolve the post again and retry.');
    } else {
      response.destroy();
    }
  }
}
