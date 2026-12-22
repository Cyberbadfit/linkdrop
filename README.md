<div align="center">

<img src="docs/linkdrop-motion.svg" alt="LinkDrop — resolve a public social media URL and download the media" width="100%" />

<br />

**One link in. Your media, ready to download.**

Resolve public Instagram, TikTok, Facebook, X, Pinterest, RuTube, and Likee links with one clean interface.

**Live website:** [linkdrop-livid.vercel.app](https://linkdrop-livid.vercel.app/)

<br />

![React](https://img.shields.io/badge/React-19-149eca?style=for-the-badge&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178c6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?style=for-the-badge&logo=vite&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-20a67a?style=for-the-badge)

</div>

<br />

## ✨ What it does

- Resolves public social links through a server-side RapidAPI integration.
- Keeps the RapidAPI key on the server; it is never sent to browser JavaScript.
- Previews the returned media, metadata, and JSON response.
- Streams resolved media and optional soundtracks through short-lived, one-time download links.
- Handles carousels/albums, media dimensions, thumbnails, captions, and provider errors.
- Includes responsive layouts, keyboard accessible controls, and a saved light/dark theme.

## Contact

Built by **CYBERBADFIT**. Connect with the developer on [GitHub](https://github.com/Cyberbadfit) or [Instagram](https://www.instagram.com/cyber_badfit?fqnt=MWVycDN4Z2Zla2JiOA%3D%3D).

## 🚀 Run it locally

### Requirements

- Node.js 20.19+ or 22.12+.
- An active RapidAPI subscription for the downloader API.

### Setup

```bash
git clone https://github.com/YOUR_USERNAME/linkdrop.git
cd linkdrop
npm install
```

Create `.env.local` in the project root:

```dotenv
RAPIDAPI_KEY=your_rapidapi_key
RAPIDAPI_HOST=instagram-downloader-download-instagram-videos-stories1.p.rapidapi.com
PORT=3000
```

Start the app and open [http://localhost:3000](http://localhost:3000):

```bash
npm run dev
```

The `.env.local` file is ignored by Git. Keep the key in a server environment variable and never put it in a `VITE_*` variable or commit it.

For a deployment, add `RAPIDAPI_KEY` and `RAPIDAPI_HOST` in Vercel's private environment-variable settings, then redeploy. Do not add these values to the repository, frontend code, screenshots, or public build settings. Vercel serves the frontend from `dist` and runs the API through the serverless handlers in `api/`. Local development uses the Express server in `server.ts`.

## 🧭 How the request flows

```text
Browser form
    │  POST /api/resolve { url }
    ▼
Express server ── RapidAPI key ──▶ RapidAPI downloader
    │                                  │
    ◀──── normalized JSON + signed media URL ────┘
    │
    ├── React renders the result and metadata
    └── Download link opens the provider's media URL
```

The server validates the URL, applies request timeouts, and returns a readable error for invalid links, provider failures, and rate limits. Each resolved file gets a one-time server token that expires after 15 minutes; the server streams the media as an attachment instead of exposing the provider URL to the browser. API credits are charged by the provider according to its plan. Resolve a post again if a download token expires.

## 📦 API response

The UI preserves the provider response fields, including `download_url`, optional `music_url`, `items`, dimensions, thumbnail, duration, and caption.

```json
{
  "ok": true,
  "id": "DRsmm9UjKfH",
  "source": "instagram.com",
  "type": "video",
  "download_url": "https://…",
  "width": 1080,
  "height": 1920,
  "thumbnail_url": "https://…",
  "duration": 46,
  "caption": "Example caption"
}
```

`type: "album"` responses display their `items`. TikTok soundtrack links are available as `music_url` when the provider returns them. RuTube HLS playlist URLs open as playlists and may need a compatible player.

## 🛠️ Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Express API and Vite development UI on port 3000. |
| `npm run lint` | Check TypeScript types. |
| `npm run build` | Build the production UI into `dist/`. |
| `npm start` | Start the app server. Set `NODE_ENV=production` to serve the production build. |

Production example:

```bash
npm run build
NODE_ENV=production npm start
```

PowerShell:

```powershell
npm run build
$env:NODE_ENV = "production"
npm start
```

## 🔒 Security and privacy

- RapidAPI credentials are read only by the Express server.
- Submitted public post URLs are sent to RapidAPI for resolution.
- Download URLs are returned by the provider and can contain temporary access tokens.
- Do not log or publish provider URLs if they include signed query parameters.
- Follow each platform's terms and download only media you have permission to use.

## 📄 License

MIT. See [LICENSE](LICENSE).
