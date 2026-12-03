const background = document.getElementById('wwb-deep-space');
const mix = (start, end, amount) => start + (end - start) * amount;
const smooth = value => value * value * (3 - 2 * value);
const unit = value => Math.max(0, Math.min(1, value));
const layer = background?.querySelector('canvas');
const context = layer?.getContext('2d', { alpha: false });

if (context) start(context, layer);

function createNoise() {
  let seed = 8421;
  const lattice = Float32Array.from({ length: 1024 }, () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  });
  const point = (x, y) => lattice[(x & 31) + ((y & 31) << 5)];
  return (x, y) => {
    const i = Math.floor(x);
    const j = Math.floor(y);
    const u = smooth(x - i);
    const v = smooth(y - j);
    return mix(mix(point(i, j), point(i + 1, j), u), mix(point(i, j + 1), point(i + 1, j + 1), u), v);
  };
}

function start(context, layer) {
  const gallery = document.querySelector('#portfolio-field');
  const projectDialog = gallery?.querySelector('#project');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const pointerQuery = matchMedia('(pointer: fine)');
  const style = document.createElement('link');
  style.rel = 'stylesheet';
  style.href = '/orch/motion-backdrop.css?v=appearance';
  const noise = createNoise();
  const paused = () => motion.matches || gallery?.dataset.motion === 'off' || gallery?.hasAttribute('data-commerce-visible');
  const canDraw = () => !document.hidden && !projectDialog?.open;
  let frame = 0;
  let last = 0;
  let time = 0;
  let width = 0;
  let height = 0;
  let pixels;
  let targetX = .65;
  let targetY = .54;
  let lightX = targetX;
  let lightY = targetY;
  const preferenceKey = 'studio-edln-appearance';
  const appearance = document.createElement('button');
  appearance.type = 'button';
  appearance.className = 'appearance-toggle';
  appearance.textContent = 'Ink blue';
  appearance.setAttribute('aria-label', 'Ink blue backdrop');
  appearance.title = 'Switch between slate and ink blue';
  let blue = false;
  function setAppearance(value) {
    blue = value === 'blue';
    background.dataset.appearance = blue ? 'blue' : 'slate';
    appearance.setAttribute('aria-pressed', String(blue));
    if (pixels) refresh();
  }
  let initial;
  try { initial = localStorage.getItem(preferenceKey); } catch {}
  setAppearance(initial);
  appearance.addEventListener('click', () => {
    setAppearance(blue ? 'slate' : 'blue');
    try { localStorage.setItem(preferenceKey, background.dataset.appearance); } catch {}
  });
  addEventListener('storage', event => {
    if (event.key === preferenceKey || event.key === null) setAppearance(event.newValue);
  });
  gallery?.querySelector('.index-footer')?.append(appearance);

  function resize() {
    const screenWidth = Math.max(innerWidth, 1);
    const screenHeight = Math.max(innerHeight, 1);
    const density = 208 / Math.max(screenWidth, screenHeight);
    width = Math.max(1, Math.round(screenWidth * density));
    height = Math.max(1, Math.round(screenHeight * density));
    layer.width = width;
    layer.height = height;
    pixels = context.createImageData(width, height);
  }

  function paint() {
    const viewport = Math.max(innerHeight, 1);
    const top = gallery?.getBoundingClientRect().top ?? viewport;
    const galleryBlend = smooth(unit((viewport - top) / (viewport * .86)));
    const slate = !blue;
    const ratio = Math.max(width / height, .79);
    const t = time * .13;
    const data = pixels.data;
    for (let row = 0; row < height; row++) {
      const y = row / height;
      for (let column = 0; column < width; column++) {
        const x = column / width;
        const u = x * 2.7 * ratio;
        const v = y * 3.55;
        const ox = u + (noise(u * .64 - t * .42, v * .72 + t * .17 + 4.7) - .5) * 1.65;
        const oy = v + (noise(u * .81 + t * .24 + 11.2, v * .75 - t * .39) - .5) * 1.25;
        const cloud = noise(ox + t * .42, oy - t * .19) * .65
          + noise(ox * 1.91 - t * .27 + 10.7, oy * 1.8 + t * .38) * .25
          + noise(ox * 4.2 + t * .14, oy * 4.2 - t * .29 + 5.3) * .10;
        const density = smooth(unit((cloud - .27) / .52));
        const dx = (x - lightX) * 1.25;
        const dy = (y - lightY) * 1.4;
        const light = Math.max(0, 1 - (dx * dx + dy * dy) * 4);
        const groove = noise(ox * 3.2 + 17, oy * 2.9 + 7);
        const sheen = light ** 2 * (.45 + .55 * groove);
        const mist = (.27 + .73 * density) * (1 - .24 * x * x);
        const ink = mist + .21 * sheen;
        const glow = sheen * .13;
        const offset = (row * width + column) * 4;
        // Soften the brighter clouds and keep the moving light subtle in slate.
        const slateMist = mist - .62;
        const slateShade = 31 * slateMist / (1 + 1.8 * Math.max(0, slateMist)) + 3 * glow;
        data[offset] = mix(slate ? 24 + slateShade : 7 + ink * 24 + glow * 33, 9 + ink * 17 + glow * 26, galleryBlend);
        data[offset + 1] = mix(slate ? 31 + slateShade : 10 + ink * 52 + glow * 20, 11 + ink * 20 + glow * 28, galleryBlend);
        data[offset + 2] = mix(slate ? 39 + slateShade : 17 + ink * 64 + glow * 12, 15 + ink * 23 + glow * 30, galleryBlend);
        data[offset + 3] = 255;
      }
    }
    context.putImageData(pixels, 0, 0);
  }

  function render(now) {
    frame = 0;
    if (!canDraw()) return;
    const frozen = paused();
    if (!last || now - last >= 40 || frozen) {
      const dt = last ? Math.min((now - last) / 1000, .25) : 0;
      if (!frozen) {
        time += dt;
        const ease = 1 - Math.exp(-dt * 2.8);
        lightX = mix(lightX, targetX, ease);
        lightY = mix(lightY, targetY, ease);
      }
      last = now;
      paint();
    }
    if (!frozen) refresh();
  }

  function refresh() {
    if (!frame && canDraw()) frame = requestAnimationFrame(render);
  }

  style.addEventListener('load', () => {
    resize();
    paint();
    document.documentElement.toggleAttribute('data-motion-backdrop', true);
    refresh();
  }, { once: true });
  document.head.append(style);
  addEventListener('resize', () => { if (pixels) { resize(); refresh(); } });
  addEventListener('scroll', () => { if (pixels && paused()) refresh(); }, { passive: true });
  addEventListener('pointermove', event => {
    if (paused() || !pointerQuery.matches) return;
    targetX = unit(event.clientX / Math.max(innerWidth, 1));
    targetY = unit(event.clientY / Math.max(innerHeight, 1));
  }, { passive: true });
  function sync() {
    cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
    if (pixels) refresh();
  }
  motion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  const observer = new MutationObserver(sync);
  if (gallery) observer.observe(gallery, { attributes: true, attributeFilter: ['data-motion', 'data-commerce-visible'] });
  if (projectDialog) observer.observe(projectDialog, { attributes: true, attributeFilter: ['open'] });
}
