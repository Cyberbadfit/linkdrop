import { GRID_PLATFORM_ORDER, PLATFORM_SAMPLES, type PlatformId } from '../data/platforms';

interface PlatformsSectionProps {
  activePlatform: PlatformId;
  onSelectPlatform: (id: PlatformId) => void;
}

export function PlatformsSection({
  activePlatform,
  onSelectPlatform,
}: PlatformsSectionProps) {
  return (
    <section
      id="platforms"
      className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-0 lg:py-section flex flex-col gap-gutter-sm lg:gap-gutter-lg scroll-mt-20"
    >
      <div className="flex flex-col gap-gutter-xs max-w-2xl">
        <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
          <span className="lg:hidden">Supported Platforms</span>
          <span className="hidden lg:inline">Supported Platforms &amp; Media Types</span>
        </h2>
        <p className="hidden lg:block font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Each platform card shows a sample response shape for videos, short clips, and photos.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-sm lg:gap-gutter-md items-stretch">
        {GRID_PLATFORM_ORDER.map((id) => {
          const item = PLATFORM_SAMPLES[id];
          const isActive = activePlatform === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectPlatform(id)}
              className={`text-left h-full p-gutter-md lg:p-gutter-lg rounded-md border bg-light-surface-container-lowest dark:bg-dark-surface-container flex flex-col gap-gutter-xs lg:gap-gutter-sm transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary ${
                isActive
                  ? 'border-light-primary dark:border-dark-primary'
                  : 'border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary'
              }`}
            >
              <header className="flex items-center justify-between gap-gutter-sm w-full">
                <h3 className="font-title text-title-md lg:text-title-lg text-light-on-surface dark:text-dark-on-surface">
                  {item.label}
                </h3>
                <span
                  className={`hidden sm:inline-block px-2.5 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap shrink-0 ${
                    item.isHighlight
                      ? 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container'
                      : 'bg-light-surface-container dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  {item.cardTag}
                </span>
              </header>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {item.cardDescription}
                {item.cardDescriptionCode && (
                  <code className="font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface">
                    {item.cardDescriptionCode}
                  </code>
                )}
                {id === 'rutube' && ' playlist, not MP4'}
              </p>
            </button>
          );
        })}

        {/* Likee: stacked card on mobile, full-width spanning banner on tablet/desktop */}
        <article
          className={`md:col-span-2 lg:col-span-3 p-gutter-md lg:p-gutter-lg rounded-md border bg-light-surface-container-lowest dark:bg-dark-surface-container md:bg-light-surface-container-low md:dark:bg-dark-surface-container-low flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-xs sm:gap-gutter-md ${
            activePlatform === 'likee'
              ? 'border-light-primary dark:border-dark-primary'
              : 'border-light-outline-variant dark:border-dark-outline-variant'
          }`}
        >
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex items-center gap-gutter-sm">
              <h3 className="font-title text-title-md lg:text-title-lg text-light-on-surface dark:text-dark-on-surface">
                Likee
              </h3>
              <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-sm whitespace-nowrap shrink-0">
                Short Video
              </span>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              share links{' '}
              <code className="font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface">
                /v/CODE
              </code>
              <span className="hidden sm:inline">
                {' '}
                — shown as a sample direct{' '}
                <code className="font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface">
                  download_url
                </code>{' '}
                in the same unified response.
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelectPlatform('likee')}
            className="inline-flex self-start sm:self-center px-gutter-md py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:bg-light-primary-container dark:hover:bg-dark-primary-container dark:hover:text-dark-on-primary-container transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Test Likee Link
          </button>
        </article>
      </div>
    </section>
  );
}
