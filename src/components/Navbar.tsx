import { useEffect, useState } from 'react';
import { Menu, Phone, X } from 'lucide-react';
import { BUSINESS_INFO, NAV_LINKS } from '../data/danscapesData';
import { BrandMark } from './BrandMark';

interface NavbarProps {
  onQuoteClick: () => void;
}

export function Navbar({ onQuoteClick }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const solidHeader = scrolled || menuOpen;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-200 ${
        solidHeader
          ? 'border-b border-[#DFE4DB] bg-white/95 text-[#2F3527] shadow-[0_1px_12px_rgba(47,53,39,0.06)]'
          : 'border-b border-white/15 bg-[#23281E]/55 text-white'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-5 sm:px-8 lg:h-[72px]">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#home"
          onClick={() => setMenuOpen(false)}
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap focus-visible:rounded-sm"
        >
          <BrandMark variant={solidHeader ? 'dark' : 'light'} size={32} />
          <span
            className={`font-display text-xl font-semibold tracking-tight sm:text-2xl ${
              solidHeader ? 'text-[#2F3527]' : 'text-white'
            }`}
          >
            {BUSINESS_INFO.name}
          </span>
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 lg:flex"
        >
          <a
            href="#home"
            className={`shrink-0 whitespace-nowrap text-sm font-medium transition-colors ${
              solidHeader
                ? 'text-[#404040] hover:text-[#2F3527] hover:underline hover:underline-offset-4'
                : 'text-white/90 hover:text-white hover:underline hover:underline-offset-4'
            }`}
          >
            Home
          </a>
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={`shrink-0 whitespace-nowrap text-sm font-medium transition-colors ${
                solidHeader
                  ? 'text-[#404040] hover:text-[#2F3527] hover:underline hover:underline-offset-4'
                  : 'text-white/90 hover:text-white hover:underline hover:underline-offset-4'
              }`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single Primary Action (Desktop) + Phone & Menu (Mobile) */}
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={onQuoteClick}
            className={`hidden shrink-0 cursor-pointer whitespace-nowrap rounded-sm px-5 py-2.5 text-sm font-semibold transition-colors lg:inline-flex ${
              solidHeader
                ? 'bg-[#353D2D] text-white hover:bg-[#23281E]'
                : 'bg-[#A0AE92] text-[#23281E] hover:bg-[#C0C9B6]'
            }`}
          >
            Request a Quote
          </button>

          {/* Mobile quick phone link + drawer button (>=44px touch targets) */}
          <a
            href={BUSINESS_INFO.phoneHref}
            aria-label={`Call Danscapes on ${BUSINESS_INFO.phoneDisplay}`}
            className={`inline-flex h-11 w-11 items-center justify-center rounded-sm transition-colors lg:hidden ${
              solidHeader
                ? 'bg-[#DFE4DB] text-[#2F3527] hover:bg-[#C0C9B6]'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            <Phone className="h-5 w-5" aria-hidden="true" />
          </a>

          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMenuOpen((prev) => !prev)}
            className={`inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-sm transition-colors lg:hidden ${
              solidHeader
                ? 'text-[#2F3527] hover:bg-[#F6F7F4]'
                : 'text-white hover:bg-white/15'
            }`}
          >
            {menuOpen ? (
              <X className="h-6 w-6" aria-hidden="true" />
            ) : (
              <Menu className="h-6 w-6" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Collapsible mobile menu */}
      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          className="border-t border-[#DFE4DB] bg-white px-5 pb-6 pt-3 text-[#2F3527] shadow-lg lg:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col">
            <a
              href="#home"
              onClick={() => setMenuOpen(false)}
              className="flex min-h-[46px] items-center border-b border-[#DFE4DB]/70 text-base font-medium text-[#2F3527]"
            >
              Home
            </a>
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[46px] items-center border-b border-[#DFE4DB]/70 text-base font-medium text-[#2F3527]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="mt-5 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onQuoteClick();
              }}
              className="flex min-h-[48px] w-full cursor-pointer items-center justify-center rounded-sm bg-[#353D2D] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#23281E]"
            >
              Request a Free Quote
            </button>
            <a
              href={BUSINESS_INFO.phoneHref}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-sm border border-[#6B7A5B] px-5 text-sm font-semibold text-[#2F3527] transition-colors hover:bg-[#F6F7F4]"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              <span>Call {BUSINESS_INFO.phoneDisplay}</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
