import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Zap } from 'lucide-react';
import {
  PLATFORM_SAMPLES,
  resolveMediaUrl,
  createResolvedSample,
  type PlatformId,
  type PlatformSample,
  type ApiResolvedMedia,
} from './data/platforms';
import { Header } from './components/Header';
import { ExtractorForm } from './components/ExtractorForm';
import { MediaPreviewCard } from './components/MediaPreviewCard';
import { FormatsMarquee } from './components/FormatsMarquee';
import { PlatformsSection } from './components/PlatformsSection';
import { JsonShapeSection } from './components/JsonShapeSection';
import { Footer } from './components/Footer';

const THEME_STORAGE_KEY = 'linkdrop-theme';

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  const [activeSample, setActiveSample] = useState<PlatformSample>(PLATFORM_SAMPLES.tiktok);
  const [urlInput, setUrlInput] = useState<string>(PLATFORM_SAMPLES.tiktok.url);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const requestRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [isDark]);

  useEffect(() => {
    return () => {
      requestRef.current?.abort();
    };
  }, []);

  function handleSelectSample(platformId: PlatformId, shouldScrollTop = false) {
    requestRef.current?.abort();
    requestRef.current = null;
    const sample = PLATFORM_SAMPLES[platformId];
    setActiveSample(sample);
    setUrlInput(sample.url);
    setErrorMessage(null);
    setIsLoading(false);

    if (shouldScrollTop) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    requestRef.current?.abort();

    const validation = resolveMediaUrl(urlInput);
    if (!validation.ok) {
      setErrorMessage(validation.message);
      setIsLoading(false);
      return;
    }

    setErrorMessage(null);
    setIsLoading(true);
    const controller = new AbortController();
    requestRef.current = controller;
    try {
      const response = await fetch('/api/resolve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: urlInput.trim() }),
        signal: controller.signal,
      });
      const payload = await response.json() as ApiResolvedMedia & { error?: string };
      if (!response.ok) {
        throw new Error(payload.error || 'Could not resolve this media link.');
      }
      if (!payload.ok || !payload.download_url) {
        throw new Error('The API did not return a downloadable media URL.');
      }
      setActiveSample(createResolvedSample(validation.sample.id, urlInput.trim(), payload));
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      setErrorMessage(error instanceof Error ? error.message : 'Could not resolve this media link.');
    } finally {
      if (requestRef.current === controller) requestRef.current = null;
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body transition-colors duration-state-change ease-state-change">
      <Header isDark={isDark} onToggleTheme={() => setIsDark((prev) => !prev)} />

      <main id="top" className="flex-1 flex flex-col">
        {/* Hero Section: Split 2-column on desktop, stacked with inline marquee on mobile */}
        <section className="w-full max-w-7xl mx-auto px-gutter-md md:px-gutter-lg pt-gutter-lg pb-gutter-lg lg:py-section">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-start">
            {/* Left Column: Copy + URL Extractor */}
            <div className="lg:col-span-6 flex flex-col gap-gutter-md lg:gap-gutter-lg">
              <div className="inline-flex items-center gap-gutter-xs self-start px-3 py-1 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container">
                <Zap className="w-3.5 h-3.5 lg:w-4 lg:h-4" aria-hidden="true" />
                <span className="font-label text-label-sm">
                  <span className="lg:hidden">Videos, Shorts &amp; Photos</span>
                  <span className="hidden lg:inline">
                    Videos, Short Videos, Carousels &amp; Photos
                  </span>
                </span>
              </div>

              <div className="flex flex-col gap-gutter-sm lg:gap-gutter-md">
                <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">
                  Social Media Downloader
                </h1>
                <p className="font-title text-title-md lg:text-title-lg text-light-primary dark:text-dark-primary text-pretty">
                  Instagram, TikTok, Facebook, X (Twitter), Pinterest, RuTube, and Likee in one
                  simple flow
                </p>
                <p className="font-body text-body-md lg:text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose text-pretty">
                  Paste a public link to resolve its media, preview the response, and download the
                  result.
                </p>
              </div>

              <ExtractorForm
                urlValue={urlInput}
                activePlatform={activeSample.id}
                isLoading={isLoading}
                errorMessage={errorMessage}
                onUrlChange={(val) => {
                  setUrlInput(val);
                  if (errorMessage) setErrorMessage(null);
                }}
                onSubmit={handleSubmit}
                onSelectSample={(id) => handleSelectSample(id, false)}
              />
            </div>

            {/* Mobile-only Marquee between Extractor and Result Card (matches Mobile Stitch layout) */}
            <div className="lg:hidden -mx-gutter-md md:-mx-gutter-lg">
              <FormatsMarquee />
            </div>

            {/* Right Column: Live Media Preview & JSON Response */}
            <div className="lg:col-span-6">
              <MediaPreviewCard sample={activeSample} isLoading={isLoading} />
            </div>
          </div>
        </section>

        {/* Desktop-only Marquee below Hero Split (matches Desktop Stitch layout) */}
        <div className="hidden lg:block">
          <FormatsMarquee />
        </div>

        <PlatformsSection
          activePlatform={activeSample.id}
          onSelectPlatform={(id) => handleSelectSample(id, true)}
        />

        <JsonShapeSection
          activeJson={activeSample.json}
          activePlatformLabel={activeSample.shortLabel}
          isResolved={Boolean(activeSample.isResolved)}
        />
      </main>

      <Footer />
    </div>
  );
}
