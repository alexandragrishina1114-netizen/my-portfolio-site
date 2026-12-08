const analysis = document.querySelector('.healthtech-analysis');

if (analysis) {
  const tabs = [...analysis.querySelectorAll('[role="tab"]')];
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));
  const previous = analysis.querySelector('[data-analysis-direction="-1"]');
  const next = analysis.querySelector('[data-analysis-direction="1"]');
  let current = 0;

  function showScreen(index, moveToSection = false) {
    if (index < 0 || index >= tabs.length) return;

    current = index;
    tabs.forEach((tab, tabIndex) => {
      const active = tabIndex === current;
      tab.classList.toggle('is-current', active);
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[tabIndex].hidden = !active;
    });

    previous.disabled = current === 0;
    next.disabled = current === tabs.length - 1;
    tabs[current].scrollIntoView({ behavior: 'instant', block: 'nearest', inline: 'nearest' });

    if (moveToSection) {
      tabs[current].focus({ preventScroll: true });
      analysis.scrollIntoView({
        behavior: 'instant',
        block: 'start'
      });
    }
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => showScreen(index));
    tab.addEventListener('keydown', (event) => {
      const destination = {
        ArrowLeft: (index - 1 + tabs.length) % tabs.length,
        ArrowRight: (index + 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1
      }[event.key];

      if (destination === undefined) return;
      event.preventDefault();
      showScreen(destination);
      tabs[destination].focus();
    });
  });

  previous.addEventListener('click', () => showScreen(current - 1, true));
  next.addEventListener('click', () => showScreen(current + 1, true));
}

const resultStack = document.querySelector('[data-result-stack]');

if (resultStack) {
  const cards = new Map(
    [...resultStack.querySelectorAll('[data-result-card]')].map((card) => [card.dataset.resultCard, card])
  );
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function setPreviewExpanded(figure, expanded) {
    const button = figure.querySelector('[data-preview-toggle]');
    if (!button) return;

    figure.classList.toggle('is-expanded', expanded);
    button.setAttribute('aria-expanded', String(expanded));
    button.textContent = expanded ? 'Свернуть макет ↑' : 'Развернуть макет ↓';
  }

  document.querySelectorAll('[data-preview-toggle]').forEach((button) => {
    button.addEventListener('click', () => {
      const figure = button.closest('figure');
      const expanded = !figure.classList.contains('is-expanded');
      setPreviewExpanded(figure, expanded);
      button.scrollIntoView({ block: 'nearest' });
    });
  });

  function showResultVersion(version, userInitiated = false) {
    if (!cards.has(version)) return;

    cards.forEach((card, name) => {
      const active = name === version;
      setPreviewExpanded(card, false);
      card.toggleAttribute('data-front', active);
      card.toggleAttribute('inert', !active);
      card.setAttribute('aria-hidden', String(!active));
    });

    if (!userInitiated) return;

    history.replaceState(null, '', version === 'accessible' ? '#accessible-version' : '#result');
    resultStack.scrollIntoView({
      behavior: prefersReducedMotion.matches ? 'instant' : 'smooth',
      block: 'start'
    });
    cards.get(version).querySelector('[data-result-switch]').focus({ preventScroll: true });
  }

  resultStack.querySelectorAll('[data-result-switch]').forEach((button) => {
    button.addEventListener('click', () => showResultVersion(button.dataset.resultSwitch, true));
  });

  window.addEventListener('hashchange', () => {
    if (location.hash === '#accessible-version') showResultVersion('accessible');
    if (location.hash === '#result') showResultVersion('standard');
  });

  showResultVersion(location.hash === '#accessible-version' ? 'accessible' : 'standard');
}

const lightbox = document.querySelector('.healthtech-lightbox');

if (lightbox && typeof lightbox.showModal === 'function') {
  const fullImage = lightbox.querySelector('img');
  const scrollArea = lightbox.querySelector('.healthtech-lightbox__scroll');

  document.querySelectorAll('.healthtech-analysis__image-link, .healthtech-result__image-link, .healthtech-gallery__image').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      fullImage.alt = link.querySelector('img').alt;
      fullImage.src = link.href;
      lightbox.showModal();
      scrollArea.scrollTop = 0;
    });
  });

  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) lightbox.close();
  });
}

document.querySelectorAll('.healthtech-stages').forEach((stages) => {
  const track = stages.querySelector('.healthtech-stages__track');
  const previous = stages.querySelector('[data-stage-direction="-1"]');
  const next = stages.querySelector('[data-stage-direction="1"]');

  function updateStageArrows() {
    previous.disabled = track.scrollLeft <= 1;
    next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
  }

  stages.querySelectorAll('[data-stage-direction]').forEach((button) => {
    button.addEventListener('click', () => {
      const firstCard = track.firstElementChild;
      const gap = parseFloat(getComputedStyle(track).columnGap);
      const distance = firstCard.offsetWidth + gap;
      track.scrollBy({
        left: distance * Number(button.dataset.stageDirection),
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
      });
    });
  });

  let drag = null;

  track.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    drag = { id: event.pointerId, startX: event.clientX, startScroll: track.scrollLeft };
  });

  track.addEventListener('dragstart', (event) => event.preventDefault());

  track.addEventListener('pointermove', (event) => {
    if (drag?.id !== event.pointerId || !(event.buttons & 1)) return;
    const distance = event.clientX - drag.startX;
    if (!track.hasPointerCapture(event.pointerId)) {
      if (Math.abs(distance) < 6) return;
      track.setPointerCapture(event.pointerId);
      track.classList.add('is-dragging');
    }
    track.scrollLeft = drag.startScroll - distance;
  });

  track.addEventListener('lostpointercapture', () => {
    drag = null;
    track.classList.remove('is-dragging');
  });

  track.addEventListener('pointerleave', () => {
    if (!track.classList.contains('is-dragging')) drag = null;
  });

  // A captured mouse drag ends on the track, so it cannot activate the image link.
  if (previous && next) {
    track.addEventListener('scroll', updateStageArrows, { passive: true });
    window.addEventListener('resize', updateStageArrows);
    updateStageArrows();
  }
});

const caseNav = document.querySelector('.healthtech-case-nav');

if (caseNav) {
  const links = [...caseNav.querySelectorAll('a[href^="#"]')];
  const sections = links.map((link) => document.getElementById(link.hash.slice(1)));

  function updateCaseNav() {
    const marker = caseNav.getBoundingClientRect().bottom + 32;
    const current = sections.findLastIndex((section) => section.getBoundingClientRect().top <= marker);
    links.forEach((link, index) => {
      const active = index === Math.max(0, current);
      link.classList.toggle('is-current', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  window.addEventListener('scroll', updateCaseNav, { passive: true });
  window.addEventListener('resize', updateCaseNav);
  updateCaseNav();
}
