import React, { useState } from 'react';
import { BookOpen, Moon, Search, Sun, Volume2, X } from 'lucide-react';
import { EDITORIAL_ESSAYS, EditorialEssay } from '../data/spatialData';
import { filterEssays } from '../utils/spatialMath';
import { ResilientImage } from './ResilientImage';

interface InterfacesSectionProps {
  theme: 'light' | 'dark';
  onToggleTheme: (next: 'light' | 'dark') => void;
}

const CATEGORIES = [
  'All',
  'Interface Design',
  'Hardware Sensors',
  'Visual Identity',
  'Spatial Audio',
] as const;

interface AcousticNode {
  id: string;
  label: string;
  azimuthDeg: number;
  pan: number;
  freqHz: number;
  distanceM: string;
}

const ACOUSTIC_NODES: AcousticNode[] = [
  { id: 'fl', label: 'Desk Workspace', azimuthDeg: -38, pan: -0.65, freqHz: 440, distanceM: '1.2 m' },
  { id: 'fr', label: 'Conference Wall', azimuthDeg: 45, pan: 0.72, freqHz: 523.25, distanceM: '2.4 m' },
  { id: 'rl', label: 'Ambient Atrium', azimuthDeg: -120, pan: -0.88, freqHz: 329.63, distanceM: '4.1 m' },
  { id: 'rr', label: 'Notification Beacon', azimuthDeg: 115, pan: 0.85, freqHz: 659.25, distanceM: '1.8 m' },
];

function playSpatialChime(pan: number, freqHz: number) {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const panner = ctx.createStereoPanner();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freqHz, ctx.currentTime);
    panner.pan.setValueAtTime(pan, ctx.currentTime);

    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.14, ctx.currentTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.45);

    osc.connect(gain);
    gain.connect(panner);
    panner.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.48);
    osc.onended = () => {
      ctx.close().catch(() => {});
    };
  } catch {
    // Graceful silent fallback when Web Audio is restricted
  }
}

export const InterfacesSection: React.FC<InterfacesSectionProps> = ({
  theme,
  onToggleTheme,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeEssay, setActiveEssay] = useState<EditorialEssay | null>(null);
  const [activeNode, setActiveNode] = useState<AcousticNode>(ACOUSTIC_NODES[0]);

  const filteredEssays = filterEssays(EDITORIAL_ESSAYS, selectedCategory, searchQuery);

  const handleTriggerNode = (node: AcousticNode) => {
    setActiveNode(node);
    playSpatialChime(node.pan, node.freqHz);
  };

  return (
    <div className="mx-auto max-w-[1280px] px-6 py-8 md:py-12">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-slate-200 pb-6 dark:border-slate-800">
        <div>
          <p className="text-xs font-semibold text-sky-700 dark:text-sky-400">
            Interfaces & Spatial Audio
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 md:text-4xl">
            Human-Centered Spatial Design
          </h1>
          <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Essays on depth hierarchy, gaze-first targeting, adaptive contrast, and an interactive stereo-panned acoustic soundstage.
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

      {/* Interactive Spatial Audio Soundstage Card */}
      <section
        aria-labelledby="audio-stage-heading"
        className="mt-8 grid grid-cols-1 gap-6 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#11151D] lg:grid-cols-12 md:p-8"
      >
        <div className="flex flex-col justify-between lg:col-span-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-sky-700 dark:text-sky-400">
              <Volume2 className="h-4 w-4" aria-hidden="true" />
              <span>Interactive Binaural Preview</span>
            </div>
            <h2
              id="audio-stage-heading"
              className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-slate-50"
            >
              Spatial Audio Soundstage
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Select any acoustic source positioned around the listener to test real-time stereo panning and inspect ray-traced azimuth coordinates.
            </p>
          </div>

          <div className="mt-6 rounded-xl bg-slate-100/80 p-4 dark:bg-slate-900/70">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Active Sound Source</span>
              <span className="font-mono-nums font-semibold text-sky-700 dark:text-sky-400">
                {activeNode.distanceM}
              </span>
            </div>
            <p className="mt-1 text-base font-bold text-slate-900 dark:text-slate-100">
              {activeNode.label}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-400">
              <span className="font-mono-nums">Azimuth: {activeNode.azimuthDeg} deg</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-nums">Tone: {activeNode.freqHz} Hz</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-nums">
                Pan: {activeNode.pan < 0 ? `${Math.abs(activeNode.pan * 100).toFixed(0)}% L` : `${(activeNode.pan * 100).toFixed(0)}% R`}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-7">
          {ACOUSTIC_NODES.map((node) => {
            const isSelected = activeNode.id === node.id;
            return (
              <button
                key={node.id}
                type="button"
                onClick={() => handleTriggerNode(node)}
                aria-pressed={isSelected}
                className={`flex flex-col justify-between rounded-xl border p-5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                  isSelected
                    ? 'border-sky-600 bg-sky-50/70 dark:border-sky-500 dark:bg-sky-950/40'
                    : 'border-slate-200 bg-slate-50/60 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:bg-slate-800/70'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {node.label}
                  </span>
                  <span className="font-mono-nums text-xs font-medium text-sky-700 dark:text-sky-400">
                    {node.azimuthDeg} deg
                  </span>
                </div>
                <div className="mt-4 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                  <span>Click to trigger chime</span>
                  <span className="font-mono-nums">{node.distanceM}</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Filter & Search Bar */}
      <div className="mt-12 flex flex-wrap items-center justify-between gap-4">
        <div
          role="group"
          aria-label="Filter essays by category"
          className="flex flex-wrap gap-1.5 rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-[#11151D]"
        >
          {CATEGORIES.map((category) => {
            const isSelected = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                aria-pressed={isSelected}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                  isSelected
                    ? 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <label htmlFor="essay-search" className="sr-only">
            Search interface essays
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="essay-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search essays..."
            className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none dark:border-slate-800 dark:bg-[#11151D] dark:text-slate-100 dark:focus:border-sky-400"
          />
        </div>
      </div>

      {/* Essay Grid */}
      {filteredEssays.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-[#11151D]">
          <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
            No essays match your current filter
          </p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Clear the search query or select All to view every spatial interface article.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setSearchQuery('');
            }}
            className="mt-4 inline-flex min-h-[40px] items-center rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white dark:bg-sky-500 dark:text-slate-950"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          {filteredEssays.map((essay) => (
            <article
              key={essay.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-[#11151D] dark:hover:border-slate-700"
            >
              <div className="aspect-[16/9] w-full overflow-hidden bg-slate-100 dark:bg-slate-900">
                <ResilientImage
                  src={essay.image}
                  alt={essay.imageAlt}
                  fallbackTitle={essay.title}
                  className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-sky-700 dark:text-sky-400">
                      {essay.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{essay.readTime}</span>
                    <span aria-hidden="true">·</span>
                    <span>{essay.published}</span>
                  </div>

                  <h3 className="mt-2.5 font-display text-xl font-bold leading-snug text-slate-900 dark:text-slate-50">
                    {essay.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {essay.summary}
                  </p>
                </div>

                <div className="mt-6 pt-2">
                  <button
                    type="button"
                    onClick={() => setActiveEssay(essay)}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                  >
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Read Essay</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Essay Reader Modal */}
      {activeEssay && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="essay-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
        >
          <div className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-[#11151D] md:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-sky-700 dark:text-sky-400">
                  {activeEssay.category}
                </span>
                <span aria-hidden="true">·</span>
                <span>{activeEssay.readTime}</span>
                <span aria-hidden="true">·</span>
                <span>{activeEssay.published}</span>
              </div>
              <button
                type="button"
                onClick={() => setActiveEssay(null)}
                aria-label="Close essay reader"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <h2
              id="essay-modal-title"
              className="mt-5 font-display text-2xl font-bold text-slate-900 dark:text-slate-50 md:text-3xl"
            >
              {activeEssay.title}
            </h2>

            <div className="mt-5 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
              <ResilientImage
                src={activeEssay.image}
                alt={activeEssay.imageAlt}
                fallbackTitle={activeEssay.title}
                className="aspect-[16/9] w-full object-cover"
              />
            </div>

            <div className="mt-6 space-y-4 text-base leading-relaxed text-slate-700 dark:text-slate-300">
              {activeEssay.paragraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/70">
              <p className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                Design Principle
              </p>
              <p className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100">
                {activeEssay.keyTakeaway}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
