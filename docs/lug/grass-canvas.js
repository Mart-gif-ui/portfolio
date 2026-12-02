import {scatterScreen} from './grass-field.js';

// A filled, tapered-leaf renderer for machines where WebGL is unavailable.
// CSS coordinates are kept separate from backing-store pixels at every DPR.
export function canvasMeadow(canvas) {
  const context = canvas.getContext('2d', {alpha: true});
  if (!context) throw new Error('Canvas rendering is unavailable');
  const count = canvas.clientWidth < 650 ? 4200 : 6800;
  const blades = scatterScreen(count);
  let width = 1, height = 1, ratio = 1, gradients = [], paletteLight = -1;

  function palette(light) {
    gradients = Array.from({length: 16}, (_, band) => Array.from({length: 4}, (_, shade) => {
      const depth = band / 15;
      const rootY = height * (0.50 + depth * 0.69);
      const bladeHeight = height * (0.013 + depth * depth * 0.26);
      const gradient = context.createLinearGradient(0, rootY - bladeHeight, 0, rootY);
      const lift = (light - 1.25) * 15;
      gradient.addColorStop(0, `hsl(${79 + shade * 5} 37% ${28 + depth * 18 + shade * 2 + lift}%)`);
      gradient.addColorStop(0.55, `hsl(${89 + shade * 5} 34% ${19 + depth * 13 + shade * 1.4 + lift * 0.7}%)`);
      gradient.addColorStop(1, `hsl(${105 + shade * 4} 31% ${10 + depth * 7 + lift * 0.4}%)`);
      return gradient;
    }));
    paletteLight = light;
  }

  return {
    name: 'canvas2d', count,
    resize(w, h, dpr) {
      width = w; height = h; ratio = dpr;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      paletteLight = -1;
    },
    render(state) {
      if (state.light !== paletteLight) palette(state.light);
      context.clearRect(0, 0, width, height);
      const ground = context.createLinearGradient(0, height * 0.49, 0, height);
      ground.addColorStop(0, '#293e2500'); ground.addColorStop(0.2, '#243b27bb');
      ground.addColorStop(1, '#112c1e');
      context.fillStyle = ground; context.fillRect(0, height * 0.49, width, height * 0.51);
      const mouseX = (state.pointer.x + 1) * width / 2;
      const mouseY = (1 - state.pointer.y) * height / 2;
      for (const blade of blades) {
        const depth = blade.depth;
        const x = blade.x * width, y = height * (0.50 + depth * 0.69);
        const h = height * (0.013 + depth * depth * 0.26) * blade.height;
        const w = (0.45 + depth * 2.8) * blade.width;
        const dx = x - mouseX, dy = y - h * 0.55 - mouseY;
        const distance = Math.hypot(dx, dy), radius = Math.max(70, height * 0.16);
        const touch = Math.max(0, 1 - distance / radius) ** 2 * state.strength;
        const wind = (Math.sin(state.time * 1.15 + blade.x * 7 + depth * 5) * 0.13 +
          Math.sin(state.time * 2.1 + blade.phase) * 0.035) * state.wind;
        const bend = h * (blade.lean * 0.24 + wind) + (dx / Math.max(distance, 1)) * touch * h * 0.9;
        const tipY = y - h + touch * h * 0.22;
        context.fillStyle = gradients[Math.min(15, Math.floor(depth * 16))][blade.shade];
        context.beginPath(); context.moveTo(x - w, y);
        context.bezierCurveTo(x - w, y - h * 0.38, x + bend * 0.28 - w * 0.65,
          tipY + h * 0.17, x + bend, tipY);
        context.bezierCurveTo(x + bend * 0.47 + w * 0.3, tipY + h * 0.29,
          x + w * 0.72, y - h * 0.24, x + w, y);
        context.closePath(); context.fill();
      }
    },
    dispose() {},
  };
}
