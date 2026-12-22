import { useEffect, useState, type KeyboardEvent } from 'react';
import { Check, Copy, Download, Film, Music, FileJson } from 'lucide-react';
import type { PlatformSample } from '../data/platforms';

interface MediaPreviewCardProps {
  sample: PlatformSample;
  isLoading: boolean;
}

type ResultTab = 'media' | 'json';

export function MediaPreviewCard({ sample, isLoading }: MediaPreviewCardProps) {
  const [activeTab, setActiveTab] = useState<ResultTab>('media');
  const [imgFailed, setImgFailed] = useState(false);
  const [copyJsonState, setCopyJsonState] = useState<'idle' | 'copied'>('idle');
  const [primaryActionState, setPrimaryActionState] = useState<'idle' | 'done'>('idle');
  const [audioActionState, setAudioActionState] = useState<'idle' | 'done'>('idle');
  const [urlCopyState, setUrlCopyState] = useState<'idle' | 'copied'>('idle');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  useEffect(() => {
    setImgFailed(false);
    setPrimaryActionState('idle');
    setAudioActionState('idle');
    setUrlCopyState('idle');
    setStatusNotice(null);
  }, [sample.url, sample.id]);

  const jsonString = JSON.stringify(sample.json, null, 2);

  async function writeClipboard(text: string): Promise<void> {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        // Ignore clipboard permission errors in sandboxed iframes
      }
    }
  }

  function showNotice(msg: string) {
    setStatusNotice(msg);
    window.setTimeout(() => {
      setStatusNotice((prev) => (prev === msg ? null : prev));
    }, 2400);
  }

  async function handleCopyJson() {
    await writeClipboard(jsonString);
    setCopyJsonState('copied');
    showNotice('Copied JSON payload to clipboard.');
    window.setTimeout(() => setCopyJsonState('idle'), 1500);
  }

  async function handleCopyDirectUrl() {
    await writeClipboard(sample.dlUrl);
    setUrlCopyState('copied');
    showNotice('Copied download_url to clipboard.');
    window.setTimeout(() => setUrlCopyState('idle'), 1500);
  }

  async function handlePrimaryAction() {
    await writeClipboard(sample.dlUrl);
    setPrimaryActionState('done');
    if (sample.isHls) {
      showNotice('Copied HLS .m3u8 playlist URL to clipboard.');
    } else {
      showNotice(`Copied the sample ${(sample.json.format || sample.format).toUpperCase()} URL. It is not a real media file.`);
    }
    window.setTimeout(() => setPrimaryActionState('idle'), 1800);
  }

  async function handleAudioAction() {
    const musicUrl = sample.json.music_url;
    if (!musicUrl) return;
    await writeClipboard(musicUrl);
    setAudioActionState('done');
    showNotice('Copied music_url audio track link to clipboard.');
    window.setTimeout(() => setAudioActionState('idle'), 1800);
  }

  function handleSaveJsonFile() {
    const blob = new Blob([jsonString], { type: 'application/json' });
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = `linkdrop-${sample.id}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(objectUrl);
    showNotice(`Saved linkdrop-${sample.id}.json`);
  }

  function handleTabKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      setActiveTab((prev) => (prev === 'media' ? 'json' : 'media'));
    }
  }

  const primaryLabel =
    primaryActionState === 'done'
      ? sample.isHls
        ? 'Copied .m3u8'
        : 'Link Copied'
      : sample.dlLabel;

  return (
    <article
      className={`p-gutter-md lg:p-gutter-lg rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container flex flex-col gap-gutter-sm lg:gap-gutter-md transition-opacity duration-state-change ${
        isLoading ? 'opacity-65' : 'opacity-100'
      }`}
    >
      <header className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm">
          <span className="px-2.5 lg:px-3 py-0.5 lg:py-1 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-label text-label-sm whitespace-nowrap shrink-0">
            {sample.badge}
          </span>
          <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums whitespace-nowrap shrink-0">
            {sample.format}
          </span>
        </div>

        {/* Segmented Tabs: Media vs JSON */}
        <div
          role="tablist"
          aria-label="Result view"
          className="inline-flex p-1 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant"
        >
          <button
            role="tab"
            id="tab-media"
            type="button"
            aria-selected={activeTab === 'media'}
            aria-controls="panel-media"
            tabIndex={activeTab === 'media' ? 0 : -1}
            onClick={() => setActiveTab('media')}
            onKeyDown={handleTabKeyDown}
            className={`px-3 py-1 rounded-full font-label text-label-sm transition-colors duration-state-change cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'media'
                ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            Media
          </button>
          <button
            role="tab"
            id="tab-json"
            type="button"
            aria-selected={activeTab === 'json'}
            aria-controls="panel-json"
            tabIndex={activeTab === 'json' ? 0 : -1}
            onClick={() => setActiveTab('json')}
            onKeyDown={handleTabKeyDown}
            className={`px-3 py-1 rounded-full font-label text-label-sm transition-colors duration-state-change cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'json'
                ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            JSON
          </button>
        </div>
      </header>

      {/* Panel 1: Media Preview */}
      <div
        id="panel-media"
        role="tabpanel"
        aria-labelledby="tab-media"
        tabIndex={0}
        hidden={activeTab !== 'media'}
        className="flex flex-col gap-gutter-sm lg:gap-gutter-md"
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-gutter-sm sm:gap-gutter-md items-center p-0 sm:p-gutter-md rounded-md sm:bg-light-surface-container-low sm:dark:bg-dark-surface-container-low sm:border sm:border-light-outline-variant sm:dark:border-dark-outline-variant">
          <div className="sm:col-span-5">
            {imgFailed ? (
              <div className="w-full h-44 sm:h-48 rounded bg-gradient-to-br from-light-surface-container to-light-surface-variant dark:from-dark-surface-container-high dark:to-dark-surface-variant flex flex-col items-center justify-center gap-2 text-light-on-surface-variant dark:text-dark-on-surface-variant p-4 text-center">
                <Film className="w-8 h-8 text-light-primary dark:text-dark-primary" aria-hidden="true" />
                <span className="font-label text-label-sm">{sample.format}</span>
              </div>
            ) : (
              <img
                src={sample.thumb}
                alt={sample.thumbAlt}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-44 sm:h-48 object-cover rounded"
              />
            )}
          </div>
          <div className="sm:col-span-7 flex flex-col gap-gutter-xs sm:gap-gutter-sm">
            <h2 className="font-title text-title-md sm:text-title-lg text-light-on-surface dark:text-dark-on-surface">
              {sample.title}
            </h2>
            <p className="hidden sm:block font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {sample.meta}
            </p>
            <div className="p-2.5 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex items-start justify-between gap-gutter-xs">
              <div className="min-w-0">
                <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {sample.isResolved ? 'download_url' : 'Sample download_url'}
                </p>
                <p className="font-mono text-mono-sm text-light-primary dark:text-dark-primary break-all">
                  {sample.dlUrl}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyDirectUrl}
                aria-label="Copy download_url"
                className="p-1.5 rounded-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors shrink-0 cursor-pointer"
              >
                {urlCopyState === 'copied' ? (
                  <Check className="w-4 h-4 text-success" aria-hidden="true" />
                ) : (
                  <Copy className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Panel 2: JSON Payload */}
      <div
        id="panel-json"
        role="tabpanel"
        aria-labelledby="tab-json"
        tabIndex={0}
        hidden={activeTab !== 'json'}
        className="flex flex-col gap-gutter-sm"
      >
        <pre className="p-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface overflow-x-auto">
          {jsonString}
        </pre>
      </div>

      {statusNotice && (
        <p
          role="status"
          aria-live="polite"
          className="font-label text-label-sm text-success dark:text-dark-primary"
        >
          {statusNotice}
        </p>
      )}

      <footer className="flex flex-wrap items-center justify-between gap-gutter-sm pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
        <div
          className={
            sample.hasAudio
              ? 'w-full sm:w-auto grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-gutter-sm'
              : 'w-full sm:w-auto flex flex-wrap items-center gap-gutter-sm'
          }
        >
          {sample.isResolved ? (
            <a
              href={sample.dlUrl}
              target="_blank"
              rel="noreferrer"
              download
              className={`${sample.hasAudio ? '' : 'w-full sm:w-auto'} inline-flex items-center justify-center gap-gutter-xs px-3 sm:px-gutter-md py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm sm:text-label-lg transition-colors duration-state-change hover:bg-light-primary-container dark:hover:bg-dark-primary-container dark:hover:text-dark-on-primary-container cursor-pointer whitespace-nowrap shrink-0`}
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>{sample.isHls ? 'Download HLS playlist' : `Download ${sample.json.type || 'media'}`}</span>
            </a>
          ) : (
            <button
              type="button"
              onClick={handlePrimaryAction}
              className={`${sample.hasAudio ? '' : 'w-full sm:w-auto'} inline-flex items-center justify-center gap-gutter-xs px-3 sm:px-gutter-md py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm sm:text-label-lg transition-colors duration-state-change hover:bg-light-primary-container dark:hover:bg-dark-primary-container dark:hover:text-dark-on-primary-container cursor-pointer whitespace-nowrap shrink-0`}
            >
              {primaryActionState === 'done' ? (
                <Check className="w-4 h-4" aria-hidden="true" />
              ) : sample.isHls ? (
                <Copy className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Download className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{primaryLabel}</span>
            </button>
          )}

          {sample.hasAudio && sample.json.music_url && (
            sample.isResolved ? (
              <a
                href={sample.json.music_proxy_url || sample.json.music_url}
                target="_blank"
                rel="noreferrer"
                download
                className="inline-flex items-center justify-center gap-gutter-xs px-3 sm:px-gutter-md py-2.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-label text-label-sm sm:text-label-lg transition-colors duration-state-change hover:border-light-primary dark:hover:border-dark-primary cursor-pointer whitespace-nowrap shrink-0"
              >
                <Music className="w-4 h-4" aria-hidden="true" />
                <span>Download soundtrack</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={handleAudioAction}
                className="inline-flex items-center justify-center gap-gutter-xs px-3 sm:px-gutter-md py-2.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-label text-label-sm sm:text-label-lg transition-colors duration-state-change hover:border-light-primary dark:hover:border-dark-primary cursor-pointer whitespace-nowrap shrink-0"
              >
                {audioActionState === 'done' ? (
                  <Check className="w-4 h-4 text-success" aria-hidden="true" />
                ) : (
                  <Music className="w-4 h-4" aria-hidden="true" />
                )}
                <span className="sm:hidden">
                  {audioActionState === 'done' ? 'Copied' : 'music_url'}
                </span>
                <span className="hidden sm:inline">
                  {audioActionState === 'done' ? 'Sample URL Copied' : 'Copy sample music_url'}
                </span>
              </button>
            )
          )}
        </div>

        <div className="hidden sm:flex items-center gap-gutter-xs">
          <button
            type="button"
            onClick={handleSaveJsonFile}
            title="Download JSON response file"
            className="inline-flex items-center justify-center gap-gutter-xs px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-label-sm hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <FileJson className="w-4 h-4" aria-hidden="true" />
            <span>Save</span>
          </button>
          <button
            type="button"
            onClick={handleCopyJson}
            className="inline-flex items-center justify-center gap-gutter-xs px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-label-sm hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {copyJsonState === 'copied' ? (
              <Check className="w-4 h-4 text-success" aria-hidden="true" />
            ) : (
              <Copy className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{copyJsonState === 'copied' ? 'Copied!' : 'Copy JSON'}</span>
          </button>
        </div>
      </footer>
    </article>
  );
}
