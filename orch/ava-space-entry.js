import { mountAvaSpace } from './ava-deep-space.js';

const canvas = document.querySelector('#wwb-deep-space canvas');
const gallery = document.querySelector('#portfolio-field');

if (canvas) {
  const background = mountAvaSpace(canvas);
  if (gallery) {
    const projectDialog = gallery.querySelector('#project');
    const updateMotion = () => background.pause(gallery.dataset.motion === 'off' || projectDialog?.open);
    const observer = new MutationObserver(updateMotion);
    observer.observe(gallery, {
      attributes: true,
      attributeFilter: ['data-motion']
    });
    if (projectDialog) observer.observe(projectDialog, { attributes: true, attributeFilter: ['open'] });
    updateMotion();
  }
}

