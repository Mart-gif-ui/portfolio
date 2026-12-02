// Placement is generated on the CPU, not from large floating-point IDs in GLSL.
// Instancing and wind setup adapted from DashaDzisko/webgl-cards-collection
// (MIT); source and license are recorded in docs/vendor/.
export function randomGenerator(seed = 20261202) {
  let state = seed >>> 0;
  return () => {
    state += 0x6D2B79F5;
    let value = Math.imul(state ^ state >>> 15, 1 | state);
    value ^= value + Math.imul(value ^ value >>> 7, 61 | value);
    return ((value ^ value >>> 14) >>> 0) / 4294967296;
  };
}

export function scatterField({count = 48000, width = 32, depth = 30, seed = 20261202} = {}) {
  if (!Number.isInteger(count) || count < 1 || count > 100000 ||
      !Number.isFinite(width) || width <= 0 || !Number.isFinite(depth) || depth <= 0) {
    throw new Error('Invalid meadow dimensions');
  }
  const random = randomGenerator(seed);
  const offsets = new Float32Array(count * 3);
  const shapes = new Float32Array(count * 4);
  const shades = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    const x = (random() - 0.5) * width, z = 5.2 - random() * depth;
    offsets.set([x, Math.sin(x * 0.39 + z * 0.21) * 0.035, z], i * 3);
    shapes.set([0.48 + random() ** 0.65 * 0.71, 0.022 + random() * 0.029,
      0.08 + random() * 0.28, random() * Math.PI * 2], i * 4);
    shades.set([random(), random() * Math.PI * 2], i * 2);
  }
  return {count, offsets, shapes, shades};
}

export function scatterScreen(count, seed = 20261202) {
  const random = randomGenerator(seed);
  return Array.from({length: count}, () => ({x: random() * 1.12 - 0.06,
    depth: random(), height: 0.55 + random() * 0.8, lean: random() * 2 - 1,
    width: 0.55 + random() * 0.8, shade: Math.floor(random() * 4), phase: random() * Math.PI * 2}))
    .sort((a, b) => a.depth - b.depth);
}
