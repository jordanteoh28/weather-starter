import { useEffect, useRef, useState } from 'react';
import { THEMES } from '../themes';
import { useTheme } from '../state/theme';

export function ThemeSelector() {
  const { themeId, setThemeId } = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const current = THEMES.find((t) => t.id === themeId) ?? THEMES[0];

  return (
    <div ref={ref} className="absolute right-4 top-4 z-50">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Select theme"
        aria-expanded={open}
        className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-white/80 backdrop-blur-xl transition hover:bg-white/20 hover:text-white"
      >
        <span
          className="h-3 w-3 rounded-full border border-white/30 shadow-sm"
          style={{ background: current.swatch }}
        />
        {current.label}
        <svg
          className={`h-3 w-3 text-white/50 transition-transform ${open ? 'rotate-180' : ''}`}
          viewBox="0 0 12 12"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path d="M2 4l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-40 overflow-hidden rounded-2xl border border-white/15 bg-white/10 shadow-xl shadow-black/30 backdrop-blur-2xl">
          {THEMES.map((theme) => (
            <button
              key={theme.id}
              onClick={() => {
                setThemeId(theme.id);
                setOpen(false);
              }}
              className={`flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm transition hover:bg-white/15 ${
                theme.id === themeId ? 'text-white' : 'text-white/70'
              }`}
            >
              <span
                className="h-3.5 w-3.5 shrink-0 rounded-full border border-white/25"
                style={{ background: theme.swatch }}
              />
              <span className="flex-1">{theme.label}</span>
              {theme.id === themeId && (
                <svg className="h-3 w-3 text-white/70" viewBox="0 0 12 12" fill="currentColor">
                  <path
                    d="M1.5 6.5l3 3 6-6"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
