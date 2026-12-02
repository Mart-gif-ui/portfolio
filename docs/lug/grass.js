import {webglMeadow} from './grass-webgl.js';
import {canvasMeadow} from './grass-canvas.js';

export function makeGrass(initialCanvas, {mode = 'auto'} = {}) {
  let canvas = initialCanvas, engine, observer, destroyed = false, inView = true;
  const parent = canvas.parentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const state = {wind: 0.8, light: 1.25, time: 0, pointer: {x: 0, y: 0}, strength: 0};
  const target = {x: 0, y: 0, strength: 0};
  let paused = reduced.matches, previous = performance.now(), frame = 0, lastDraw = 0;
  function replaceCanvas() {
    const replacement = canvas.cloneNode(false);
    canvas.replaceWith(replacement); canvas = replacement;
  }
  function describe() {
    canvas.dataset.renderer = engine.name;
    canvas.dataset.blades = String(engine.count);
    canvas.dataset.version = 'meadow-2';
  }
  function resize() {
    const bounds = canvas.getBoundingClientRect();
    if (bounds.width < 1 || bounds.height < 1) return;
    engine.resize(bounds.width, bounds.height, Math.min(devicePixelRatio || 1, 1.6));
    engine.render(state);
  }
  function useCanvas() {
    engine?.dispose(); replaceCanvas(); engine = canvasMeadow(canvas); describe();
    observer?.disconnect(); observer?.observe(canvas); resize();
  }
  if (mode === 'canvas') engine = canvasMeadow(canvas);
  else {
    try { engine = webglMeadow(canvas); }
    catch { replaceCanvas(); engine = canvasMeadow(canvas); }
  }
  describe();
  function pointerMove(event) {
    const bounds = canvas.getBoundingClientRect();
    target.x = (event.clientX - bounds.left) / bounds.width * 2 - 1;
    target.y = 1 - (event.clientY - bounds.top) / bounds.height * 2;
    target.strength = 1;
    canvas.dataset.interactions = String(Number(canvas.dataset.interactions || 0) + 1);
    if (paused) { state.pointer = {x: target.x, y: target.y}; state.strength = 1; engine.render(state); }
  }
  function pointerLeave() {
    target.strength = 0;
    if (paused) { state.strength = 0; engine.render(state); }
  }
  function contextLost(event) { event.preventDefault(); if (!destroyed) useCanvas(); }
  canvas.addEventListener('webglcontextlost', contextLost, {once: true});
  parent.addEventListener('pointermove', pointerMove, {passive: true});
  parent.addEventListener('pointerleave', pointerLeave, {passive: true});
  observer = new ResizeObserver(resize); observer.observe(canvas);
  const visibility = new IntersectionObserver(entries => {inView = entries[0].isIntersecting;});
  visibility.observe(parent);
  function animate(now) {
    if (destroyed) return;
    const elapsed = Math.min((now - previous) / 1000, 0.05); previous = now;
    if (!paused && inView && !document.hidden) {
      state.time += elapsed;
      const smooth = 1 - Math.exp(-elapsed * 12);
      state.pointer.x += (target.x - state.pointer.x) * smooth;
      state.pointer.y += (target.y - state.pointer.y) * smooth;
      state.strength += (target.strength - state.strength) * smooth;
      if (now - lastDraw >= (engine.name === 'canvas2d' ? 1000 / 30 : 1000 / 60) - 1) {
        engine.render(state); lastDraw = now;
      }
    }
    frame = requestAnimationFrame(animate);
  }
  function reducedChanged(event) {
    paused = event.matches;
    parent.dispatchEvent(new CustomEvent('grasspause', {detail: {paused}}));
    engine.render(state);
  }
  reduced.addEventListener('change', reducedChanged);
  frame = requestAnimationFrame(animate); resize();
  return {
    setWind(value) { state.wind = Math.max(0, Math.min(2, Number(value) || 0)); engine.render(state); },
    setLight(value) { state.light = Number(value) || 1.25; engine.render(state); },
    toggle() { paused = !paused; engine.render(state); return paused; },
    get paused() { return paused; },
    destroy() {
      destroyed = true; cancelAnimationFrame(frame); observer.disconnect(); visibility.disconnect();
      parent.removeEventListener('pointermove', pointerMove); parent.removeEventListener('pointerleave', pointerLeave);
      reduced.removeEventListener('change', reducedChanged); engine.dispose();
    },
  };
}
