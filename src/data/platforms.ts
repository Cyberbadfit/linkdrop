export type PlatformId =
  | 'tiktok'
  | 'instagram'
  | 'facebook'
  | 'x'
  | 'pinterest'
  | 'rutube'
  | 'likee';

export interface ResolvedMediaItem {
  type: 'video' | 'photo' | string;
  download_url: string;
  download_proxy_url?: string;
}

export interface MediaJsonPayload {
  status?: 'ok';
  ok?: boolean;
  id?: string;
  source?: string;
  type?: string;
  platform?: PlatformId;
  media_type?: string;
  watermark?: boolean;
  download_url: string;
  download_proxy_url?: string;
  music_url?: string;
  music_proxy_url?: string;
  format?: string;
  width?: number | null;
  height?: number | null;
  thumbnail_url?: string | null;
  duration?: number | null;
  caption?: string | null;
  items?: ResolvedMediaItem[];
}

export interface PlatformSample {
  id: PlatformId;
  label: string;
  shortLabel: string;
  cardTag: string;
  url: string;
  badge: string;
  format: string;
  title: string;
  meta: string;
  cardDescription: string;
  cardDescriptionCode?: string;
  thumb: string;
  thumbAlt: string;
  dlUrl: string;
  dlLabel: string;
  hasAudio: boolean;
  isHighlight?: boolean;
  isHls?: boolean;
  isResolved?: boolean;
  json: MediaJsonPayload;
}

export interface ApiResolvedMedia {
  ok: boolean;
  id?: string;
  source?: string;
  type?: string;
  download_url: string;
  download_proxy_url?: string;
  music_url?: string;
  music_proxy_url?: string;
  width?: number | null;
  height?: number | null;
  thumbnail_url?: string | null;
  duration?: number | null;
  caption?: string | null;
  items?: ResolvedMediaItem[];
}

export function createResolvedSample(
  platformId: PlatformId,
  inputUrl: string,
  result: ApiResolvedMedia,
): PlatformSample {
  const base = PLATFORM_SAMPLES[platformId];
  const mediaType = result.type || 'media';
  const dimensions = result.width && result.height ? `${result.width}×${result.height} ` : '';
  const format = `${dimensions}${mediaType.toUpperCase()}`;
  const sourceName = result.source || base.label;
  const title = result.caption?.trim() || `${base.label} ${mediaType}${result.id ? ` (${result.id})` : ''}`;

  return {
    ...base,
    url: inputUrl,
    badge: `${sourceName} · ${mediaType}`,
    format,
    title,
    meta: [
      result.width && result.height ? `${result.width} × ${result.height}` : '',
      result.duration ? `${result.duration}s` : '',
      result.id ? `ID ${result.id}` : '',
    ].filter(Boolean).join(' · ') || 'Resolved by the media API.',
    thumb: result.thumbnail_url || base.thumb,
    thumbAlt: `${base.label} media thumbnail${result.caption ? `: ${result.caption}` : ''}`,
    dlUrl: result.download_proxy_url || result.download_url,
    dlLabel: `Download ${mediaType}`,
    hasAudio: Boolean(result.music_url),
    isHls: mediaType.toLowerCase().includes('hls'),
    isResolved: true,
    json: {
      ok: result.ok,
      id: result.id,
      source: result.source,
      type: result.type,
      download_url: result.download_url,
      download_proxy_url: result.download_proxy_url,
      music_url: result.music_url,
      music_proxy_url: result.music_proxy_url,
      width: result.width,
      height: result.height,
      thumbnail_url: result.thumbnail_url,
      duration: result.duration,
      caption: result.caption,
      items: result.items,
    },
  };
}

export const REEL_PREVIEW_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrC_E09SEnki270J_zAtkDuR0TUeKD-v5oArzzK_LWMGjY_t1Ie702THIxZVZD4AqCrjiMasm4V0moaLh_LJnhbc1ZhjkdVKI313pmPrYEt3pPszQ1y1VEupkpyrgGPU_GSRXsaOJ7MQYCDCXztYHocvlExvrH7lP76FHRYhmne-W7vJo5Wupt3JCRBNyxhOel21SROIggAH-H5lRXFZ4fFP4m51p39y75aDeaQY6qXcXTd1co8';

export const PHOTO_PREVIEW_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrBbojrEQIpyaQI5JgM0pbSV093XXiFpHtmF9eCkj-uW9CVESLtxvSfqFoDyUtUqyn_W_mV1ZQlpiL7o1qhioOlZcxxw-GMgyPKhQtzDSdpbnRzIm6DdP_TYL7P9kuQYueTzfUgl2SACc4s-r0ebfAjCmnkWdiXB2QfSV5wW5_aMer132kv1BW44XVztzQVV5M67ell0kFHZxG7hBDQP7GPYa5GwR1F4ng84CnTWMZQD9bbOqwGrTw';

export const PLATFORM_ORDER: PlatformId[] = [
  'tiktok',
  'instagram',
  'facebook',
  'x',
  'pinterest',
  'rutube',
  'likee',
];

export const PLATFORM_SAMPLES: Record<PlatformId, PlatformSample> = {
  tiktok: {
    id: 'tiktok',
    label: 'TikTok',
    shortLabel: 'TikTok',
    cardTag: 'No Watermark',
    url: 'https://www.tiktok.com/@roastcraft/video/7428194021',
    badge: 'TikTok · No Watermark',
    format: '1080×1920 MP4',
    title: 'Morning Pour — Latte Art Short',
    meta: 'Videos without watermark, photo posts, sound in music_url.',
    cardDescription: 'videos without watermark, photo posts, sound in ',
    cardDescriptionCode: 'music_url',
    thumb: REEL_PREVIEW_URL,
    thumbAlt: 'Extracted TikTok short video thumbnail preview of latte art pour',
    dlUrl: 'https://example.com/demo/tt_7428194021_hd.mp4',
    dlLabel: 'Copy sample MP4',
    hasAudio: true,
    isHighlight: true,
    json: {
      status: 'ok',
      platform: 'tiktok',
      media_type: 'video',
      watermark: false,
      download_url: 'https://example.com/demo/tt_7428194021_hd.mp4',
      music_url: 'https://example.com/demo/tt_7428194021_audio.mp3',
      format: 'mp4',
    },
  },
  instagram: {
    id: 'instagram',
    label: 'Instagram',
    shortLabel: 'Instagram',
    cardTag: 'Video + Photo',
    url: 'https://www.instagram.com/reel/C8x9kL2p/',
    badge: 'Instagram · Reel & Carousel',
    format: '1080×1350 MP4 / JPG',
    title: 'Coastal Terrace Architecture',
    meta: 'Posts, reels, carousels, stories, and highlights in download_url.',
    cardDescription: 'posts, reels, carousels, stories, highlights',
    thumb: PHOTO_PREVIEW_URL,
    thumbAlt: 'Extracted Instagram reel and carousel preview of coastal terrace architecture',
    dlUrl: 'https://example.com/demo/ig_C8x9kL2p.mp4',
    dlLabel: 'Copy sample Reel',
    hasAudio: false,
    json: {
      status: 'ok',
      platform: 'instagram',
      media_type: 'reel',
      download_url: 'https://example.com/demo/ig_C8x9kL2p.mp4',
      format: 'mp4',
    },
  },
  facebook: {
    id: 'facebook',
    label: 'Facebook',
    shortLabel: 'Facebook',
    cardTag: 'HD MP4',
    url: 'https://fb.watch/r9Kp2mQx1/',
    badge: 'Facebook · fb.watch',
    format: '1080p MP4',
    title: 'Espresso Extraction Slow-Mo',
    meta: 'Supports Facebook videos, reels, and fb.watch short links.',
    cardDescription: 'videos, reels, ',
    cardDescriptionCode: 'fb.watch',
    thumb: REEL_PREVIEW_URL,
    thumbAlt: 'Extracted Facebook video thumbnail preview',
    dlUrl: 'https://example.com/demo/fb_r9Kp2mQx1.mp4',
    dlLabel: 'Copy sample MP4',
    hasAudio: false,
    json: {
      status: 'ok',
      platform: 'facebook',
      media_type: 'video',
      download_url: 'https://example.com/demo/fb_r9Kp2mQx1.mp4',
      format: 'mp4',
    },
  },
  x: {
    id: 'x',
    label: 'X (Twitter)',
    shortLabel: 'X',
    cardTag: 'Video + GIF',
    url: 'https://x.com/archstudio/status/1849201948',
    badge: 'X (Twitter) · Photo & GIF',
    format: '2048×1536 JPG',
    title: 'Sunlit Minimalist Terrace',
    meta: 'Extracts X (Twitter) videos, animated GIFs, and high-res photos.',
    cardDescription: 'videos, GIFs, photos',
    thumb: PHOTO_PREVIEW_URL,
    thumbAlt: 'Extracted X (Twitter) high-resolution photo preview',
    dlUrl: 'https://example.com/demo/x_1849201948.jpg',
    dlLabel: 'Copy sample Photo',
    hasAudio: false,
    json: {
      status: 'ok',
      platform: 'x',
      media_type: 'photo',
      download_url: 'https://example.com/demo/x_1849201948.jpg',
      format: 'jpg',
    },
  },
  pinterest: {
    id: 'pinterest',
    label: 'Pinterest',
    shortLabel: 'Pinterest',
    cardTag: 'Pins + Video',
    url: 'https://pin.it/4kL9mN2p',
    badge: 'Pinterest · pin.it',
    format: '1200×900 JPG',
    title: 'Ceramic Planters & Cobalt Palette',
    meta: 'Supports standard pins, video and idea pins, and pin.it links.',
    cardDescription: 'pins, video and idea pins, ',
    cardDescriptionCode: 'pin.it',
    thumb: PHOTO_PREVIEW_URL,
    thumbAlt: 'Extracted Pinterest pin thumbnail preview',
    dlUrl: 'https://example.com/demo/pin_4kL9mN2p.jpg',
    dlLabel: 'Copy sample Pin',
    hasAudio: false,
    json: {
      status: 'ok',
      platform: 'pinterest',
      media_type: 'pin',
      download_url: 'https://example.com/demo/pin_4kL9mN2p.jpg',
      format: 'jpg',
    },
  },
  rutube: {
    id: 'rutube',
    label: 'RuTube',
    shortLabel: 'RuTube',
    cardTag: 'HLS .m3u8',
    url: 'https://rutube.ru/video/a8c4e19b201/',
    badge: 'RuTube · HLS Stream',
    format: 'HLS .m3u8',
    title: 'Studio Lighting Breakdown',
    meta: 'Returns HLS .m3u8 playlist URL directly in download_url, not MP4.',
    cardDescription: 'HLS ',
    cardDescriptionCode: '.m3u8',
    thumb: REEL_PREVIEW_URL,
    thumbAlt: 'Extracted RuTube HLS stream video thumbnail preview',
    dlUrl: 'https://example.com/demo/rt_a8c4e19b201/master.m3u8',
    dlLabel: 'Copy sample .m3u8',
    hasAudio: false,
    isHls: true,
    json: {
      status: 'ok',
      platform: 'rutube',
      media_type: 'hls_playlist',
      download_url: 'https://example.com/demo/rt_a8c4e19b201/master.m3u8',
      format: 'm3u8',
    },
  },
  likee: {
    id: 'likee',
    label: 'Likee',
    shortLabel: 'Likee',
    cardTag: 'Short Video',
    url: 'https://l.likee.video/v/K9mP2x',
    badge: 'Likee · /v/CODE',
    format: '720×1280 MP4',
    title: 'Cafe Pour Short Clip',
    meta: 'Resolves Likee share links /v/CODE to direct MP4 download_url.',
    cardDescription: 'share links /v/CODE',
    thumb: REEL_PREVIEW_URL,
    thumbAlt: 'Extracted Likee short clip video thumbnail preview',
    dlUrl: 'https://example.com/demo/lk_K9mP2x.mp4',
    dlLabel: 'Copy sample MP4',
    hasAudio: false,
    json: {
      status: 'ok',
      platform: 'likee',
      media_type: 'video',
      download_url: 'https://example.com/demo/lk_K9mP2x.mp4',
      format: 'mp4',
    },
  },
};

export const GRID_PLATFORM_ORDER: PlatformId[] = [
  'instagram',
  'tiktok',
  'facebook',
  'x',
  'pinterest',
  'rutube',
];

export const MARQUEE_ITEMS: { id: PlatformId; text: string }[] = [
  { id: 'instagram', text: 'Instagram: posts, reels, carousels, stories, highlights' },
  { id: 'tiktok', text: 'TikTok: videos without watermark, photo posts, sound in music_url' },
  { id: 'facebook', text: 'Facebook: videos, reels, fb.watch' },
  { id: 'x', text: 'X (Twitter): videos, GIFs, photos' },
  { id: 'pinterest', text: 'Pinterest: pins, video & idea pins, pin.it' },
  { id: 'rutube', text: 'RuTube: HLS .m3u8 playlist, not MP4' },
  { id: 'likee', text: 'Likee: share links /v/CODE' },
];

export const CAROUSEL_JSON_EXAMPLE: MediaJsonPayload = {
  status: 'ok',
  platform: 'instagram',
  media_type: 'carousel',
  download_url: 'https://example.com/demo/ig_reel_C8x9.mp4',
  items: [
    { type: 'video', download_url: 'https://example.com/demo/ig_1.mp4' },
    { type: 'photo', download_url: 'https://example.com/demo/ig_2.jpg' },
  ],
  format: 'mp4',
};

// Display object without `format` to match the Stitch JSON section verbatim
export const STITCH_CAROUSEL_DISPLAY = {
  status: 'ok',
  platform: 'instagram',
  media_type: 'carousel',
  download_url: 'https://example.com/demo/ig_reel_C8x9.mp4',
  items: [
    { type: 'video', download_url: 'https://example.com/demo/ig_1.mp4' },
    { type: 'photo', download_url: 'https://example.com/demo/ig_2.jpg' },
  ],
};

function sanitizeToken(raw: string, fallback: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 18);
  return cleaned || fallback;
}

export function detectPlatform(rawUrl: string): PlatformId | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  let host = '';
  let pathname = '';
  try {
    const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const parsed = new URL(normalized);
    host = parsed.hostname.toLowerCase();
    pathname = parsed.pathname.toLowerCase();
  } catch {
    return null;
  }

  const isDomain = (domain: string) => host === domain || host.endsWith(`.${domain}`);
  if (isDomain('tiktok.com')) return 'tiktok';
  if (isDomain('instagram.com') || isDomain('instagr.am')) return 'instagram';
  if (isDomain('facebook.com') || isDomain('fb.watch') || isDomain('fb.com'))
    return 'facebook';
  if (isDomain('x.com') || isDomain('twitter.com') || host === 't.co')
    return 'x';
  if (isDomain('pinterest.com') || isDomain('pinterest.ca') || isDomain('pin.it')) return 'pinterest';
  if (isDomain('rutube.ru')) return 'rutube';
  if (isDomain('likee.video')) return 'likee';

  return null;
}

export interface ResolveResult {
  ok: true;
  sample: PlatformSample;
}

export interface ResolveError {
  ok: false;
  message: string;
}

export function resolveMediaUrl(rawUrl: string): ResolveResult | ResolveError {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return {
      ok: false,
      message: 'Please paste a public post, reel, pin, or video URL first.',
    };
  }

  let parsed: URL;
  try {
    const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    parsed = new URL(normalized);
    if (!parsed.hostname.includes('.')) {
      throw new Error('Invalid hostname');
    }
  } catch {
    return {
      ok: false,
      message: 'Enter a valid URL starting with https:// (for example, a TikTok or Instagram link).',
    };
  }

  const platform = detectPlatform(parsed.href);
  if (!platform) {
    return {
      ok: false,
      message:
        'Unsupported link domain. Try Instagram, TikTok, Facebook, X (Twitter), Pinterest, RuTube, or Likee.',
    };
  }

  const base = PLATFORM_SAMPLES[platform];

  // If it matches the exact built-in sample URL, return it verbatim.
  if (parsed.href.replace(/\/$/, '') === base.url.replace(/\/$/, '')) {
    return { ok: true, sample: base };
  }

  const segments = parsed.pathname.split('/').filter(Boolean);
  const lastSegment = segments[segments.length - 1] ?? '';

  if (platform === 'tiktok') {
    const id = sanitizeToken(lastSegment, '7428194021');
    const handle = segments.find((s) => s.startsWith('@')) ?? '';
    const dlUrl = `https://example.com/demo/tt_${id}_hd.mp4`;
    const musicUrl = `https://example.com/demo/tt_${id}_audio.mp3`;
    return {
      ok: true,
      sample: {
        ...base,
        url: parsed.href,
        title: handle ? `TikTok Clip from ${handle}` : `TikTok Video #${id}`,
        dlUrl,
        json: {
          status: 'ok',
          platform: 'tiktok',
          media_type: 'video',
          watermark: false,
          download_url: dlUrl,
          music_url: musicUrl,
          format: 'mp4',
        },
      },
    };
  }

  if (platform === 'instagram') {
    const isStory = parsed.pathname.includes('/stories/');
    const isPost = parsed.pathname.includes('/p/');
    const shortcode = sanitizeToken(lastSegment, 'C8x9kL2p');
    const dlUrl = isPost
      ? `https://example.com/demo/ig_${shortcode}.jpg`
      : `https://example.com/demo/ig_${shortcode}.mp4`;
    return {
      ok: true,
      sample: {
        ...base,
        url: parsed.href,
        badge: isStory ? 'Instagram · Story' : isPost ? 'Instagram · Post & Carousel' : base.badge,
        title: isStory
          ? `Instagram Story (${shortcode})`
          : isPost
            ? `Instagram Carousel (${shortcode})`
            : `Instagram Reel (${shortcode})`,
        dlUrl,
        dlLabel: isPost ? 'Copy sample Post' : 'Copy sample Reel',
        json: isPost
          ? {
              status: 'ok',
              platform: 'instagram',
              media_type: 'carousel',
              download_url: `https://example.com/demo/ig_${shortcode}_1.mp4`,
              items: [
                { type: 'video', download_url: `https://example.com/demo/ig_${shortcode}_1.mp4` },
                { type: 'photo', download_url: `https://example.com/demo/ig_${shortcode}_2.jpg` },
              ],
              format: 'mp4',
            }
          : {
              status: 'ok',
              platform: 'instagram',
              media_type: isStory ? 'story' : 'reel',
              download_url: dlUrl,
              format: 'mp4',
            },
      },
    };
  }

  if (platform === 'facebook') {
    const id = sanitizeToken(lastSegment || parsed.searchParams.get('v') || '', 'r9Kp2mQx1');
    const dlUrl = `https://example.com/demo/fb_${id}.mp4`;
    return {
      ok: true,
      sample: {
        ...base,
        url: parsed.href,
        title: `Facebook Video (${id})`,
        dlUrl,
        json: {
          status: 'ok',
          platform: 'facebook',
          media_type: 'video',
          download_url: dlUrl,
          format: 'mp4',
        },
      },
    };
  }

  if (platform === 'x') {
    const id = sanitizeToken(lastSegment, '1849201948');
    const dlUrl = `https://example.com/demo/x_${id}.jpg`;
    return {
      ok: true,
      sample: {
        ...base,
        url: parsed.href,
        title: `X Post Media (${id})`,
        dlUrl,
        json: {
          status: 'ok',
          platform: 'x',
          media_type: 'photo',
          download_url: dlUrl,
          format: 'jpg',
        },
      },
    };
  }

  if (platform === 'pinterest') {
    const id = sanitizeToken(lastSegment, '4kL9mN2p');
    const dlUrl = `https://example.com/demo/pin_${id}.jpg`;
    return {
      ok: true,
      sample: {
        ...base,
        url: parsed.href,
        title: `Pinterest Pin (${id})`,
        dlUrl,
        json: {
          status: 'ok',
          platform: 'pinterest',
          media_type: 'pin',
          download_url: dlUrl,
          format: 'jpg',
        },
      },
    };
  }

  if (platform === 'rutube') {
    const id = sanitizeToken(lastSegment, 'a8c4e19b201');
    const dlUrl = `https://example.com/demo/rt_${id}/master.m3u8`;
    return {
      ok: true,
      sample: {
        ...base,
        url: parsed.href,
        title: `RuTube Stream (${id})`,
        dlUrl,
        json: {
          status: 'ok',
          platform: 'rutube',
          media_type: 'hls_playlist',
          download_url: dlUrl,
          format: 'm3u8',
        },
      },
    };
  }

  const code = sanitizeToken(lastSegment, 'K9mP2x');
  const dlUrl = `https://example.com/demo/lk_${code}.mp4`;
  return {
    ok: true,
    sample: {
      ...base,
      url: parsed.href,
      title: `Likee Share Clip (${code})`,
      dlUrl,
      json: {
        status: 'ok',
        platform: 'likee',
        media_type: 'video',
        download_url: dlUrl,
        format: 'mp4',
      },
    },
  };
}
