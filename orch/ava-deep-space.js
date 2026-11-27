// Ava's forward camera drift and depth cues with a fixed viewing direction.
const STAR_RADIUS = 600;
const DUST_RADIUS = 300;
const IDLE_SPEED = 6;

export function mountAvaSpace(canvas) {
  const context = canvas.getContext('2d', { alpha: false });
  if (!context) return { destroy() {}, pause() {}, resize() {} };
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const observer = new ResizeObserver(resize);
  let width = 0, height = 0, scale = 0, frame = 0, last = 0;
  let distance = 0, speed = 0, focal = 0;
  let paused = false, destroyed = false, mobile = false;
  let layers = [], band;

  function sprite(core, halo) {
    const image = document.createElement('canvas');
    image.width = image.height = 64;
    const brush = image.getContext('2d');
    const gradient = brush.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'rgba(' + core + ',1)');
    if (halo) {
      gradient.addColorStop(.18, 'rgba(' + core + ',.45)');
      gradient.addColorStop(.45, 'rgba(' + halo + ',.12)');
    }
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    brush.fillStyle = gradient;
    brush.fillRect(0, 0, 64, 64);
    return image;
  }
  const warm = sprite('235,238,248', '200,205,220');
  const cool = sprite('210,222,245', '170,185,215');
  const haze = sprite('180,195,220');

  function place(particle, radius, initial) {
    particle.x = (Math.random() * 2 - 1) * radius;
    particle.y = (Math.random() * 2 - 1) * radius;
    const depth = initial ? Math.random() * 2 - 1 : .85 + Math.random() * .15;
    particle.z = distance + radius * depth;
  }

  function seed() {
    const starsByDepth = [[], [], []];
    const softnessBase = [5.5, 3.8, 2.6], softnessRange = [3, 1.8, 1.2];
    const driftBase = [.1, .6, 2.4], driftRange = [.16, .9, 2.6];
    const dust = [];
    const area = width * height;
    const stars = Math.min(900, Math.max(mobile ? 270 : 150, Math.floor(area / 2800))) * 8;
    for (let index = 0; index < stars; index++) {
      const brightness = Math.random();
      const size = Math.random();
      const opacity = Math.random();
      const depth = brightness > .94 ? 2 : brightness > .55 ? 1 : 0;
      const radius = brightness > .97 ? 1.2 + size * 1.3 : brightness > .85 ? .75 + size * .55 : .3 + size * .5;
      const alpha = brightness > .97 ? .42 + opacity * .28 : brightness > .7 ? .18 + opacity * .22 : .06 + opacity * .12;
      const softness = softnessBase[depth] + Math.random() * softnessRange[depth];
      const drift = (driftBase[depth] + Math.random() * driftRange[depth]) * .4;
      const heading = Math.random() * Math.PI * 2;
      const star = {
        radius: radius * softness,
        alpha: depth === 0 ? alpha * .75 : alpha,
        sprite: Math.random() > .78 ? cool : warm,
        dx: Math.cos(heading) * drift,
        dy: Math.sin(heading) * drift
      };
      place(star, STAR_RADIUS, true);
      starsByDepth[depth].push(star);
    }
    const motes = Math.min(55, Math.max(15, Math.floor(area / 22000))) * 8;
    for (let index = 0; index < motes; index++) {
      const mote = {
        radius: (.5 + Math.random() * 1.4) * (3 + Math.random() * 2),
        alpha: .02 + Math.random() * .05,
        sprite: haze,
        dx: (Math.random() - .5) * .6,
        dy: (Math.random() - .5) * .36
      };
      place(mote, DUST_RADIUS, true);
      dust.push(mote);
    }
    layers = [starsByDepth[0], starsByDepth[1], dust, starsByDepth[2]];
  }

  function drawLayer(particles, dt, radius, cap, proximityOffset, minimumAlpha) {
    const centerX = width / 2, centerY = height / 2;
    const distanceOffset = focal * proximityOffset;
    for (const particle of particles) {
      const depth = particle.z - distance;
      if (depth < -radius) place(particle, radius, false);
      if (depth <= .08) continue;
      particle.x += particle.dx * dt;
      particle.y += particle.dy * dt;
      const projection = focal / depth;
      const x = centerX + particle.x * projection;
      const y = centerY + particle.y * projection;
      if (x < -80 || x > width + 80 || y < -80 || y > height + 80) continue;
      const proximity = Math.min(cap, Math.max(.65, (radius / 2 + distanceOffset) / (depth + distanceOffset)));
      const alpha = particle.alpha * proximity * Math.min(1, (depth - .08) / .35);
      if (alpha <= minimumAlpha) continue;
      const r = particle.radius * proximity;
      context.globalAlpha = alpha;
      context.drawImage(particle.sprite, x - r, y - r, r * 2, r * 2);
    }
    context.globalAlpha = 1;
  }

  function paint(dt = 0) {
    context.fillStyle = '#010103';
    context.fillRect(0, 0, width, height);
    context.fillStyle = band;
    context.fillRect(0, 0, width, height);
    const [far, middle, dust, near] = layers;
    drawLayer(far, dt, STAR_RADIUS, 1.6, .12, .015);
    drawLayer(middle, dt, STAR_RADIUS, 1.6, .12, .015);
    drawLayer(dust, dt, DUST_RADIUS, 1.5, .15, .008);
    drawLayer(near, dt, STAR_RADIUS, 1.6, .12, .015);
  }

  function resize() {
    if (destroyed) return;
    const w = Math.max(1, canvas.clientWidth), h = Math.max(1, canvas.clientHeight);
    mobile = w <= 768;
    const ratio = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
    if (w === width && h === height && scale === ratio) return;
    width = w; height = h; scale = ratio;
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    focal = height * .9;
    // Native band tilt is -0.26 radians.
    const nx = Math.sin(.26) * h * .1, ny = Math.cos(.26) * h * .1;
    band = context.createLinearGradient(w / 2 - nx, h / 2 - ny, w / 2 + nx, h / 2 + ny);
    band.addColorStop(0, 'rgba(0,0,0,0)');
    band.addColorStop(.4, 'rgba(150,165,200,.03)');
    band.addColorStop(.5, 'rgba(180,195,220,.045)');
    band.addColorStop(.6, 'rgba(150,165,200,.028)');
    band.addColorStop(1, 'rgba(0,0,0,0)');
    seed();
    paint();
  }

  function tick(now) {
    if (!last || now - last >= (mobile ? 30 : 15)) {
      const dt = last ? Math.min((now - last) / 1000, .33) : 0;
      last = now;
      distance += speed * dt;
      const target = IDLE_SPEED * (mobile ? 1.8 : 1);
      speed += (target - speed) * Math.min(1, .03 * dt * 60);
      paint(dt);
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    if (!destroyed && !paused && !document.hidden && !motion.matches) {
      frame = requestAnimationFrame(tick);
    }
  }
  observer.observe(canvas);
  motion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  resize();
  sync();
  return {
    resize,
    pause(value = true) { paused = value; sync(); },
    destroy() {
      destroyed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      motion.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
    }
  };
}
