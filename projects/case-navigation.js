const caseNav = document.querySelector('[data-case-nav]');

if (caseNav) {
  const links = [...caseNav.querySelectorAll('a[href^="#"]')];
  const sections = links.map((link) => document.getElementById(link.hash.slice(1)));

  const scope = caseNav.closest('[data-case-nav-scope]');
  const photos = scope ? [...scope.querySelectorAll('[data-case-nav-cover]')] : [];
  const mobile = window.matchMedia('(max-width: 700px)');
  let navShift = 0;

  function updateCaseNav() {
    const navBounds = caseNav.getBoundingClientRect();
    const navTop = navBounds.top - navShift;
    const navBottom = navTop + navBounds.height;
    const marker = Math.max(64, (scope && !mobile.matches ? navTop : navBottom) + 32);
    const reachedEnd = scope && scrollY + innerHeight >= document.scrollingElement.scrollHeight - 2;
    const current = reachedEnd
      ? sections.length - 1
      : sections.findLastIndex((section) => section.getBoundingClientRect().top <= marker);

    if (scope) {
      const covered = photos.some((photo) => {
        const bounds = photo.getBoundingClientRect();
        return bounds.top < navBottom && bounds.bottom > navTop
          && bounds.left < navBounds.right && bounds.right > navBounds.left;
      });

      // The footer can stop scrolling before the last photo clears the sticky menu.
      const lastSection = sections.at(-1);
      const resultDock = mobile.matches
        ? lastSection.firstElementChild.getBoundingClientRect().bottom + 16
        : lastSection.getBoundingClientRect().top;
      const docked = covered && current === sections.length - 1
        && resultDock > navTop && resultDock + navBounds.height <= innerHeight;
      navShift = docked ? resultDock - navTop : 0;
      caseNav.style.setProperty('--case-nav-shift', `${navShift}px`);
      caseNav.toggleAttribute('data-obscured', covered && !docked);
    }

    links.forEach((link, index) => {
      const active = index === Math.max(0, current);
      link.classList.toggle('is-current', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  if (scope) {
    // Let the browser use each target's scroll margin instead of Webflow's scroll offset.
    links.forEach((link) => link.addEventListener('click', (event) => event.stopPropagation()));

    const observer = new ResizeObserver(() => {
      scope.style.setProperty('--branding-nav-height', `${caseNav.offsetHeight}px`);
      updateCaseNav();
    });
    observer.observe(caseNav);
    observer.observe(scope);
  }

  window.addEventListener('scroll', updateCaseNav, { passive: true });
  window.addEventListener('resize', updateCaseNav);
  updateCaseNav();
}
