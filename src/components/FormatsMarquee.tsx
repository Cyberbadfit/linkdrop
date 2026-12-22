import {
  Clapperboard,
  Film,
  Images,
  Pin,
  PlaySquare,
  Radio,
  Share2,
} from 'lucide-react';
import { MARQUEE_ITEMS, type PlatformId } from '../data/platforms';

function renderIcon(id: PlatformId) {
  const cls = 'w-4 h-4 text-light-primary dark:text-dark-primary hidden lg:inline-block shrink-0';
  switch (id) {
    case 'instagram':
      return <Images className={cls} aria-hidden="true" />;
    case 'tiktok':
      return <Clapperboard className={cls} aria-hidden="true" />;
    case 'facebook':
      return <PlaySquare className={cls} aria-hidden="true" />;
    case 'x':
      return <Film className={cls} aria-hidden="true" />;
    case 'pinterest':
      return <Pin className={cls} aria-hidden="true" />;
    case 'rutube':
      return <Radio className={cls} aria-hidden="true" />;
    case 'likee':
      return <Share2 className={cls} aria-hidden="true" />;
  }
}

export function FormatsMarquee() {
  return (
    <section
      aria-label="Supported formats ticker"
      className="border-y border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low overflow-hidden py-2.5 lg:py-3 marquee-wrapper"
    >
      <div className="marquee-track flex items-center gap-gutter-lg lg:gap-gutter-xl">
        <div className="flex items-center gap-gutter-lg lg:gap-gutter-xl shrink-0 pr-gutter-lg lg:pr-gutter-xl">
          {MARQUEE_ITEMS.map((item) => (
            <span
              key={`primary-${item.id}`}
              className="inline-flex items-center gap-gutter-xs font-label text-label-sm lg:text-label-lg text-light-on-surface dark:text-dark-on-surface whitespace-nowrap"
            >
              {renderIcon(item.id)}
              {item.text}
            </span>
          ))}
        </div>
        <div
          className="flex items-center gap-gutter-lg lg:gap-gutter-xl shrink-0 pr-gutter-lg lg:pr-gutter-xl"
          aria-hidden="true"
        >
          {MARQUEE_ITEMS.map((item) => (
            <span
              key={`duplicate-${item.id}`}
              className="inline-flex items-center gap-gutter-xs font-label text-label-sm lg:text-label-lg text-light-on-surface dark:text-dark-on-surface whitespace-nowrap"
            >
              {renderIcon(item.id)}
              {item.text}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
