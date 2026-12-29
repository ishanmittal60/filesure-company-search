import { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface HeaderProps {
  onResetSearch: () => void;
  totalCount: number;
}

export function Header({ onResetSearch, totalCount }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleBrandClick = () => {
    onResetSearch();
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface">
      <div className="mx-auto flex h-12 max-w-[1360px] items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <a
            href="#search"
            onClick={handleBrandClick}
            className="flex items-center gap-2 rounded-[3px] focus-visible:outline-accent"
          >
            <span
              className="flex h-6 w-6 items-center justify-center rounded-[3px] bg-ink text-white"
              aria-hidden="true"
            >
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
                <rect x="2" y="2.5" width="12" height="2" fill="currentColor" />
                <rect x="2" y="6.8" width="8" height="2" fill="currentColor" />
                <rect x="2" y="11" width="5" height="2" fill="#93C5FD" />
                <path
                  d="M9.5 11.7L11 13.2L14 9.6"
                  stroke="#93C5FD"
                  strokeWidth="1.7"
                  strokeLinecap="square"
                />
              </svg>
            </span>
            <span className="flex items-baseline gap-2">
              <span className="text-[14px] font-semibold tracking-[-0.02em] text-ink">
                FileSure
              </span>
              <span className="hidden font-mono text-[10px] uppercase tracking-[0.06em] text-ink-subtle sm:inline">
                Registry
              </span>
            </span>
          </a>

          <span className="hidden h-3.5 w-px bg-line md:inline-block" aria-hidden="true" />
          <span className="hidden font-mono text-[11px] text-ink-subtle md:inline tabular-nums">
            {totalCount.toLocaleString('en-IN')} sample records · filesure.in
          </span>
        </div>

        <nav aria-label="Primary navigation" className="hidden items-center gap-5 sm:flex">
          <a
            href="#search"
            className="relative py-3 text-[13px] font-medium text-ink transition-colors after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-ink"
          >
            Company Search
          </a>
          <a
            href="#about"
            className="py-3 text-[13px] font-medium text-ink-muted transition-colors hover:text-ink"
          >
            Methodology
          </a>
        </nav>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex h-8 w-8 items-center justify-center rounded-[3px] border border-line text-ink-secondary transition-colors hover:bg-surface-hover hover:text-ink sm:hidden"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className="border-t border-line bg-surface px-4 pb-3 pt-2 sm:hidden"
        >
          <div className="flex flex-col divide-y divide-line">
            <a
              href="#search"
              onClick={() => setMobileOpen(false)}
              className="py-2.5 text-[13px] font-medium text-ink"
            >
              Company Search
            </a>
            <a
              href="#about"
              onClick={() => setMobileOpen(false)}
              className="py-2.5 text-[13px] font-medium text-ink-muted hover:text-ink"
            >
              Methodology
            </a>
          </div>
          <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.04em] text-ink-subtle tabular-nums">
            {totalCount.toLocaleString('en-IN')} fictional records · filesure.in
          </p>
        </nav>
      )}
    </header>
  );
}
