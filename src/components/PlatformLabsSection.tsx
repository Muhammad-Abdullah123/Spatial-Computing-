import React, { useState } from 'react';
import { Cpu, Eye, Scan, RotateCcw, Moon, Sun, ArrowRight } from 'lucide-react';
import {
  AppView,
  HARDWARE_HOTSPOTS,
  HardwareHotspot,
  SOFTWARE_HOTSPOTS,
} from '../data/spatialData';
import { computeTiltParallax } from '../utils/spatialMath';

interface PlatformLabsSectionProps {
  theme: 'light' | 'dark';
  onToggleTheme: (next: 'light' | 'dark') => void;
  onNavigate: (view: AppView) => void;
}

type LabMode = 'hardware' | 'software';

export const PlatformLabsSection: React.FC<PlatformLabsSectionProps> = ({
  theme,
  onToggleTheme,
  onNavigate,
}) => {
  const [labMode, setLabMode] = useState<LabMode>('hardware');
  const [selectedHotspotId, setSelectedHotspotId] = useState<string>(
    HARDWARE_HOTSPOTS[0].id
  );
  const [scanActive, setScanActive] = useState(false);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });

  const hotspots: HardwareHotspot[] =
    labMode === 'hardware' ? HARDWARE_HOTSPOTS : SOFTWARE_HOTSPOTS;

  const activeHotspot =
    hotspots.find((h) => h.id === selectedHotspotId) ?? hotspots[0];

  const handleModeChange = (nextMode: LabMode) => {
    setLabMode(nextMode);
    setSelectedHotspotId(
      nextMode === 'hardware' ? HARDWARE_HOTSPOTS[0].id : SOFTWARE_HOTSPOTS[0].id
    );
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setTilt(computeTiltParallax(e.clientX, e.clientY, rect, 6));
  };

  return (
    <div className="mx-auto max-w-[1280px] px-6 py-8 md:py-12">
      {/* Section Header + Mode & Theme Switch */}
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-slate-200 pb-6 dark:border-slate-800">
        <div>
          <p className="text-xs font-semibold text-sky-700 dark:text-sky-400">
            Interactive Hardware & Neural Inspection
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 md:text-4xl">
            {labMode === 'hardware'
              ? 'Spatial Unit S-1 Architecture'
              : 'Neural Core Mapping Processor'}
          </h1>
          <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Select any sensor or processor node on the 3D diagram to inspect its latency budget, physical placement, and signal pipeline.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            role="tablist"
            aria-label="Platform subsystem"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-[#11151D]"
          >
            <button
              role="tab"
              type="button"
              aria-selected={labMode === 'hardware'}
              onClick={() => handleModeChange('hardware')}
              className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                labMode === 'hardware'
                  ? 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Hardware Unit</span>
            </button>
            <button
              role="tab"
              type="button"
              aria-selected={labMode === 'software'}
              onClick={() => handleModeChange('software')}
              className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                labMode === 'software'
                  ? 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Neural Core</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => onToggleTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-[#11151D] dark:text-slate-200 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Main Split Inspector */}
      <div className="mt-8 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        {/* Interactive 3D Schematic Stage */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#11151D] lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
              <span>{labMode === 'hardware' ? 'Optical Visor Assembly' : 'Spatial Silicon Package'}</span>
              <span aria-hidden="true">·</span>
              <span>{scanActive ? 'Active Diagnostic Sweep' : 'Interactive Selection'}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setScanActive((prev) => !prev)}
                aria-pressed={scanActive}
                className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                  scanActive
                    ? 'border-sky-600 bg-sky-700 text-white dark:border-sky-500 dark:bg-sky-500 dark:text-slate-950'
                    : 'border-slate-300 bg-slate-50 text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                <Scan className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{scanActive ? 'Stop Scan' : 'Start Diagnostic Scan'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setTilt({ rotateX: 0, rotateY: 0 });
                  setScanActive(false);
                }}
                aria-label="Reset diagram orientation"
                className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Interactive 3D Schematic */}
          <div
            onPointerMove={handlePointerMove}
            onPointerLeave={() => setTilt({ rotateX: 0, rotateY: 0 })}
            className="relative my-6 flex min-h-[340px] items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-100/80 p-6 dark:border-slate-800 dark:bg-[#090B10]"
            style={{ perspective: '1000px' }}
          >
            {/* Subtle Technical Grid */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-40 dark:opacity-25"
              style={{
                backgroundImage:
                  theme === 'dark'
                    ? 'radial-gradient(circle, rgba(56,189,248,0.22) 1px, transparent 1px)'
                    : 'radial-gradient(circle, rgba(15,23,42,0.16) 1px, transparent 1px)',
                backgroundSize: '24px 24px',
              }}
            />

            {/* Tilted Device Geometry */}
            <div
              className="relative flex h-[230px] w-full max-w-[460px] items-center justify-center transition-transform duration-200 ease-out"
              style={{
                transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
              }}
            >
              {labMode === 'hardware' ? (
                /* Sleek Visor Schematic */
                <div
                  className={`relative h-44 w-full max-w-[420px] overflow-hidden rounded-[84px] border-2 transition-colors duration-200 ${
                    scanActive
                      ? 'border-sky-500 bg-sky-500/10 dark:border-sky-400 dark:bg-sky-400/10'
                      : 'border-slate-300 bg-white/80 dark:border-slate-700 dark:bg-slate-900/90'
                  }`}
                >
                  {/* Dual Optical Lenses inside Visor */}
                  <div className="absolute inset-0 flex items-center justify-center gap-10 px-12">
                    <div className="h-24 w-32 rounded-3xl border border-slate-300 bg-gradient-to-br from-slate-200/70 to-sky-200/40 dark:border-slate-700 dark:from-slate-800 dark:to-sky-950/60" />
                    <div className="h-24 w-32 rounded-3xl border border-slate-300 bg-gradient-to-br from-slate-200/70 to-sky-200/40 dark:border-slate-700 dark:from-slate-800 dark:to-sky-950/60" />
                  </div>
                  {/* Nose Bridge Cutout Silhouette */}
                  <div
                    aria-hidden="true"
                    className="absolute bottom-0 left-1/2 h-6 w-14 -translate-x-1/2 rounded-t-full border-t border-x border-slate-300 bg-slate-100 dark:border-slate-700 dark:bg-[#090B10]"
                  />
                  {scanActive && (
                    <div
                      aria-hidden="true"
                      className="animate-scan-sweep absolute inset-x-0 top-0 h-0.5 bg-sky-500 shadow-[0_0_12px_rgba(14,165,233,0.8)]"
                    />
                  )}
                </div>
              ) : (
                /* Neural Core Silicon Package */
                <div
                  className={`relative flex h-52 w-52 items-center justify-center rounded-2xl border-2 transition-colors duration-200 ${
                    scanActive
                      ? 'border-sky-500 bg-sky-500/10 dark:border-sky-400 dark:bg-sky-400/10'
                      : 'border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-900'
                  }`}
                >
                  {/* Copper / Gold Pin Rows */}
                  <div aria-hidden="true" className="absolute -top-3 inset-x-6 flex justify-between">
                    {[0, 1, 2, 3, 4, 5].map((pin) => (
                      <span
                        key={pin}
                        className="h-3 w-2.5 rounded-t-sm bg-slate-400 dark:bg-slate-600"
                      />
                    ))}
                  </div>
                  <div aria-hidden="true" className="absolute -bottom-3 inset-x-6 flex justify-between">
                    {[0, 1, 2, 3, 4, 5].map((pin) => (
                      <span
                        key={pin}
                        className="h-3 w-2.5 rounded-b-sm bg-slate-400 dark:bg-slate-600"
                      />
                    ))}
                  </div>

                  {/* Silicon Die Core */}
                  <div
                    className={`flex h-28 w-28 flex-col items-center justify-center rounded-xl border transition-colors ${
                      scanActive
                        ? 'border-sky-500 bg-sky-600 text-white dark:border-sky-400 dark:bg-sky-500 dark:text-slate-950'
                        : 'border-slate-300 bg-slate-100 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100'
                    }`}
                  >
                    <Cpu className="h-6 w-6" aria-hidden="true" />
                    <span className="mt-1.5 font-mono-nums text-[11px] font-semibold">
                      {scanActive ? 'SLAM ACTIVE' : 'NPU S-1'}
                    </span>
                  </div>

                  {scanActive && (
                    <div
                      aria-hidden="true"
                      className="animate-scan-sweep absolute inset-x-0 top-0 h-0.5 bg-sky-500 shadow-[0_0_12px_rgba(14,165,233,0.8)]"
                    />
                  )}
                </div>
              )}

              {/* Clickable Hotspot Nodes */}
              {hotspots.map((spot, idx) => {
                const isSelected = spot.id === activeHotspot.id;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => setSelectedHotspotId(spot.id)}
                    aria-label={`Inspect ${spot.name}`}
                    aria-pressed={isSelected}
                    style={{ left: `${spot.xPct}%`, top: `${spot.yPct}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border-2 font-mono-nums text-xs font-bold transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                      isSelected
                        ? 'scale-110 border-white bg-sky-600 text-white shadow-md dark:border-slate-950 dark:bg-sky-400 dark:text-slate-950'
                        : 'border-sky-600 bg-white text-sky-700 hover:scale-105 dark:border-sky-400 dark:bg-slate-900 dark:text-sky-300'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Hotspot Quick Selector Buttons */}
          <div className="flex flex-wrap gap-2">
            {hotspots.map((spot, idx) => {
              const isSelected = spot.id === activeHotspot.id;
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => setSelectedHotspotId(spot.id)}
                  className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                    isSelected
                      ? 'border-sky-600 bg-sky-50 text-sky-800 dark:border-sky-500 dark:bg-sky-950/60 dark:text-sky-300'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="font-mono-nums font-semibold">0{idx + 1}.</span>
                  <span>{spot.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Subsystem Detail Inspector */}
        <aside
          aria-label="Selected subsystem specifications"
          className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#11151D] lg:col-span-5 md:p-8"
        >
          <div>
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
              <span className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                {activeHotspot.subsystem}
              </span>
              <span className="font-mono-nums text-xs font-semibold text-slate-700 dark:text-slate-300">
                Latency: {activeHotspot.latency}
              </span>
            </div>

            <h2 className="mt-5 font-display text-2xl font-bold text-slate-900 dark:text-slate-50">
              {activeHotspot.name}
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {activeHotspot.description}
            </p>

            <div className="mt-6 space-y-2.5 border-t border-slate-200 pt-5 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-200">
                Measured Operating Parameters
              </p>
              <ul className="space-y-2">
                {activeHotspot.specs.map((spec) => (
                  <li
                    key={spec}
                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-medium text-slate-800 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-200"
                  >
                    <span className="font-mono-nums">{spec}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-8 border-t border-slate-200 pt-5 dark:border-slate-800">
            <button
              type="button"
              onClick={() => onNavigate('lab3d')}
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              <span>Inspect Live 3D Optics & Core</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};
