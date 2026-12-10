const narrowNav = window.matchMedia('(max-width: 1000px)');
const hoverNav = window.matchMedia('(hover: hover) and (pointer: fine)');

const isPlainClick = (event) => !event.defaultPrevented && event.button === 0 &&
  !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey;

for (const nav of document.querySelectorAll('.nav[data-navigation]')) {
  const menuToggle = nav.querySelector('.nav-toggle');
  const panel = nav.querySelector('.nav-panel');
  const work = nav.querySelector('.nav-work');
  const workToggle = work?.querySelector('.work-toggle');
  const workMenu = work?.querySelector('.work-menu');
  const isExpanded = (button) => button?.getAttribute('aria-expanded') === 'true';

  const setWorkOpen = (open, restoreFocus = false) => {
    if (!workToggle) return;
    workToggle.setAttribute('aria-expanded', String(open));
    workMenu.hidden = !open;
    if (restoreFocus) workToggle.focus();
  };
  const setPanelOpen = (open, restoreFocus = false) => {
    menuToggle.setAttribute('aria-expanded', String(open));
    if (!open) setWorkOpen(false);
    if (restoreFocus) menuToggle.focus();
  };

  setWorkOpen(false);
  nav.setAttribute('data-nav-ready', '');
  menuToggle.addEventListener('click', () => setPanelOpen(!isExpanded(menuToggle)));
  narrowNav.addEventListener('change', () => {
    const focusWasInPanel = panel.contains(document.activeElement);
    const focusWasOnToggle = document.activeElement === menuToggle;
    setPanelOpen(false, narrowNav.matches && focusWasInPanel);
    if (!narrowNav.matches && focusWasOnToggle) panel.querySelector('a').focus();
  });

  if (workToggle) {
    workToggle.hidden = false;
    workToggle.addEventListener('click', () => setWorkOpen(!isExpanded(workToggle)));
    work.addEventListener('pointerenter', (event) => {
      if (!narrowNav.matches && hoverNav.matches && event.pointerType === 'mouse') setWorkOpen(true);
    });
    work.addEventListener('pointerleave', () => {
      if (!narrowNav.matches && !workMenu.contains(document.activeElement)) setWorkOpen(false);
    });
    work.addEventListener('focusout', (event) => {
      if (!narrowNav.matches && !work.contains(event.relatedTarget) && !work.matches(':hover')) setWorkOpen(false);
    });
  }

  nav.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || !panel.contains(link) || !isPlainClick(event)) return;
    setPanelOpen(false, narrowNav.matches);
  });
  document.addEventListener('click', (event) => {
    if (!nav.contains(event.target)) setPanelOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    if (isExpanded(workToggle)) {
      setWorkOpen(false, work.contains(document.activeElement));
    } else if (isExpanded(menuToggle)) {
      setPanelOpen(false, panel.contains(document.activeElement));
    }
  });
}

const heroReel = document.getElementById('heroVideo');
const reelToggle = document.querySelector('.reel-toggle');
if (heroReel && reelToggle) {
  reelToggle.hidden = false;
  reelToggle.addEventListener('click', () => {
    const playing = reelToggle.getAttribute('aria-pressed') === 'true';
    if (playing) {
      heroReel.replaceChildren();
    } else {
      const player = document.createElement('iframe');
      player.src = heroReel.dataset.src;
      player.title = 'Reflection Media background reel';
      player.allow = 'autoplay';
      player.tabIndex = -1;
      heroReel.append(player);
    }
    reelToggle.setAttribute('aria-pressed', String(!playing));
    reelToggle.title = playing ? 'Play background reel' : 'Stop background reel';
  });
}

for (const preview of document.querySelectorAll('.video-preview')) {
  preview.addEventListener('click', (event) => {
    if (!isPlainClick(event)) return;
    event.preventDefault();
    const src = new URL(preview.href);
    src.searchParams.set('autoplay', '1');
    const player = document.createElement('iframe');
    player.src = src.href;
    player.title = preview.getAttribute('aria-label').replace(/^Play /, '');
    player.allow = 'autoplay; fullscreen; picture-in-picture';
    player.allowFullscreen = true;
    preview.replaceWith(player);
    player.focus();
  });
}

const inquiry = document.getElementById('project-inquiry');
if (inquiry && typeof inquiry.showModal === 'function') {
  document.querySelector('[data-project-inquiry]').addEventListener('click', (event) => {
    if (!isPlainClick(event)) return;
    event.preventDefault();
    inquiry.showModal();
  });
  inquiry.querySelector('.inquiry-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const message = [
      `Name: ${fields.get('name').trim()}`,
      `Email: ${fields.get('email').trim()}`,
      '',
      fields.get('project').trim()
    ].join('\r\n');
    if (typeof gtag === 'function') {
      gtag('event', 'project_email_draft_open', { page_location: location.origin + location.pathname });
    }
    location.href = `mailto:info@reflectionmedia.io?subject=Project%20Inquiry&body=${encodeURIComponent(message)}`;
  });
}

// Preserve the existing analytics events on both the homepage and work pages.
document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href]');
  if (!link || typeof gtag !== 'function') return;

  const href = link.href;
  const label = link.textContent.trim().replace(/\s+/g, ' ') || link.getAttribute('aria-label');
  let eventName = 'link_click';
  if (href.includes('calendar.google.com')) eventName = 'book_call_click';
  else if (link.matches('[data-project-inquiry]') && event.defaultPrevented) eventName = 'project_inquiry_open';
  else if (href.startsWith('mailto:')) eventName = 'email_click';
  else if (href.startsWith('tel:')) eventName = 'phone_click';
  else if (href.includes('vimeo.com')) eventName = 'portfolio_video_click';
  else if (link.hash) eventName = 'internal_navigation_click';

  gtag('event', eventName, {
    link_url: href,
    link_text: label,
    page_location: window.location.href
  });
});
