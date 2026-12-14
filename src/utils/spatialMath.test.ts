import test from 'node:test';
import assert from 'node:assert/strict';
import {
  wrapCarouselIndex,
  computeCarouselTransform,
  computeTiltParallax,
  calculateSpatialBudget,
  filterEssays,
} from './spatialMath';

test('wrapCarouselIndex wraps positive and negative indices cleanly', () => {
  assert.equal(wrapCarouselIndex(0, 5), 0);
  assert.equal(wrapCarouselIndex(5, 5), 0);
  assert.equal(wrapCarouselIndex(-1, 5), 4);
  assert.equal(wrapCarouselIndex(-6, 5), 4);
  assert.equal(wrapCarouselIndex(7, 5), 2);
});

test('computeCarouselTransform centers active slide and wraps neighbors symmetrically', () => {
  const active = computeCarouselTransform(0, 0, 5);
  assert.equal(active.isActive, true);
  assert.equal(active.offset, 0);
  assert.equal(active.scale, 1);

  const prevWrapped = computeCarouselTransform(4, 0, 5);
  assert.equal(prevWrapped.offset, -1);
  assert.equal(prevWrapped.isActive, false);

  const nextWrapped = computeCarouselTransform(0, 4, 5);
  assert.equal(nextWrapped.offset, 1);
});

test('computeTiltParallax clamps rotation within maxDeg', () => {
  const rect = { left: 100, top: 100, width: 200, height: 100 };
  const center = computeTiltParallax(200, 150, rect, 10);
  assert.deepEqual(center, { rotateX: 0, rotateY: 0 });

  const farCorner = computeTiltParallax(999, 999, rect, 10);
  assert.equal(farCorner.rotateX, -10);
  assert.equal(farCorner.rotateY, 10);
});

test('calculateSpatialBudget reports optimal vs critical tiers accurately', () => {
  const optimal = calculateSpatialBudget({
    refreshRateHz: 90,
    meshTrianglesK: 150,
    opticalPass: 'foveated',
    audioChannels: 16,
  });
  assert.equal(optimal.frameBudgetMs, 11.11);
  assert.equal(optimal.statusTier, 'optimal');
  assert.ok(optimal.motionToPhotonMs > 0);

  const critical = calculateSpatialBudget({
    refreshRateHz: 120,
    meshTrianglesK: 650,
    opticalPass: 'collimated',
    audioChannels: 32,
  });
  assert.equal(critical.frameBudgetMs, 8.33);
  assert.equal(critical.statusTier, 'critical');
  assert.ok(critical.utilizationPct > 100);
});

test('filterEssays filters by category and search query', () => {
  const sample = [
    { id: '1', title: 'End of Flat Screens', category: 'Interface Design', summary: 'Z-axis depth hierarchy' },
    { id: '2', title: 'Eye Tracking Pointer', category: 'Hardware Sensors', summary: 'Gaze input accuracy' },
    { id: '3', title: 'Binaural Audio Stage', category: 'Spatial Audio', summary: 'HRTF soundscapes' },
  ];

  assert.equal(filterEssays(sample, 'All', '').length, 3);
  assert.equal(filterEssays(sample, 'Hardware Sensors', '').length, 1);
  assert.equal(filterEssays(sample, 'All', 'hrtf')[0].id, '3');
  assert.equal(filterEssays(sample, 'Interface Design', 'hrtf').length, 0);
});
