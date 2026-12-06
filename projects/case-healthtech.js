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
