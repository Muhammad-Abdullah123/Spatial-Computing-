import { useEffect, useState } from 'react';
import { AppView } from './data/spatialData';
import { TopNav } from './components/TopNav';
import { OverviewSection } from './components/OverviewSection';
import { PlatformLabsSection } from './components/PlatformLabsSection';
import { SpatialLab3D } from './components/SpatialLab3D';
import { InterfacesSection } from './components/InterfacesSection';
import { DevelopersSection } from './components/DevelopersSection';

const VALID_VIEWS: AppView[] = [
  'overview',
  'platform',
  'lab3d',
  'interfaces',
  'developers',
];

function getInitialView(): AppView {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      return 'lab3d';
    }
    const viewParam = params.get('view') as AppView | null;
    if (viewParam && VALID_VIEWS.includes(viewParam)) {
      return viewParam;
    }
    const hash = window.location.hash.replace('#', '') as AppView;
    if (VALID_VIEWS.includes(hash)) {
      return hash;
    }
  } catch {
    // Ignore storage/URL parsing errors
  }
  return 'overview';
}

function getInitialTheme(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem('spatialcore-theme');
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
  } catch {
    // Ignore localStorage restrictions
  }
  return 'dark';
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>(getInitialView);
  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme);

  // Sync .dark class on documentElement + persist preference
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('spatialcore-theme', theme);
    } catch {
      // Ignore storage failures
    }
  }, [theme]);

  // Keyboard shortcut 't' to toggle theme cleanly
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key.toLowerCase() === 't' &&
        !e.metaKey &&
        !e.ctrlKey &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement)
      ) {
        setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Sync URL hash back/forward navigation
  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace('#', '') as AppView;
      if (VALID_VIEWS.includes(hash)) {
        setActiveView(hash);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleNavigate = (nextView: AppView) => {
    setActiveView(nextView);
    try {
      window.history.replaceState(null, '', `#${nextView}`);
    } catch {
      // Ignore history API restrictions
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div
      data-theme={theme}
      data-view={activeView}
      className="min-h-screen flex flex-col bg-slate-50 text-slate-900 transition-colors duration-150 dark:bg-[#090B10] dark:text-slate-100"
    >
      <TopNav activeView={activeView} onNavigate={handleNavigate} />

      <main className="flex-1">
        {activeView === 'overview' && (
          <OverviewSection
            theme={theme}
            onToggleTheme={setTheme}
            onNavigate={handleNavigate}
          />
        )}
        {activeView === 'platform' && (
          <PlatformLabsSection
            theme={theme}
            onToggleTheme={setTheme}
            onNavigate={handleNavigate}
          />
        )}
        {activeView === 'lab3d' && (
          <SpatialLab3D theme={theme} onToggleTheme={setTheme} />
        )}
        {activeView === 'interfaces' && (
          <InterfacesSection theme={theme} onToggleTheme={setTheme} />
        )}
        {activeView === 'developers' && (
          <DevelopersSection theme={theme} onToggleTheme={setTheme} />
        )}
      </main>

      {activeView !== 'lab3d' && (
        <footer className="border-t border-slate-200 bg-white py-8 dark:border-slate-800 dark:bg-[#0D1118]">
          <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-6 text-xs text-slate-600 dark:text-slate-400">
            <div className="flex items-center gap-3">
              <span className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                SpatialCore
              </span>
              <span aria-hidden="true">·</span>
              <span>Spatial Computing Architecture Suite</span>
            </div>

            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => handleNavigate('overview')}
                className="hover:text-slate-900 dark:hover:text-slate-100"
              >
                Overview
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('platform')}
                className="hover:text-slate-900 dark:hover:text-slate-100"
              >
                Platform
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('lab3d')}
                className="hover:text-slate-900 dark:hover:text-slate-100"
              >
                3D Lab
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('interfaces')}
                className="hover:text-slate-900 dark:hover:text-slate-100"
              >
                Interfaces
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('developers')}
                className="hover:text-slate-900 dark:hover:text-slate-100"
              >
                Developers
              </button>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
