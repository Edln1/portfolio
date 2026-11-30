export function mountIvantaWorld(content, info, assets, { onWatch, onClose }) {
  const [film, ...scenes] = info.media;
  const sceneDescriptions = {
    deer: 'A herd crosses the valley beneath the waterfalls of the Verdant Expanse.',
    'astral-gates': 'A passage through an observatory lined with gold and stone.',
  };

  content.innerHTML = `
    <section class="ivanta-world" aria-labelledby="project-title">
      <div class="ivanta-world-copy">
        <p class="ivanta-world-type">${info.type}</p>
        <h2 id="project-title">${info.title}</h2>
        <p class="ivanta-world-subtitle">The Astral Host</p>
        <p class="ivanta-world-description">Explore a fantasy world that stretches from the canals of Aurelion and the falls of the Verdant Expanse to gates among the stars.</p>
        <div class="ivanta-hero-actions">
          <button class="ivanta-film-trigger" type="button" data-ivanta-watch="0" aria-haspopup="dialog">
            <span class="ivanta-play-icon" aria-hidden="true"></span>
            <span>Watch the film<small>${film.title} · 3 min</small></span>
          </button>
          <button class="ivanta-explore" type="button">Explore the world <span aria-hidden="true">↓</span></button>
        </div>
      </div>
    </section>
    <section class="ivanta-chapter" aria-labelledby="ivanta-scenes-title">
      <h3 id="ivanta-scenes-title" tabindex="-1">Scenes from ${film.title}</h3>
      <div class="ivanta-scenes">
        ${scenes.map((item, index) => `
          <button class="ivanta-scene" type="button" data-ivanta-watch="${index + 1}" aria-haspopup="dialog">
            <span class="ivanta-scene-art">
              <img src="${assets}${item.poster}" width="1280" height="720" alt="" loading="lazy" decoding="async">
              <span class="ivanta-play-icon" aria-hidden="true"></span>
            </span>
            <span class="ivanta-scene-name">${item.title}</span>
            <span class="ivanta-scene-description">${sceneDescriptions[item.key]}</span>
          </button>`).join('')}
      </div>
    </section>
    <section class="ivanta-chapter ivanta-art" aria-labelledby="ivanta-art-title">
      <h3 id="ivanta-art-title">World &amp; characters</h3>
      <div class="ivanta-art-grid">
        <figure>
          <img src="${assets}ivanta-astral-light.webp" width="1440" height="810" alt="Celestial diagrams over a city rising above the clouds" loading="lazy" decoding="async">
          <figcaption><span>The Astral Host</span><small>World concept art</small></figcaption>
        </figure>
        <figure>
          <img src="${assets}ivanta-cast.webp" width="1672" height="941" alt="Ivanta’s lead characters against floating architecture and a star-filled sky" loading="lazy" decoding="async">
          <figcaption><span>The cast</span><small>Character key art</small></figcaption>
        </figure>
      </div>
    </section>
    <dialog class="ivanta-screening" aria-labelledby="ivanta-screening-title">
      <div class="ivanta-screening-header">
        <h3 id="ivanta-screening-title"></h3>
        <button type="button" data-close-screening>Back to Ivanta <span aria-hidden="true">×</span></button>
      </div>
      <div class="ivanta-screening-media"></div>
    </dialog>`;

  const triggers = [...content.querySelectorAll('[data-ivanta-watch]')];
  const explore = content.querySelector('.ivanta-explore');
  const sceneHeading = content.querySelector('#ivanta-scenes-title');
  const viewer = content.querySelector('.ivanta-screening');
  const heading = viewer.querySelector('h3');
  const visual = viewer.querySelector('.ivanta-screening-media');
  const back = viewer.querySelector('[data-close-screening]');
  let currentButton;

  function releaseVideo() {
    const video = visual.querySelector('video');
    if (!video) return;
    video.pause();
    video.removeAttribute('src');
    video.load();
    video.remove();
  }

  function watch(index, play = false) {
    const item = info.media[index];
    if (!item) return;
    releaseVideo();
    currentButton = triggers[index];
    heading.textContent = item.title;
    const video = document.createElement('video');
    video.controls = true;
    video.playsInline = true;
    video.preload = 'metadata';
    video.poster = assets + item.poster;
    video.src = assets + item.file;
    video.setAttribute('aria-label', item.title);
    visual.replaceChildren(video);
    if (!viewer.open) viewer.showModal();
    back.focus({ preventScroll: true });
    onWatch(index, item.key);
    if (play) video.play().catch(() => {});
  }

  triggers.forEach(button => {
    button.addEventListener('click', () => watch(Number(button.dataset.ivantaWatch), true));
  });
  explore.addEventListener('click', () => {
    const reduced = content.closest('[data-motion="off"]');
    sceneHeading.focus({ preventScroll: true });
    sceneHeading.scrollIntoView({ block: 'start', behavior: reduced ? 'instant' : 'smooth' });
  });

  back.addEventListener('click', () => viewer.close());
  viewer.addEventListener('close', () => {
    releaseVideo();
    currentButton?.focus({ preventScroll: true });
    onClose();
  });
  return { watch };
}

export function mountOnsiteTour(content, url, title) {
  const tour = document.createElement('dialog');
  tour.className = 'stride-tour';
  tour.setAttribute('aria-label', title);
  tour.innerHTML = `
    <div class="stride-tour-header">
      <button type="button">Back to Stride <span aria-hidden="true">×</span></button>
      <a target="_blank" rel="noopener">Open the live page</a>
    </div>`;
  const back = tour.querySelector('button');
  const direct = tour.querySelector('a');
  direct.href = url;
  content.append(tour);
  let trigger;

  back.addEventListener('click', () => tour.close());
  tour.addEventListener('close', () => {
    tour.querySelector('iframe')?.remove();
    trigger?.focus({ preventScroll: true });
  });

  return button => {
    if (tour.open) return;
    trigger = button;
    const frame = document.createElement('iframe');
    frame.title = title;
    frame.src = url;
    frame.allow = 'autoplay; fullscreen';
    tour.append(frame);
    tour.showModal();
    back.focus({ preventScroll: true });
  };
}
