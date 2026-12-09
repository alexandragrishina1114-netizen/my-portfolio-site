const prototypeFrame = document.getElementById('prototypeFrame');
const prototypeLinks = [...document.querySelectorAll('[data-prototype-target]')];
const prototypeRoot = document.documentElement;

const targetSelectors = {
  about: '#about',
  task: '#tasks',
  materials: '#brochures',
  stage: '#stage',
  result: '#result'
};

function resizePrototypeFrame() {
  const doc = prototypeFrame.contentDocument;
  if (!doc) return;
  doc.documentElement.style.setProperty('--prototype-frame-width', `${prototypeFrame.clientWidth}px`);
  const hero = doc.querySelector('.case-hero');
  if (hero && window.innerWidth > 900) {
    prototypeRoot.style.setProperty('--prototype-hero-height', `${hero.getBoundingClientRect().height}px`);
  } else {
    prototypeRoot.style.removeProperty('--prototype-hero-height');
  }
  const height = Math.max(doc.documentElement.scrollHeight, doc.body.scrollHeight);
  prototypeFrame.style.height = `${height}px`;
}

function updatePrototypeNavigation() {
  const doc = prototypeFrame.contentDocument;
  if (!doc) return;

  const frameTop = prototypeFrame.getBoundingClientRect().top;
  const hero = doc.querySelector('.case-hero');
  if (hero) {
    const heroBottom = frameTop + hero.getBoundingClientRect().bottom;
    prototypeRoot.classList.toggle('prototype-case--scrolled', heroBottom <= 180);
  }

  const marker = window.innerHeight * .32;
  let activeKey = prototypeLinks[0]?.dataset.prototypeTarget;

  Object.entries(targetSelectors).forEach(([key, selector]) => {
    const section = doc.querySelector(selector);
    if (section && frameTop + section.getBoundingClientRect().top <= marker) {
      activeKey = key;
    }
  });

  prototypeLinks.forEach((link) => {
    link.setAttribute('aria-current', link.dataset.prototypeTarget === activeKey ? 'true' : 'false');
  });
}

let navigationTicking = false;
function requestNavigationUpdate() {
  if (navigationTicking) return;
  navigationTicking = true;
  window.requestAnimationFrame(() => {
    updatePrototypeNavigation();
    navigationTicking = false;
  });
}

function prepareOriginalCase() {
  const doc = prototypeFrame.contentDocument;
  if (!doc) return;

  const style = doc.createElement('style');
  style.textContent = `
    html, body {
      width: var(--prototype-frame-width, 100%) !important;
      max-width: var(--prototype-frame-width, 100%) !important;
      background: transparent !important;
      overflow: hidden !important;
    }
    .portfolio-header, .site-header, .section-3, .branding-case-nav { display: none !important; }
    .branding-hero-shell {
      width: 100% !important;
      margin: 0 !important;
      padding: 0 !important;
      background: transparent !important;
    }
    .case-hero { grid-template-columns: minmax(0, 1fr) !important; }
    .case-hero__info { display: none !important; }
    .div-block-17.div-block-112.div-block-189, .ag-site-footer { display: none !important; }
    .w-lightbox-backdrop {
      position: absolute !important;
      top: var(--prototype-lightbox-top, 0px) !important;
      right: 0 !important;
      bottom: auto !important;
      left: 0 !important;
      height: var(--prototype-lightbox-height, 100vh) !important;
    }
    .w-lightbox-container, .w-lightbox-content, .w-lightbox-view, .w-lightbox-view::before {
      height: var(--prototype-lightbox-height, 100vh) !important;
    }
    .w-lightbox-group, .w-lightbox-group .w-lightbox-view, .w-lightbox-group .w-lightbox-view::before {
      height: calc(var(--prototype-lightbox-height, 100vh) - 5rem) !important;
    }
    .w-lightbox-image {
      max-width: 100% !important;
      max-height: calc(var(--prototype-lightbox-height, 100vh) - 5rem) !important;
    }
    .w-webflow-badge { display: none !important; }
  `;
  doc.head.appendChild(style);

  Object.entries(targetSelectors).forEach(([id, selector]) => {
    const element = doc.querySelector(selector);
    if (element) element.dataset.prototypeSection = id;
  });

  const observer = new ResizeObserver(resizePrototypeFrame);
  observer.observe(doc.documentElement);
  observer.observe(doc.body);
  doc.querySelectorAll('img, video').forEach((media) => {
    media.addEventListener('load', resizePrototypeFrame);
    media.addEventListener('loadedmetadata', resizePrototypeFrame);
  });

  function syncLightbox() {
    const backdrop = doc.querySelector('.w-lightbox-backdrop');
    if (!backdrop) return;
    const frameTop = prototypeFrame.getBoundingClientRect().top + window.scrollY;
    const top = Math.max(0, window.scrollY - frameTop);
    backdrop.style.setProperty('--prototype-lightbox-top', `${top}px`);
    backdrop.style.setProperty('--prototype-lightbox-height', `${window.innerHeight}px`);
  }

  const lightboxObserver = new MutationObserver(syncLightbox);
  lightboxObserver.observe(doc.body, { childList: true, subtree: true });
  window.addEventListener('scroll', syncLightbox, { passive: true });
  window.addEventListener('resize', syncLightbox);

  resizePrototypeFrame();
  updatePrototypeNavigation();
}

prototypeFrame.addEventListener('load', prepareOriginalCase);
window.addEventListener('scroll', requestNavigationUpdate, { passive: true });
window.addEventListener('resize', requestNavigationUpdate);

prototypeLinks.forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    const key = link.dataset.prototypeTarget;
    const selector = targetSelectors[key];
    const target = prototypeFrame.contentDocument?.querySelector(selector);
    if (!target) return;

    prototypeLinks.forEach((item) => {
      item.setAttribute('aria-current', item === link ? 'true' : 'false');
    });

    const frameTop = prototypeFrame.getBoundingClientRect().top + window.scrollY;
    const targetTop = target.getBoundingClientRect().top;
    window.scrollTo({ top: Math.max(0, frameTop + targetTop - 24), behavior: 'smooth' });
  });
});
