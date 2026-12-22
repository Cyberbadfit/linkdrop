import type { FormEvent } from 'react';
import { ArrowDown, Link2, Loader2, X, AlertCircle } from 'lucide-react';
import {
  PLATFORM_ORDER,
  PLATFORM_SAMPLES,
  type PlatformId,
} from '../data/platforms';

interface ExtractorFormProps {
  urlValue: string;
  activePlatform: PlatformId;
  isLoading: boolean;
  errorMessage: string | null;
  onUrlChange: (val: string) => void;
  onSubmit: (e: FormEvent) => void;
  onSelectSample: (platform: PlatformId) => void;
}

export function ExtractorForm({
  urlValue,
  activePlatform,
  isLoading,
  errorMessage,
  onUrlChange,
  onSubmit,
  onSelectSample,
}: ExtractorFormProps) {
  return (
    <form
      id="extractor-form"
      onSubmit={onSubmit}
      noValidate
      className="p-gutter-md rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container flex flex-col gap-gutter-sm lg:gap-gutter-md"
    >
      <label className="flex flex-col gap-gutter-xs w-full">
        <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
          <span className="lg:hidden">Paste public link</span>
          <span className="hidden lg:inline">Public post, reel, pin, or video URL</span>
        </span>
        <div className="flex flex-col sm:flex-row gap-gutter-sm">
          <div className="relative flex items-center flex-1">
            <Link2
              aria-hidden="true"
              className="w-4 h-4 md:w-5 md:h-5 absolute left-3 text-light-on-surface-variant dark:text-dark-on-surface-variant pointer-events-none"
            />
            <input
              id="media-url-input"
              type="url"
              value={urlValue}
              onChange={(e) => onUrlChange(e.target.value)}
              placeholder="Paste Instagram, TikTok, Facebook, X, Pinterest, RuTube, or Likee link..."
              inputMode="url"
              aria-invalid={Boolean(errorMessage)}
              aria-describedby={errorMessage ? 'url-error-message' : undefined}
              className="w-full pl-9 md:pl-10 pr-9 py-2.5 md:py-3 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant font-mono text-mono-sm md:text-mono-md focus:border-light-primary dark:focus:border-dark-primary focus:ring-2 focus:ring-light-primary/20 dark:focus:ring-dark-primary/20 focus:outline-none"
            />
            {urlValue && (
              <button
                type="button"
                onClick={() => onUrlChange('')}
                aria-label="Clear URL input"
                className="absolute right-2.5 p-1 rounded-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-xs sm:gap-gutter-sm px-gutter-md sm:px-gutter-lg py-3 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-primary-container dark:hover:bg-dark-primary-container dark:hover:text-dark-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary disabled:opacity-70 cursor-pointer whitespace-nowrap shrink-0"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <ArrowDown className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{isLoading ? 'Fetching...' : 'Fetch Media'}</span>
          </button>
        </div>
      </label>

      {errorMessage && (
        <div
          id="url-error-message"
          role="alert"
          className="flex items-start gap-gutter-xs px-3 py-2 rounded bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container font-body text-body-md"
        >
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="flex flex-col gap-gutter-xs pt-0.5 lg:pt-0">
        <span className="hidden lg:block font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Try a sample link by platform:
        </span>
        <div
          className="flex flex-wrap gap-gutter-xs"
          role="group"
          aria-label="Sample platform links"
        >
          {PLATFORM_ORDER.map((id) => {
            const sample = PLATFORM_SAMPLES[id];
            const isSelected = activePlatform === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectSample(id)}
                className={`px-2.5 lg:px-3 py-1 rounded-full font-label text-label-sm transition-colors duration-state-change cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary ${
                  isSelected
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary'
                }`}
              >
                <span className="lg:hidden">{sample.shortLabel}</span>
                <span className="hidden lg:inline">{sample.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </form>
  );
}
