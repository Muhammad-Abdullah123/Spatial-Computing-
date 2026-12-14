import React, { useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Moon, Sun } from 'lucide-react';
import {
  AppView,
  HERO_BENCHMARKS,
  SPATIAL_LAYERS,
} from '../data/spatialData';
import {
  computeCarouselTransform,
  computeTiltParallax,
  wrapCarouselIndex,
} from '../utils/spatialMath';
import { ResilientImage } from './ResilientImage';

interface OverviewSectionProps {
  theme: 'light' | 'dark';
  onToggleTheme: (next: 'light' | 'dark') => void;
  onNavigate: (view: AppView) => void;
}

export const OverviewSection: React.FC<OverviewSectionProps> = ({
  theme,
  onToggleTheme,
  onNavigate,
}) => {
  const [activeLayerIndex, setActiveLayerIndex] = useState(0);
  const [heroTilt, setHeroTilt] = useState({ rotateX: 0, rotateY: 0 });

  const totalLayers = SPATIAL_LAYERS.length;
  const activeLayer = SPATIAL_LAYERS[activeLayerIndex];

  const handlePrev = () => {
    setActiveLayerIndex((prev) => wrapCarouselIndex(prev - 1, totalLayers));
  };

  const handleNext = () => {
    setActiveLayerIndex((prev) => wrapCarouselIndex(prev + 1, totalLayers));
  };

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setHeroTilt(computeTiltParallax(e.clientX, e.clientY, rect, 5));
  };

  const resetHeroTilt = () => {
    setHeroTilt({ rotateX: 0, rotateY: 0 });
  };

  return (
    <div className="mx-auto max-w-[1280px] px-6 py-8 md:py-12">
      {/* Workspace Utility Strip with Light/Dark Theme Switch */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800/80">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
          <span>Spatial Computing Architecture</span>
          <span aria-hidden="true" className="hidden sm:inline">·</span>
          <span className="hidden sm:inline">Five-Layer Reference Stack</span>
        </div>

        <div
          role="group"
          aria-label="Color theme mode"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900"
        >
          <button
            type="button"
            onClick={() => onToggleTheme('light')}
            aria-pressed={theme === 'light'}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
              theme === 'light'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            <Sun className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Light</span>
          </button>
          <button
            type="button"
            onClick={() => onToggleTheme('dark')}
            aria-pressed={theme === 'dark'}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
              theme === 'dark'
                ? 'bg-sky-500 text-slate-950'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            <Moon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Dark</span>
          </button>
        </div>
      </div>

      {/* Hero Split */}
      <section aria-labelledby="hero-heading" className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-center lg:col-span-6 lg:pr-4">
          <p className="mb-3 text-sm font-semibold text-sky-700 dark:text-sky-400">
            Volumetric Computing Platform
          </p>
          <h1
            id="hero-heading"
            className="font-display text-[clamp(2.25rem,4vw,3.75rem)] font-bold leading-[1.08] tracking-tight text-slate-900 dark:text-slate-50 [text-wrap:balance]"
          >
            Computing that lives seamlessly in physical space
          </h1>
          <p className="mt-5 max-w-[58ch] text-base leading-relaxed text-slate-600 dark:text-slate-300">
            Explore how synchronized LiDAR depth sensing, continuous SLAM room mapping, collimated waveguides, and ray-traced acoustics work together to turn any room into a calm, responsive 3D canvas.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('platform')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-sky-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-sky-800 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              <span>Inspect Architecture</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('lab3d')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition-colors duration-150 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              <span>Launch 3D Optics Lab</span>
            </button>
          </div>
        </div>

        <div
          onPointerMove={handleHeroPointerMove}
          onPointerLeave={resetHeroTilt}
          className="relative min-h-[340px] lg:col-span-6 lg:min-h-[440px]"
          style={{ perspective: '1100px' }}
        >
          <div
            className="relative h-full w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 transition-transform duration-200 ease-out dark:border-slate-800"
            style={{
              transform: `rotateX(${heroTilt.rotateX}deg) rotateY(${heroTilt.rotateY}deg)`,
            }}
          >
            <ResilientImage
              src="/assets/aistudio/Spatial_b75e18cb.jpg"
              alt="Designers wearing spatial computing headsets collaborating over holographic maps and vehicle models"
              fallbackTitle="Collaborative Spatial Workspace"
              className="h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent"
            />
            <div className="absolute inset-x-0 bottom-0 p-6 text-white">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-sky-300">
                <span>Collaborative Room Mesh</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-nums">4.0 ms Motion-to-Photon</span>
              </div>
              <p className="mt-1 text-base font-semibold text-white">
                Shared volumetric CAD and spatial data anchored directly to physical tables
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Full-Width 4-Column Benchmarks Strip */}
      <section aria-label="Core performance specifications" className="mt-12">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {HERO_BENCHMARKS.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#11151D]"
            >
              <div className="flex items-baseline gap-1.5">
                <span className="font-mono-nums text-2xl font-bold text-slate-900 dark:text-slate-50 md:text-3xl">
                  {stat.value}
                </span>
                <span className="font-mono-nums text-xs font-semibold text-sky-700 dark:text-sky-400">
                  {stat.unit}
                </span>
              </div>
              <p className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                {stat.label}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {stat.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 5-Layer Spatial Stack Explorer */}
      <section aria-labelledby="stack-heading" className="mt-16">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h2
              id="stack-heading"
              className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 md:text-3xl"
            >
              Five Layers of the Spatial Stack
            </h2>
            <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Select any subsystem layer to preview its role in the pipeline or jump directly into its interactive simulation.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous spatial layer"
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:bg-[#11151D] dark:text-slate-200 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <span className="font-mono-nums min-w-[54px] text-center text-xs font-medium text-slate-600 dark:text-slate-400">
              0{activeLayerIndex + 1} / 0{totalLayers}
            </span>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next spatial layer"
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:bg-[#11151D] dark:text-slate-200 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Layer Selector Tabs */}
        <div
          role="tablist"
          aria-label="Spatial architecture layers"
          className="mt-6 flex flex-wrap gap-2"
        >
          {SPATIAL_LAYERS.map((layer, index) => {
            const isSelected = index === activeLayerIndex;
            return (
              <button
                key={layer.id}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => setActiveLayerIndex(index)}
                className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                  isSelected
                    ? 'border-sky-600 bg-sky-700 text-white dark:border-sky-500 dark:bg-sky-500 dark:text-slate-950'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-[#11151D] dark:text-slate-300 dark:hover:bg-slate-800/70'
                }`}
              >
                <span className="font-mono-nums opacity-75">{layer.indexLabel}.</span>
                <span>{layer.kicker}</span>
              </button>
            );
          })}
        </div>

        {/* Active Layer Showcase + Interactive Neighbor Preview */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Primary Active Layer Card */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#11151D] lg:col-span-8">
            <div className="grid grid-cols-1 md:grid-cols-12">
              <div className="relative min-h-[260px] md:col-span-6 md:min-h-[360px]">
                <ResilientImage
                  src={activeLayer.image}
                  alt={activeLayer.imageAlt}
                  fallbackTitle={activeLayer.title}
                  className="h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:to-black/20"
                />
              </div>

              <div className="flex flex-col justify-between p-6 md:col-span-6 md:p-8">
                <div>
                  <div className="flex items-center gap-2 text-xs font-medium text-sky-700 dark:text-sky-400">
                    <span className="font-mono-nums">Layer {activeLayer.indexLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeLayer.kicker}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-nums">{activeLayer.accentMetric}</span>
                  </div>

                  <h3 className="mt-3 font-display text-2xl font-bold text-slate-900 dark:text-slate-50">
                    {activeLayer.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {activeLayer.summary}
                  </p>

                  <ul className="mt-5 space-y-2.5 border-t border-slate-200 pt-4 dark:border-slate-800">
                    {activeLayer.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-600 dark:bg-sky-400"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigate(activeLayer.targetView)}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-slate-900 px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                  >
                    <span>{activeLayer.actionLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Adjacent Layer Queue */}
          <div className="flex flex-col gap-3 lg:col-span-4">
            {SPATIAL_LAYERS.map((layer, index) => {
              const t = computeCarouselTransform(index, activeLayerIndex, totalLayers);
              return (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => setActiveLayerIndex(index)}
                  className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                    t.isActive
                      ? 'border-sky-600 bg-sky-50/70 dark:border-sky-500/80 dark:bg-sky-950/30'
                      : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-[#11151D] dark:hover:bg-slate-800/60'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono-nums font-semibold text-sky-700 dark:text-sky-400">
                        {layer.indexLabel}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{layer.kicker}</span>
                    </div>
                    <p className="mt-0.5 truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {layer.title}
                    </p>
                  </div>
                  <span className="font-mono-nums shrink-0 text-xs font-medium text-slate-500 dark:text-slate-400">
                    {layer.accentMetric}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
