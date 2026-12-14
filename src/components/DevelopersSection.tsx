import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, Moon, Sun } from 'lucide-react';
import { SDK_SPEC_ROWS } from '../data/spatialData';
import { calculateSpatialBudget, OpticalPassMode } from '../utils/spatialMath';

interface DevelopersSectionProps {
  theme: 'light' | 'dark';
  onToggleTheme: (next: 'light' | 'dark') => void;
}

export const DevelopersSection: React.FC<DevelopersSectionProps> = ({
  theme,
  onToggleTheme,
}) => {
  const [refreshRateHz, setRefreshRateHz] = useState<60 | 90 | 120>(90);
  const [meshTrianglesK, setMeshTrianglesK] = useState<number>(220);
  const [opticalPass, setOpticalPass] = useState<OpticalPassMode>('foveated');
  const [audioChannels, setAudioChannels] = useState<number>(16);

  const budget = useMemo(
    () =>
      calculateSpatialBudget({
        refreshRateHz,
        meshTrianglesK,
        opticalPass,
        audioChannels,
      }),
    [refreshRateHz, meshTrianglesK, opticalPass, audioChannels]
  );

  const statusMeta = {
    optimal: {
      label: 'Optimal Headroom',
      icon: CheckCircle2,
      classes:
        'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300',
    },
    elevated: {
      label: 'Elevated Load',
      icon: Info,
      classes:
        'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300',
    },
    critical: {
      label: 'Budget Exceeded',
      icon: AlertTriangle,
      classes:
        'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300',
    },
  }[budget.statusTier];

  const StatusIcon = statusMeta.icon;

  return (
    <div className="mx-auto max-w-[1280px] px-6 py-8 md:py-12">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-slate-200 pb-6 dark:border-slate-800">
        <div>
          <p className="text-xs font-semibold text-sky-700 dark:text-sky-400">
            Developer Architecture Reference
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 md:text-4xl">
            Spatial Frame Budget & SDK Specs
          </h1>
          <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Model optical warp timing, mesh triangle budgets, and acoustic ray workloads before deploying spatial applications.
          </p>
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

      {/* Interactive Frame Budget Calculator */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <section
          aria-labelledby="budget-controls-heading"
          className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#11151D] lg:col-span-6 md:p-8"
        >
          <h2
            id="budget-controls-heading"
            className="font-display text-xl font-bold text-slate-900 dark:text-slate-50"
          >
            Workload Parameters
          </h2>

          <div className="mt-6 space-y-6">
            {/* Refresh Rate */}
            <div>
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Display Refresh Rate
              </span>
              <div
                role="group"
                aria-label="Display refresh rate"
                className="mt-2 inline-flex gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-slate-900"
              >
                {([60, 90, 120] as const).map((hz) => (
                  <button
                    key={hz}
                    type="button"
                    onClick={() => setRefreshRateHz(hz)}
                    aria-pressed={refreshRateHz === hz}
                    className={`font-mono-nums rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      refreshRateHz === hz
                        ? 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                    }`}
                  >
                    {hz} Hz
                  </button>
                ))}
              </div>
            </div>

            {/* Optical Pass */}
            <div>
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Optical Rendering Pass
              </span>
              <div
                role="group"
                aria-label="Optical rendering pass"
                className="mt-2 inline-flex flex-wrap gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-slate-900"
              >
                {(
                  [
                    { id: 'foveated', label: 'Foveated' },
                    { id: 'standard', label: 'Standard' },
                    { id: 'collimated', label: 'Collimated' },
                  ] as { id: OpticalPassMode; label: string }[]
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setOpticalPass(mode.id)}
                    aria-pressed={opticalPass === mode.id}
                    className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      opticalPass === mode.id
                        ? 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Mesh Triangles */}
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                <label htmlFor="mesh-triangles-input">Scene Geometry Density</label>
                <span className="font-mono-nums text-sky-700 dark:text-sky-400">
                  {meshTrianglesK}k triangles
                </span>
              </div>
              <input
                id="mesh-triangles-input"
                type="range"
                min={50}
                max={800}
                step={10}
                value={meshTrianglesK}
                onChange={(e) => setMeshTrianglesK(Number(e.target.value))}
                className="mt-2 h-2 w-full cursor-pointer accent-sky-600 dark:accent-sky-400"
              />
            </div>

            {/* Spatial Audio Channels */}
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                <label htmlFor="audio-channels-input">Ray-Traced Audio Sources</label>
                <span className="font-mono-nums text-sky-700 dark:text-sky-400">
                  {audioChannels} channels
                </span>
              </div>
              <input
                id="audio-channels-input"
                type="range"
                min={4}
                max={64}
                step={4}
                value={audioChannels}
                onChange={(e) => setAudioChannels(Number(e.target.value))}
                className="mt-2 h-2 w-full cursor-pointer accent-sky-600 dark:accent-sky-400"
              />
            </div>
          </div>
        </section>

        {/* Calculated Output Summary */}
        <section
          aria-labelledby="budget-results-heading"
          className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#11151D] lg:col-span-6 md:p-8"
        >
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2
                id="budget-results-heading"
                className="font-display text-xl font-bold text-slate-900 dark:text-slate-50"
              >
                Estimated Pipeline Timing
              </h2>
              <span
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold ${statusMeta.classes}`}
              >
                <StatusIcon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{statusMeta.label}</span>
              </span>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4">
              <div className="rounded-xl bg-slate-100/80 p-4 dark:bg-slate-900/70">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Target Frame Budget
                </span>
                <p className="font-mono-nums mt-1 text-2xl font-bold text-slate-900 dark:text-slate-50">
                  {budget.frameBudgetMs} ms
                </p>
              </div>
              <div className="rounded-xl bg-slate-100/80 p-4 dark:bg-slate-900/70">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Estimated Frame Time
                </span>
                <p className="font-mono-nums mt-1 text-2xl font-bold text-slate-900 dark:text-slate-50">
                  {budget.estimatedRenderMs} ms
                </p>
              </div>
              <div className="rounded-xl bg-slate-100/80 p-4 dark:bg-slate-900/70">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Budget Utilization
                </span>
                <p className="font-mono-nums mt-1 text-2xl font-bold text-sky-700 dark:text-sky-400">
                  {budget.utilizationPct}%
                </p>
              </div>
              <div className="rounded-xl bg-slate-100/80 p-4 dark:bg-slate-900/70">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Motion-to-Photon
                </span>
                <p className="font-mono-nums mt-1 text-2xl font-bold text-slate-900 dark:text-slate-50">
                  {budget.motionToPhotonMs} ms
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-xl bg-slate-100/80 p-4 dark:bg-slate-900/70">
            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Engineering Guidance
            </p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              {budget.recommendation}
            </p>
          </div>
        </section>
      </div>

      {/* SDK Subsystem Specification Table */}
      <section aria-labelledby="sdk-table-heading" className="mt-12">
        <h2
          id="sdk-table-heading"
          className="font-display text-2xl font-bold text-slate-900 dark:text-slate-50"
        >
          Core SDK Pipeline Modules
        </h2>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#11151D]">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <th className="px-5 py-3.5">Subsystem</th>
                <th className="px-5 py-3.5">Module</th>
                <th className="px-5 py-3.5">Target Latency</th>
                <th className="px-5 py-3.5">Sampling Rate</th>
                <th className="px-5 py-3.5">Architecture Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {SDK_SPEC_ROWS.map((row) => (
                <tr
                  key={row.module}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/40"
                >
                  <td className="px-5 py-3.5 font-semibold text-slate-900 dark:text-slate-100">
                    {row.subsystem}
                  </td>
                  <td className="font-mono-nums px-5 py-3.5 text-xs text-sky-700 dark:text-sky-400">
                    {row.module}
                  </td>
                  <td className="font-mono-nums px-5 py-3.5 text-xs text-slate-700 dark:text-slate-300">
                    {row.targetLatency}
                  </td>
                  <td className="font-mono-nums px-5 py-3.5 text-xs text-slate-700 dark:text-slate-300">
                    {row.refreshRate}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-600 dark:text-slate-400">
                    {row.notes}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
