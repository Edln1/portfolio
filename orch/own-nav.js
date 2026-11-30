const gallery = document.querySelector('#portfolio-field');
const index = gallery?.querySelector('#world-index');
const prefersReduced = matchMedia('(prefers-reduced-motion: reduce)');

function travelToWork() {
  if (!gallery) return;
  const top = scrollY + gallery.getBoundingClientRect().top;
  if (location.hash !== '#portfolio-field') history.pushState(null,'','#portfolio-field');
  window.scrollTo({top,behavior:prefersReduced.matches?'instant':'smooth'});
}

document.addEventListener('click', event => {
  if (!gallery || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const origin = event.target instanceof Element ? event.target : null;
  if (!origin || origin.closest('#portfolio-field')) return;
  const menu = origin.closest('#header-navigation-button,.navigation-mobile__button');
  if (menu?.getAttribute('aria-label') === 'Close showreel') return;
  if (menu && index) {
    event.preventDefault();
    event.stopImmediatePropagation();
    if (!index.open) gallery.querySelector('[data-open-index]').click();
    return;
  }
  const cta = origin.closest('a[href="#portfolio-field"],a[href="/#portfolio-field"],a[href="/clients"],.top-text__cta,.hero-fallback__cta,.work-more a,.cases-fallback__more');
  if (cta) {
    event.preventDefault();
    event.stopImmediatePropagation();
    travelToWork();
  }
}, true);


const siteTitle = "Worlds We Built | Studio Edln";
function keepTitle() { if(document.title !== siteTitle) document.title = siteTitle; }
new MutationObserver(keepTitle).observe(document.head, {childList:true,subtree:true,characterData:true});
keepTitle();
