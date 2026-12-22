import { useEffect, useState } from 'react';
import { Check, CheckCircle2, Copy } from 'lucide-react';
import { STITCH_CAROUSEL_DISPLAY, type MediaJsonPayload } from '../data/platforms';

interface JsonShapeSectionProps {
  activeJson: MediaJsonPayload;
  activePlatformLabel: string;
  isResolved: boolean;
}

export function JsonShapeSection({
  activeJson,
  activePlatformLabel,
  isResolved,
}: JsonShapeSectionProps) {
  const [mode, setMode] = useState<'example' | 'live'>(() => isResolved ? 'live' : 'example');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setMode(isResolved ? 'live' : 'example');
  }, [isResolved]);

  const showingResolvedPayload = mode === 'live' && isResolved;
  const displayedPayload = mode === 'example' ? STITCH_CAROUSEL_DISPLAY : activeJson;
  const jsonText = JSON.stringify(displayedPayload, null, 2);

  async function handleCopy() {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(jsonText);
      } catch {
        // Ignore clipboard errors in sandboxed iframes
      }
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  }

  return (
    <section
      id="json-shape"
      className="border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low py-gutter-xl lg:py-section mt-gutter-lg lg:mt-0 scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
        <div id="workflow" className="lg:col-span-5 flex flex-col gap-gutter-md scroll-mt-24">
          <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
            One JSON shape for every platform
          </h2>
          <p className="font-body text-body-md lg:text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {isResolved
              ? 'Live response from the configured media provider. Download links may expire, so save the media soon.'
              : 'Example response shape. Paste a public link and fetch it to load live media and metadata here.'}
          </p>
          <ul className="flex flex-col gap-gutter-sm">
            <li className="flex items-start gap-gutter-sm">
              <CheckCircle2
                className="w-5 h-5 text-light-primary dark:text-dark-primary mt-0.5 shrink-0"
                aria-hidden="true"
              />
              <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                {isResolved ? 'Direct media URL in ' : 'Example media URL in '}{' '}
                <code className="font-mono text-mono-sm">download_url</code>
              </span>
            </li>
            <li className="flex items-start gap-gutter-sm">
              <CheckCircle2
                className="w-5 h-5 text-light-primary dark:text-dark-primary mt-0.5 shrink-0"
                aria-hidden="true"
              />
              <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                Optional soundtrack URL in{' '}
                <code className="font-mono text-mono-sm">music_url</code>
              </span>
            </li>
            <li className="flex items-start gap-gutter-sm">
              <CheckCircle2
                className="w-5 h-5 text-light-primary dark:text-dark-primary mt-0.5 shrink-0"
                aria-hidden="true"
              />
              <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                Some providers return HLS{' '}
                <code className="font-mono text-mono-sm">.m3u8</code> playlists
              </span>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-7">
          <div className="p-gutter-md lg:p-gutter-lg rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm pb-3 mb-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
              <span className="font-mono text-mono-sm text-light-primary dark:text-dark-primary">
                POST /api/resolve
              </span>
              <div className="flex items-center gap-gutter-sm">
                <div
                  role="tablist"
                  aria-label="JSON example source"
                  className="inline-flex p-0.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'example'}
                    onClick={() => setMode('example')}
                    className={`px-2.5 py-0.5 rounded-full font-label text-label-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      mode === 'example'
                        ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                    }`}
                  >
                    Carousel
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'live'}
                    onClick={() => setMode('live')}
                    className={`px-2.5 py-0.5 rounded-full font-label text-label-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      mode === 'live'
                        ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                    }`}
                  >
                    {activePlatformLabel}
                  </button>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-success text-on-success font-label text-label-sm whitespace-nowrap shrink-0">
                  {showingResolvedPayload ? 'Resolved' : 'Demo data'}
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  aria-label="Copy endpoint JSON"
                  className="p-1.5 rounded-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors cursor-pointer"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-success" aria-hidden="true" />
                  ) : (
                    <Copy className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
            <pre className="font-mono text-mono-sm md:text-mono-md text-light-on-surface dark:text-dark-on-surface overflow-x-auto">
              {jsonText}
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}
