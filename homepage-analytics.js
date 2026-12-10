(() => {
  if (typeof gtag !== 'function') return;

  const pageLocation = location.origin + location.pathname;
  const track = (event, params) => gtag('event', event, { page_location: pageLocation, ...params });
  const milestones = new Set([25, 50, 75, 90]);
  const sections = new Map(Array.from(document.querySelectorAll('[data-home-section]'), (section) => [section, null]));
  const nav = document.getElementById('siteNav');
  let scheduled = false;

  const visibleTop = () => Math.max(0, nav?.getBoundingClientRect().bottom ?? 0);
  const onScreen = (section, top) => {
    const rect = section.getBoundingClientRect();
    const required = Math.min(rect.height / 2, (innerHeight - top) / 4);
    return required > 0 && Math.min(rect.bottom, innerHeight) - Math.max(rect.top, top) >= required;
  };

  const sample = () => {
    scheduled = false;
    if (document.hidden || document.querySelector('dialog[open]')) {
      for (const [section, timer] of sections) {
        clearTimeout(timer);
        sections.set(section, null);
      }
      return;
    }

    const { scrollHeight } = document.documentElement;
    const depth = 100 * (scrollY + innerHeight) / scrollHeight;
    if (scrollY > 0 && scrollHeight > innerHeight) {
      for (const milestone of milestones) {
        if (depth < milestone) break;
        milestones.delete(milestone);
        track('homepage_scroll_depth', { homepage_depth: `${milestone}%` });
      }
    }

    // Measure a visible slice, so tall sections can still qualify on mobile.
    const top = visibleTop();
    for (const [section, timer] of sections) {
      if (!onScreen(section, top)) {
        clearTimeout(timer);
        sections.set(section, null);
      } else if (timer === null) {
        sections.set(section, setTimeout(() => {
          if (document.hidden || document.querySelector('dialog[open]') || !onScreen(section, visibleTop())) {
            sections.set(section, null);
            return;
          }
          sections.delete(section);
          track('homepage_section_reached', { homepage_section: section.dataset.homeSection });
        }, 1000));
      }
    }
  };

  const schedule = () => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(sample);
  };
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('pageshow', schedule);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) sample();
    else schedule();
  });
  document.getElementById('project-inquiry')?.addEventListener('close', schedule);
  schedule();
})();
