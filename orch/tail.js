import { mountIvantaWorld, mountOnsiteTour } from './ivanta-case.js';
import { mountAvaSpace } from './ava-deep-space.js';

const frame = (file, title, category) => ({ file, title, category });
const movie = (file, poster, title, category, key) => ({ file, poster, title, category, key });
const worlds = {
  ivanta: {
    title: 'Ivanta', type: 'Fantasy MMORPG · In development',
    text: 'Honour 8894 is a short film set in the world of Ivanta, a fantasy MMORPG in development.',
    media: [
      movie('ivanta-honour-8894.mp4', 'ivanta-honour-poster.webp', 'Honour 8894', 'Full film · 3:05', 'film'),
      movie('ivanta-deer.mp4', 'ivanta-deer.webp', 'Running deer', 'Scene from Honour 8894', 'deer'),
      movie('ivanta-observatory.mp4', 'ivanta-observatory.webp', 'Astral gates', 'Scene from Honour 8894', 'astral-gates')
    ]
  },
  synapses: {
    title: 'Synapses / Ava', type: 'AI companion · Product and motion design',
    text: 'Chat and connected tools in one workspace.',
    url: 'https://research.synapses.cloud/', link: 'Visit Synapses',
    media: [
      frame('synapses-chat.webp', 'Synapses chat', 'Desktop product interface'),
      movie('synapses-tools-silent.mp4', 'synapses-connections.webp', 'Connected tools', 'Motion design')
    ]
  },
  stride: {
    title: 'Stride Robotics', type: 'Digital showroom',
    text: 'A catalogue for humanoid robots, legged platforms, and smart hardware. Visitors can browse specifications, check starting prices where available, and request a quote.',
    url: 'https://stride.synapses.cloud/range.html', link: 'Browse the range',
    tour: 'https://stride.synapses.cloud/onero-h1',
    media: [
      frame('stride-cover.webp', 'Unitree G1', 'Catalogue artwork'),
      frame('stride-detail.webp', 'Product range', 'Catalogue screenshot'),
      movie('portal-stride.mp4', 'stride-cover.webp', 'ONERO H1', 'Manufacturer demonstration')
    ]
  },
  offlist: {
    title: 'Offlist', type: 'The Object Shop',
    text: 'An editorial storefront for useful finds such as foldable totes and everyday carry. The private preview brings together the Picks feed, category browsing, and a submission and review flow for independent sellers.',
    url: 'https://offlist-object-shop.edln.chatgpt.site/picks/', link: 'Open Offlist preview',
    media: [
      frame('offlist-cover.webp', 'The Object Shop', 'Brand artwork'),
      frame('offlist-detail.webp', 'Worth a second look', 'Storefront screenshot')
    ]
  },
  vr: {
    title: 'Lakeside Commons', type: 'Social VR game · Prototype',
    text: 'The White Loft is the first home in our social VR game. In the desktop prototype, you can walk across the double-height great room, reach the terrace through the glass garden room, and play local video on the big screen. Shared viewing and travel between worlds are part of the game’s direction.',
    url: 'https://white-loft-living-preview.edln.chatgpt.site/', link: 'Open VR prototype preview',
    media: [
      frame('lakeside-interior-hero.webp', 'White Loft lounge', 'Desktop prototype capture'),
      frame('vr-concept.webp', 'White Loft', 'Concept art'),
      frame('vr-sofa.webp', 'From the sofa', 'Desktop prototype capture')
    ]
  }
};

const ids = Object.keys(worlds);
function openCase(id, opener, mediaKey) {
  const info = worlds[id];
  if (!info) return;
  const matchingMedia = mediaKey ? info.media.findIndex(item => item.key === mediaKey) : -1;
  const initialMedia = id === 'ivanta' ? matchingMedia : Math.max(matchingMedia, 0);
  if (activeCase === id && project.open && activeMediaIndex === initialMedia) return;
  if (opener) caseOpener = opener;
  if (guide.open) guide.close();
  caseSky?.destroy();
  caseSky = null;
  projectContent.querySelector('video')?.pause();
  const current = id;
  activeCase = id;
  setWorld(id);
  projectContent.dataset.projectView = id;
  if (id === 'ivanta') {
    activeMediaIndex = -1;
    const worldView = mountIvantaWorld(projectContent, info, assets, {
      onWatch(index, key) {
        activeMediaIndex = index;
        history.replaceState(history.state, '', '#project-ivanta/' + key);
      },
      onClose() {
        if (activeCase !== 'ivanta' || !project.open) return;
        activeMediaIndex = -1;
        history.replaceState(history.state, '', '#project-ivanta');
      }
    });
    showProject();
    if (initialMedia >= 0) worldView.watch(initialMedia);
    return;
  }
  const optionsInCopy = id === 'synapses';
  const optionsMarkup = '<div class="project-options" role="group" aria-label="Choose a view"></div>';
  projectContent.innerHTML = `
    ${optionsInCopy ? '<canvas class="synapses-case-sky" aria-hidden="true"></canvas>' : ''}
    <section class="project-stage">
      <div class="project-visual"></div>
      <div class="project-copy">
        <p class="eyebrow">${info.type}</p>
        <h2 id="project-title">${info.title}</h2>
        <p>${info.text}</p>
        ${optionsInCopy ? optionsMarkup : ''}
        ${info.tour ? '<button type="button" class="project-link stride-h1-link" data-open-h1>Explore ONERO H1</button>' : ''}
        ${info.url ? `<a class="project-link" href="${info.url}" target="_blank" rel="noopener">${info.link}</a>` : ''}
      </div>
    </section>
    ${optionsInCopy ? '' : optionsMarkup}
    <p class="project-caption" aria-live="polite"></p>`;
  const visual = projectContent.querySelector('.project-visual');
  const display = projectContent.querySelector('.project-stage');
  const options = projectContent.querySelector('.project-options');
  const caption = projectContent.querySelector('.project-caption');
  const tourTrigger = projectContent.querySelector('[data-open-h1]');
  if (tourTrigger) {
    const openTour = mountOnsiteTour(projectContent, info.tour, 'ONERO H1 at Stride Robotics');
    tourTrigger.addEventListener('click', () => openTour(tourTrigger));
  }

  const buttons = info.media.map((item, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = item.title;
    button.addEventListener('click', () => {
      choose(index);
      const behavior = isMotionOn() ? 'smooth' : 'instant';
      if (optionsInCopy) project.scrollTo({ top: 0, behavior });
      else display.scrollIntoView({ block: 'start', behavior });
    });
    if (info.media.length > 1) options.append(button);
    return button;
  });

  function choose(index) {
    if (activeCase !== current) return;
    const item = info.media[index];
    activeMediaIndex = index;
    visual.querySelector('video')?.pause();
    display.dataset.film = String(Boolean(item.poster));
    if (item.poster) {
      const video = document.createElement('video');
      video.controls = true;
      video.playsInline = true;
      video.preload = 'metadata';
      video.poster = assets + item.poster;
      video.src = assets + item.file;
      video.setAttribute('aria-label', item.title);
      visual.replaceChildren(video);
    } else {
      const image = new Image();
      image.src = assets + item.file;
      image.alt = item.title + ' · ' + item.category;
      visual.replaceChildren(image);
    }
    caption.textContent = item.category + ' · ' + item.title;
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  }

  choose(initialMedia);
  showProject();
  if (optionsInCopy) {
    caseSky = mountAvaSpace(projectContent.querySelector('.synapses-case-sky'));
    caseSky.pause(!isMotionOn());
  }
}

function showProject() {
  if (!project.open) project.showModal();
  project.scrollTop = 0;
  project.querySelector('[data-close-project]').focus({ preventScroll: true });
  modalState();
}

function selectCase(id, opener, replace = false) {
  if (!worlds[id]) return;
  const hash = '#project-' + id;
  if (location.hash !== hash) history[replace ? 'replaceState' : 'pushState']({ worldCase: true }, '', hash);
  openCase(id, opener);
}

function closeCase() {
  if (history.state?.worldCase) {
    history.back();
  } else {
    const destination = activeCase || 'worlds';
    history.replaceState(null, '', '#' + destination);
    project.close();
    document.getElementById(destination)?.scrollIntoView({ block: 'center', behavior: 'instant' });
  }
}

function syncLocation() {
  const id = location.hash.slice(1);
  const [casePath, mediaKey] = id.split('/', 2);
  const world = casePath.startsWith('project-') ? casePath.slice(8) : '';
  if (Object.hasOwn(worlds, world)) openCase(world, undefined, mediaKey);
  else {
    if (project.open) project.close();
    if (worlds[id]) {
      jumpTarget = { id, until: performance.now() + 1400 };
      setWorld(id);
    }
  }
}


const region = document.querySelector('#portfolio-field');
const waveCanvas = region.querySelector('#world-wave');
const guide = region.querySelector('#world-index');
const project = region.querySelector('#project');
const projectContent = region.querySelector('#project-content');
const motionToggle = region.querySelector('#motion-toggle');
const root = document.documentElement;
const motionMedia = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = value => Math.min(1, Math.max(0, value));
const assets = '/orch/assets/';

const planes = [...region.querySelectorAll('.project-plane')].map((el, index) => ({
  el,index,element:el.querySelector('.case-surface'),media:el.querySelector('video,img'),visible:false
}));
const imagePlanes = planes.filter(({ media }) => media instanceof HTMLImageElement);
const videoPlanes = planes.filter(({ media }) => media instanceof HTMLVideoElement);
let chosenMotion;
try { chosenMotion = localStorage.getItem('worlds-orch-motion'); } catch {}
let pendingFrame = 0;
let waves;
let inField = false;
let width = 1;
let viewport = 1;
let pointerX = .42;
let pointerY = .63;
let activeWorld = 'arrival';
let activeCase = null;
let caseSky = null;
let activeMediaIndex = 0;
let caseOpener;
let jumpTarget;
let travelTimer;
let waveLoad;

function emit(type, detail) {
  document.dispatchEvent(new CustomEvent('museum:' + type, { detail }));
}

function isMotionOn() {
  return chosenMotion !== 'off' && !motionMedia.matches;
}

function requestDraw() {
  if (!pendingFrame && !document.hidden) pendingFrame = requestAnimationFrame(draw);
}

function setMotion() {
  const enabled = isMotionOn();
  region.dataset.motion = enabled ? 'on' : 'off';
  motionToggle.textContent = motionMedia.matches ? 'Reduced motion active' : enabled ? 'Pause motion' : 'Resume motion';
  motionToggle.disabled = motionMedia.matches;
  caseSky?.pause(!enabled);
  syncVideo();
  requestDraw();
}

function size() {
  width = Math.max(innerWidth, 1);
  viewport = Math.max(innerHeight, 1);
  requestDraw();
}

function updatePointer(event) {
  pointerX = clamp(event.clientX / width);
  pointerY = clamp(event.clientY / viewport);
  if (inField && !event.target.closest?.('#commerce-gallery')) requestDraw();
}

function syncVideo() {
  const allow = inField && isMotionOn() && !document.hidden && !guide.open && !project.open;
  for (const { el, media, visible } of planes) {
    if (!(media instanceof HTMLVideoElement)) continue;
    if (allow && visible) {
      if (!media.hasAttribute('src')) media.src = media.dataset.src;
      if (media.paused && el.dataset.playing !== 'requested') {
        el.dataset.playing = 'requested';
        media.play().catch(() => { el.dataset.playing = 'idle'; });
      }
    } else {
      media.pause();
      el.dataset.playing = 'idle';
    }
  }
}

function revealVideoCards(enabled) {
  // Shape the edge of one native surface as it enters the viewport.
  for (const plane of videoPlanes) {
    const { element } = plane;
    const top = enabled ? element.getBoundingClientRect().top : viewport;
    const progress = clamp((viewport - top) / (viewport * .58));
    if (progress === plane.revealProgress) continue;
    plane.revealProgress = progress;
    if (progress <= 0 || progress >= 1) {
      if (element.style.clipPath) element.style.removeProperty('clip-path');
      continue;
    }
    const depth = 32 * (1 - progress) ** 2;
    const swell = Math.sin(progress * Math.PI);
    const edge = Array.from({ length: 25 }, (_, index) => {
      const x = index / 24;
      const curve = Math.sin((x * 2.1 - progress * 1.65) * Math.PI);
      const y = depth + swell * (10 + 9 * curve);
      return `${(x * 100).toFixed(2)}% ${y.toFixed(2)}%`;
    });
    element.style.clipPath = `polygon(${edge.join(', ')}, 100% 100%, 0 100%)`;
  }
}

function configureGraphics() {
  if (!waveLoad) {
    waveLoad = import('./orch-wave.js').then(({ createWaveLayer }) => {
      waves = createWaveLayer(waveCanvas, imagePlanes);
      requestDraw();
    }).catch(() => {});
  }
}

function setWorld(id, audible = true) {
  if (id === activeWorld) return;
  const from = activeWorld;
  activeWorld = id;
  root.dataset.world = id;
  clearTimeout(travelTimer);
  if (audible && isMotionOn()) {
    emit('travel', { phase:'start',from,to:id });
    travelTimer = setTimeout(() => emit('travel',{ phase:'arrive',from,to:id }),390);
  }
  emit('worldchange',{ world:id });
}

function draw() {
  pendingFrame = 0;
  if (document.hidden) return;
  const box = region.getBoundingClientRect();
  const entered = box.top < viewport && box.bottom > 0;
  if (entered !== inField) {
    inField = entered;
    region.toggleAttribute('data-active', entered);
    if (!entered) {
      waves?.disable?.();
    }
    syncVideo();
  }
  if (!entered) {
    revealVideoCards(false);
    region.style.setProperty('--orch-alpha', '0');
    return;
  }

  const visibility = clamp((viewport - box.top) / (viewport * .48));
  region.style.setProperty('--orch-alpha', visibility.toFixed(3));
  const motion = isMotionOn();
  let nearest = -1;
  let best = viewport * .73;
  let hasVisiblePlane = false;
  for (const { el,index } of planes) {
    const rect = el.getBoundingClientRect();
    hasVisiblePlane ||= rect.bottom > 0 && rect.top < viewport;
    const distance = Math.abs(rect.top + rect.height * .49 - viewport * .50);
    if (distance < best) {
      nearest = index;
      best = distance;
    }
  }
  if (jumpTarget && performance.now() < jumpTarget.until) nearest = ids.indexOf(jumpTarget.id);
  const galleryVisible = !project.open && !guide.open;
  revealVideoCards(galleryVisible && motion && hasVisiblePlane);
  if (galleryVisible) setWorld(ids[nearest] || 'arrival', false);
  if (galleryVisible && hasVisiblePlane) {
    configureGraphics();
    waves?.update({ motion,scroll:window.scrollY,pointerX,pointerY });
    if (motion) requestDraw();
  } else {
    waves?.disable?.();
  }
}

function modalState() {
  if (guide.open || project.open) waves?.disable?.();
  syncVideo();
  emit('projection',{open:guide.open||project.open});
  requestDraw();
}

const visible = new IntersectionObserver(entries => {
  for (const record of entries) {
    const plane = planes.find(item => item.el === record.target);
    if (plane) plane.visible = record.isIntersecting && record.intersectionRatio >= .20;
  }
  syncVideo();
  requestDraw();
}, {threshold:[.20,.35]});
for (const {el,index} of planes) {
  visible.observe(el);
  el.querySelector('.case-media').addEventListener('pointerenter',() => emit('inspecting',{index}));
}

region.addEventListener('click', event => {
  const link = event.target.closest('a[data-project]');
  if (!link || event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
  event.preventDefault();
  selectCase(link.dataset.project, link);
});

region.querySelector('[data-open-index]').addEventListener('click', () => { guide.showModal(); modalState(); });
region.querySelector('[data-close-index]').addEventListener('click', () => guide.close());
guide.addEventListener('close',modalState);
guide.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link) {
    if (event.target === guide) guide.close();
    return;
  }
  guide.close();
  const id = link.hash.slice(1);
  if (!worlds[id]) return;
  event.preventDefault();
  if (location.hash !== link.hash) history.pushState(null, '', link.hash);
  jumpTarget = { id,until:performance.now() + 1800 };
  setWorld(id);
  const box = region.querySelector('#' + id).getBoundingClientRect();
  scrollTo({ top:scrollY + box.top - Math.max(0,(viewport - box.height) / 2),behavior:isMotionOn() ? 'smooth' : 'instant' });
});
project.querySelector('[data-close-project]').addEventListener('click',closeCase);
project.addEventListener('cancel',event => { event.preventDefault(); closeCase(); });
project.addEventListener('close',() => {
  projectContent.querySelector('video')?.pause();
  activeCase = null;
  caseSky?.destroy();
  caseSky = null;
  projectContent.querySelector('dialog[open]')?.close();
  caseOpener?.focus({preventScroll:true});
  caseOpener = null;
  modalState();
});
function rotateCase(direction) {
  if (!activeCase) return;
  const position = (ids.indexOf(activeCase) + ids.length + direction) % ids.length;
  selectCase(ids[position],null,true);
}
project.querySelector('[data-previous]').addEventListener('click',() => rotateCase(-1));
project.querySelector('[data-next]').addEventListener('click',() => rotateCase(1));
motionToggle.addEventListener('click',() => {
  chosenMotion = isMotionOn() ? 'off' : 'on';
  try { localStorage.setItem('worlds-orch-motion',chosenMotion); } catch {}
  setMotion();
});
motionMedia.addEventListener('change',setMotion);
window.addEventListener('hashchange',syncLocation);
window.addEventListener('popstate',syncLocation);
window.addEventListener('scroll',requestDraw,{passive:true});
window.addEventListener('resize',size,{passive:true});
window.addEventListener('pointermove',updatePointer,{passive:true});
document.addEventListener('visibilitychange',() => {syncVideo();requestDraw();});
new ResizeObserver(size).observe(region);
size();
setMotion();
syncLocation();

