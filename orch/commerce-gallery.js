const gallery = document.querySelector('#commerce-gallery');

if (gallery) {
  const region = gallery.closest('#portfolio-field');
  const viewport = gallery.querySelector('.commerce-window');
  const cards = [...gallery.querySelectorAll('.commerce-card')];
  const stops = [...gallery.querySelectorAll('[data-commerce-stop]')];
  const count = gallery.querySelector('[data-commerce-count]');
  const name = gallery.querySelector('[data-commerce-name]');
  const type = gallery.querySelector('[data-commerce-type]');
  const visit = gallery.querySelector('[data-commerce-visit]');
  const play = gallery.querySelector('[data-commerce-play]');
  const full = gallery.querySelector('[data-commerce-full]');
  const pageDialog = gallery.querySelector('.commerce-page');
  const pageTitle = pageDialog.querySelector('h3');
  const pageImage = pageDialog.querySelector('img');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const dialogs = [...region.querySelectorAll('dialog')];
  const entries = cards.map(card => ({
    card,
    link: card.querySelector('a'),
    name: card.querySelector('strong').textContent,
    type: card.querySelector('.commerce-card-caption span').textContent,
    video: card.querySelector('video'),
    page: card.dataset.commercePage,
  }));
  const size = entries.length;
  const radius = Math.floor(size / 2);
  let active = 0;
  let drag;
  let dragFrame;
  let ignorePointerClick = false;
  let videoVisible = false;
  let playChoice;

  function updatePlayButton() {
    const { video } = entries[active];
    play.hidden = !video;
    play.textContent = video?.paused ? 'Play preview' : 'Pause preview';
  }

  function showPoster(video) {
    if (!video?.hasAttribute('src')) return;
    video.pause();
    video.removeAttribute('src');
    video.load();
  }

  function startVideo(video) {
    if (!video.hasAttribute('src')) video.src = video.dataset.src;
    video.muted = true;
    video.play().catch(error => {
      if (error.name === 'AbortError' || video !== entries[active].video) return;
      playChoice = false;
      showPoster(video);
      updatePlayButton();
    });
  }

  function syncPlayback() {
    const { video } = entries[active];
    if (!video) return;
    const automatic = region.dataset.motion !== 'off' && !reducedMotion.matches;
    const visible = videoVisible && !document.hidden && !dialogs.some(dialog => dialog.open);
    if (!visible || !(playChoice ?? automatic)) {
      video.pause();
    } else if (video.paused) startVideo(video);
    updatePlayButton();
  }

  function showPage() {
    const { name, page, video } = entries[active];
    if (!page || pageDialog.open) return;
    playChoice = false;
    showPoster(video);
    updatePlayButton();
    pageTitle.textContent = `${name} storefront`;
    if (pageImage.getAttribute('src') !== page) pageImage.src = page;
    pageDialog.showModal();
    pageDialog.scrollTop = 0;
  }

  function setActive(index, animate = true) {
    const next = (index + size) % size;
    const distance = Math.abs(next - active);
    gallery.toggleAttribute('data-animate', animate && (distance <= 1 || distance === size - 1));
    if (distance) {
      const previous = entries[active];
      if (previous.page) showPoster(previous.video);
      else previous.video?.pause();
      playChoice = undefined;
    }
    active = next;

    entries.forEach(({ card, link }, position) => {
      const lane = (position - active + size + radius) % size - radius;
      const current = lane === 0;
      card.style.setProperty('--commerce-lane', lane);
      card.dataset.slot = { '-1': 'previous', 0: 'active', 1: 'next' }[lane] ?? 'away';
      card.setAttribute('aria-hidden', String(!current));
      link.tabIndex = current ? 0 : -1;
      stops[position].tabIndex = current ? 0 : -1;
      if (current) stops[position].setAttribute('aria-current', 'true');
      else stops[position].removeAttribute('aria-current');
    });

    const entry = entries[active];
    name.textContent = entry.name;
    type.textContent = entry.type;
    count.textContent = String(active + 1).padStart(2, '0');
    visit.href = entry.link.href;
    visit.setAttribute('aria-label', `Visit ${entry.name} (opens in a new tab)`);
    gallery.toggleAttribute('data-full-preview', Boolean(entry.page));
    full.hidden = !entry.page;
    updatePlayButton();
    syncPlayback();
  }

  gallery.querySelector('[data-commerce-previous]').addEventListener('click', () => setActive(active - 1));
  gallery.querySelector('[data-commerce-next]').addEventListener('click', () => setActive(active + 1));

  stops.forEach((stop, index) => stop.addEventListener('click', () => setActive(index)));

  play.addEventListener('click', () => {
    const { video } = entries[active];
    playChoice = video.paused;
    if (playChoice) {
      if (!videoVisible) viewport.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      startVideo(video);
    } else video.pause();
    updatePlayButton();
  });
  full.addEventListener('click', showPage);
  pageDialog.querySelector('[data-close-commerce-page]').addEventListener('click', () => pageDialog.close());

  for (const { name, link, page, video } of entries) {
    if (page) {
      link.setAttribute('aria-haspopup', 'dialog');
      link.setAttribute('aria-label', `View the full ${name} storefront`);
    }
    if (!video) continue;
    for (const event of ['play', 'pause', 'error']) video.addEventListener(event, updatePlayButton);
  }
  new IntersectionObserver(([record]) => {
    videoVisible = record.intersectionRatio >= .3;
    region.toggleAttribute('data-commerce-visible', videoVisible);
    syncPlayback();
  }, { threshold: .3 }).observe(viewport);
  document.addEventListener('visibilitychange', syncPlayback);
  reducedMotion.addEventListener('change', syncPlayback);
  const playbackState = new MutationObserver(syncPlayback);
  playbackState.observe(region, { attributeFilter: ['data-motion'] });
  for (const dialog of dialogs) playbackState.observe(dialog, { attributeFilter: ['open'] });

  addEventListener('pointerdown', event => {
    if (event.button !== 0 || !event.isPrimary || !viewport.contains(event.target)) return;
    ignorePointerClick = false;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, dx: 0, width: viewport.clientWidth, started: false };
  }, { capture: true });

  addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    if (!drag.started) {
      const dy = Math.abs(event.clientY - drag.y);
      if (dy > 10 && dy > Math.abs(dx)) {
        drag = undefined;
        return;
      }
      if (Math.abs(dx) < 8) return;
      viewport.setPointerCapture(event.pointerId);
      drag.started = true;
      gallery.dataset.dragging = '';
    }
    drag.dx = dx;
    if (!dragFrame) dragFrame = requestAnimationFrame(() => {
      dragFrame = undefined;
      const limit = drag.width * .54;
      const offset = Math.min(limit, Math.max(-limit, drag.dx));
      viewport.style.setProperty('--commerce-drag', `${offset}px`);
    });
  }, { capture: true, passive: true });

  function finishDrag(event) {
    if (drag?.id !== event.pointerId) return;
    const { started, dx, width } = drag;
    drag = undefined;
    if (!started) return;
    cancelAnimationFrame(dragFrame);
    dragFrame = undefined;
    ignorePointerClick = true;
    delete gallery.dataset.dragging;
    viewport.style.removeProperty('--commerce-drag');
    const travel = event.type === 'pointerup' && Math.abs(dx) > Math.min(64, width * .11);
    setActive(active + (travel ? -Math.sign(dx) : 0));
  }

  for (const event of ['pointerup', 'pointercancel']) addEventListener(event, finishDrag, { capture: true });

  viewport.addEventListener('click', event => {
    if (ignorePointerClick && event.detail > 0) {
      ignorePointerClick = false;
      event.preventDefault();
      return;
    }
    if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
    const card = event.target.closest('.commerce-card');
    if (!card) return;
    const index = cards.indexOf(card);
    if (index === active && !entries[active].page) return;
    event.preventDefault();
    if (index === active) showPage();
    else setActive(index);
  });

  gallery.addEventListener('keydown', event => {
    if (event.target.closest('dialog') || event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
    const index = { ArrowLeft: active - 1, ArrowRight: active + 1, Home: 0, End: size - 1 }[event.key];
    if (index === undefined) return;
    event.preventDefault();
    setActive(index);
    if (event.target.matches('[data-commerce-stop]')) stops[active].focus({ preventScroll: true });
    if (event.target.closest('.commerce-card')) entries[active].link.focus({ preventScroll: true });
  });

  gallery.dataset.ready = '';
  for (const element of gallery.querySelectorAll('[hidden]:not([data-commerce-play], [data-commerce-full])')) element.hidden = false;
  setActive(0, false);

  if (document.documentElement.hasAttribute('data-commerce-entry')) {
    window.__psScrollHold?.release();
    const alignEntry = () => {
      if (location.hash === '#commerce-gallery') gallery.scrollIntoView({ behavior: 'instant' });
    };
    // The entrance can reset scroll while its mobile layout is initializing.
    const startup = new AbortController();
    const options = { passive: true, signal: startup.signal };
    const restoreEntry = () => {
      const top = gallery.getBoundingClientRect().top;
      if (!startup.signal.aborted && (top > 140 || top < -140)) alignEntry();
    };
    for (const event of ['pointerdown', 'touchstart', 'wheel', 'keydown']) {
      addEventListener(event, () => startup.abort(), options);
    }
    const settle = setInterval(restoreEntry, 240);
    startup.signal.addEventListener('abort', () => clearInterval(settle), { once: true });
    setTimeout(() => startup.abort(), 3200);
    requestAnimationFrame(alignEntry);
    if (document.readyState !== 'complete') addEventListener('load', restoreEntry, { once: true, signal: startup.signal });
  }
}
