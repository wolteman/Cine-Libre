import { Search } from 'lucide-react';
import type { NavSection } from '../types/media';

interface NavbarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  onOpenSearch: () => void;
  isScrolled: boolean;
}

const NAV_ITEMS: { id: NavSection; label: string }[] = [
  { id: 'inicio', label: 'Inicio' },
  { id: 'peliculas', label: 'Películas' },
  { id: 'series', label: 'Series' },
  { id: 'estrenos', label: 'Estrenos' },
  { id: 'milista', label: 'Mi Lista' },
];

export function Navbar({
  activeSection,
  onSelectSection,
  onOpenSearch,
  isScrolled,
}: NavbarProps) {
  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-200 ${
        isScrolled
          ? 'bg-[#07070A]/95 backdrop-blur-md border-b border-white/[0.08]'
          : 'bg-gradient-to-b from-[#07070A]/90 via-[#07070A]/55 to-transparent'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onSelectSection('inicio')}
          className="font-display text-2xl font-extrabold tracking-tight text-white hover:text-[#FF4D29] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D29] rounded"
        >
          LibreTV
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Navegación principal"
          className="flex items-center gap-4 sm:gap-7 overflow-x-auto no-scrollbar"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                className={`relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D29] rounded ${
                  isActive
                    ? 'text-white'
                    : 'text-[#A1A1AA] hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 inset-x-0 h-[2px] bg-[#FF4D29]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/[0.08] hover:bg-white/[0.15] border border-white/[0.12] text-sm font-medium text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D29]"
          >
            <Search className="w-4 h-4 text-[#FF4D29]" aria-hidden="true" />
            <span className="hidden sm:inline">Buscar</span>
          </button>
        </div>
      </div>
    </header>
  );
}
