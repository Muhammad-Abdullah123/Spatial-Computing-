export interface CarouselTransform {
  wrappedIndex: number;
  offset: number;
  isActive: boolean;
  scale: number;
  opacity: number;
  zIndex: number;
}

export function wrapCarouselIndex(index: number, total: number): number {
  if (total <= 0) return 0;
  return ((index % total) + total) % total;
}

export function computeCarouselTransform(
  slideIndex: number,
  activeIndex: number,
  totalSlides: number
): CarouselTransform {
  if (totalSlides <= 0) {
    return {
      wrappedIndex: 0,
      offset: 0,
      isActive: false,
      scale: 1,
      opacity: 1,
      zIndex: 1,
    };
  }

  const normalizedActive = wrapCarouselIndex(activeIndex, totalSlides);
  let offset = slideIndex - normalizedActive;

  if (offset > totalSlides / 2) {
    offset -= totalSlides;
  } else if (offset < -totalSlides / 2) {
    offset += totalSlides;
  }

  const absOffset = Math.abs(offset);
  const isActive = offset === 0;
  const scale = isActive ? 1 : Math.max(0.76, 1 - absOffset * 0.12);
  const opacity = isActive ? 1 : Math.max(0.35, 1 - absOffset * 0.32);
  const zIndex = totalSlides - absOffset;

  return {
    wrappedIndex: normalizedActive,
    offset,
    isActive,
    scale,
    opacity,
    zIndex,
  };
}

export interface TiltResult {
  rotateX: number;
  rotateY: number;
}

export function computeTiltParallax(
  pointerX: number,
  pointerY: number,
  rect: { left: number; top: number; width: number; height: number },
  maxDeg = 8
): TiltResult {
  if (rect.width <= 0 || rect.height <= 0) {
    return { rotateX: 0, rotateY: 0 };
  }

  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;

  const normX = Math.max(-1, Math.min(1, (pointerX - centerX) / (rect.width / 2)));
  const normY = Math.max(-1, Math.min(1, (pointerY - centerY) / (rect.height / 2)));

  return {
    rotateX: Number((-normY * maxDeg).toFixed(2)) || 0,
    rotateY: Number((normX * maxDeg).toFixed(2)) || 0,
  };
}

export type OpticalPassMode = 'standard' | 'foveated' | 'collimated';

export interface SpatialBudgetInput {
  refreshRateHz: 60 | 90 | 120;
  meshTrianglesK: number;
  opticalPass: OpticalPassMode;
  audioChannels: number;
}

export interface SpatialBudgetResult {
  frameBudgetMs: number;
  estimatedRenderMs: number;
  utilizationPct: number;
  motionToPhotonMs: number;
  statusTier: 'optimal' | 'elevated' | 'critical';
  recommendation: string;
}

export function calculateSpatialBudget(input: SpatialBudgetInput): SpatialBudgetResult {
  const frameBudgetMs = Number((1000 / input.refreshRateHz).toFixed(2));

  const meshCostMs = (input.meshTrianglesK / 100) * 1.15;
  const opticalCostMs =
    input.opticalPass === 'foveated'
      ? 1.8
      : input.opticalPass === 'collimated'
        ? 3.1
        : 2.5;
  const audioCostMs = Math.max(0, input.audioChannels) * 0.08;
  const baseOverheadMs = 1.4;

  const estimatedRenderMs = Number(
    (baseOverheadMs + meshCostMs + opticalCostMs + audioCostMs).toFixed(2)
  );
  const utilizationPct = Math.min(
    140,
    Math.round((estimatedRenderMs / frameBudgetMs) * 100)
  );
  const motionToPhotonMs = Number(
    (estimatedRenderMs * 0.65 + (input.opticalPass === 'foveated' ? 1.6 : 2.3)).toFixed(1)
  );

  let statusTier: SpatialBudgetResult['statusTier'] = 'optimal';
  let recommendation = 'Headroom available for full 110° spatial mesh updates.';

  if (utilizationPct > 100) {
    statusTier = 'critical';
    recommendation = 'Frame budget exceeded. Enable foveated optical pass or lower triangle density.';
  } else if (utilizationPct >= 80) {
    statusTier = 'elevated';
    recommendation = 'Approaching thermal envelope. Consider foveated rendering for sustained sessions.';
  }

  return {
    frameBudgetMs,
    estimatedRenderMs,
    utilizationPct,
    motionToPhotonMs,
    statusTier,
    recommendation,
  };
}

export interface EssayFilterItem {
  id: string;
  title: string;
  category: string;
  summary: string;
}

export function filterEssays<T extends EssayFilterItem>(
  essays: T[],
  category: string,
  query: string
): T[] {
  const cleanQuery = query.trim().toLowerCase();
  return essays.filter((essay) => {
    const matchesCategory = category === 'All' || essay.category === category;
    if (!matchesCategory) return false;
    if (!cleanQuery) return true;
    return (
      essay.title.toLowerCase().includes(cleanQuery) ||
      essay.summary.toLowerCase().includes(cleanQuery) ||
      essay.category.toLowerCase().includes(cleanQuery)
    );
  });
}
