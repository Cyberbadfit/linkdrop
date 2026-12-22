import { ArrowUpRight, Github, Instagram } from 'lucide-react';

const contacts = [
  {
    label: 'GitHub',
    href: 'https://github.com/Cyberbadfit',
    icon: Github,
  },
  {
    label: 'Instagram',
    href: 'https://www.instagram.com/cyber_badfit?fqnt=MWVycDN4Z2Zla2JiOA%3D%3D',
    icon: Instagram,
  },
];

export function Footer() {
  return (
    <footer className="border-t border-light-outline-variant bg-light-surface-container-lowest dark:border-dark-outline-variant dark:bg-dark-surface-container-low">
      <div className="mx-auto grid max-w-7xl gap-gutter-xl px-gutter-md py-gutter-xl md:grid-cols-[1fr_auto] md:items-center md:px-gutter-lg">
        <div>
          <p className="font-label text-label-sm uppercase tracking-[0.18em] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Built by
          </p>
          <h2 className="mt-1 font-title text-title-lg font-semibold text-light-on-surface dark:text-dark-on-surface">
            CYBERBADFIT
          </h2>
          <p className="mt-2 max-w-xl font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            LinkDrop · Social Media Downloader for videos, short videos, and photos.
          </p>
        </div>

        <nav aria-label="Connect with the developer" className="flex flex-wrap gap-3">
          {contacts.map(({ label, href, icon: Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex min-h-11 items-center gap-2 rounded-full border border-light-outline-variant bg-light-surface px-4 font-label text-label-sm font-semibold text-light-on-surface transition-colors hover:border-light-primary hover:text-light-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary dark:border-dark-outline-variant dark:bg-dark-surface-container dark:text-dark-on-surface dark:hover:border-dark-primary dark:hover:text-dark-primary dark:focus-visible:outline-dark-primary"
            >
              <Icon aria-hidden="true" size={17} />
              {label}
              <ArrowUpRight aria-hidden="true" className="opacity-60 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" size={14} />
            </a>
          ))}
        </nav>

        <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant md:col-span-2 md:text-right">
          Instagram · TikTok · Facebook · X · Pinterest · RuTube · Likee
        </p>
      </div>
    </footer>
  );
}
