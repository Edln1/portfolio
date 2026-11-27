export function mountIvantaWorld(content, info, assets, { onWatch, onClose }) {
  content.innerHTML = `
    <section class="ivanta-world" aria-labelledby="project-title">
      <div class="ivanta-world-copy">
        <p class="ivanta-world-type">${info.type}</p>
        <h2 id="project-title">${info.title}</h2>
        <p class="ivanta-world-description">From the canal city of Aurelion to the waterfalls of the Verdant Expanse.</p>
        <div class="ivanta-screenings" role="group" aria-label="Films and scenes"></div>
      </div>
    </section>
    <dialog class="ivanta-screening" aria-labelledby="ivanta-screening-title">
      <div class="ivanta-screening-header">
        <h3 id="ivanta-screening-title"></h3>
        <button type="button" data-close-screening>Back to Ivanta <span aria-hidden="true">×</span></button>
      </div>
      <div class="ivanta-screening-media"></div>
    </dialog>`;

  const screenings = content.querySelector('.ivanta-screenings');
  const viewer = content.querySelector('.ivanta-screening');
  const heading = viewer.querySelector('h3');
  const visual = viewer.querySelector('.ivanta-screening-media');
  const back = viewer.querySelector('[data-close-screening]');
  let currentButton;

  function watch(index, play = false) {
    const item = info.media[index];
    if (!item) return;
    visual.querySelector('video')?.pause();
    currentButton = screenings.children[index];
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

  info.media.forEach((item, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = index === 0 ? 'Watch ' + item.title : item.title;
    if (index === 0) {
      const duration = document.createElement('span');
      duration.textContent = '3:05';
      button.append(duration);
    }
    button.addEventListener('click', () => watch(index, true));
    screenings.append(button);
  });

  back.addEventListener('click', () => viewer.close());
  viewer.addEventListener('close', () => {
    visual.querySelector('video')?.pause();
    visual.replaceChildren();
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
