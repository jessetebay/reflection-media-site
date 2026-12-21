const narrowNav = window.matchMedia('(max-width: 1000px)');
const hoverNav = window.matchMedia('(hover: hover) and (pointer: fine)');

const isPlainClick = (event) => !event.defaultPrevented && event.button === 0 &&
  !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey;

for (const nav of document.querySelectorAll('.nav[data-navigation]')) {
  const menuToggle = nav.querySelector('.nav-toggle');
  const panel = nav.querySelector('.nav-panel');
  const groups = Array.from(nav.querySelectorAll('.nav-group'), (group) => ({
    group,
    toggle: group.querySelector('.nav-group-toggle'),
    menu: group.querySelector('.nav-group-menu')
  }));
  const isExpanded = (button) => button?.getAttribute('aria-expanded') === 'true';

  const setGroupOpen = ({ toggle, menu }, open, restoreFocus = false) => {
    toggle.setAttribute('aria-expanded', String(open));
    menu.hidden = !open;
    if (restoreFocus) toggle.focus();
  };
  const setPanelOpen = (open, restoreFocus = false) => {
    menuToggle.setAttribute('aria-expanded', String(open));
    if (!open) groups.forEach((group) => setGroupOpen(group, false));
    if (restoreFocus) menuToggle.focus();
  };

  nav.setAttribute('data-nav-ready', '');
  menuToggle.addEventListener('click', () => setPanelOpen(!isExpanded(menuToggle)));
  narrowNav.addEventListener('change', () => {
    const focusWasInPanel = panel.contains(document.activeElement);
    const focusWasOnToggle = document.activeElement === menuToggle;
    const focusedGroup = groups.find(({ menu }) => menu.contains(document.activeElement));
    setPanelOpen(false, narrowNav.matches && focusWasInPanel);
    if (!narrowNav.matches && focusWasOnToggle) panel.querySelector('a').focus();
    else if (!narrowNav.matches && focusedGroup) focusedGroup.toggle.focus();
  });

  for (const disclosure of groups) {
    const { group, toggle, menu } = disclosure;
    const others = groups.filter((other) => other !== disclosure);
    const open = () => {
      others.forEach((other) => setGroupOpen(other, false));
      setGroupOpen(disclosure, true);
    };
    setGroupOpen(disclosure, false);
    toggle.hidden = false;
    toggle.addEventListener('click', () => {
      if (isExpanded(toggle)) setGroupOpen(disclosure, false);
      else open();
    });
    group.addEventListener('pointerenter', (event) => {
      if (!narrowNav.matches && hoverNav.matches && event.pointerType === 'mouse' &&
          !others.some((other) => other.menu.contains(document.activeElement))) open();
    });
    group.addEventListener('pointerleave', () => {
      if (!narrowNav.matches && !menu.contains(document.activeElement)) setGroupOpen(disclosure, false);
    });
    group.addEventListener('focusout', (event) => {
      if (!narrowNav.matches && !group.contains(event.relatedTarget) && !group.matches(':hover')) {
        setGroupOpen(disclosure, false);
      }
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
    const expanded = groups.find(({ toggle }) => isExpanded(toggle));
    if (expanded) {
      setGroupOpen(expanded, false, expanded.group.contains(document.activeElement));
    } else if (isExpanded(menuToggle)) {
      setPanelOpen(false, panel.contains(document.activeElement));
    }
  });
}

const heroReel = document.getElementById('heroVideo');
const reelToggle = document.querySelector('.reel-toggle');
if (heroReel && reelToggle) {
  const setReelPlaying = (playing) => {
    if (playing) {
      const player = document.createElement('iframe');
      player.title = 'Reflection Media background reel';
      player.allow = 'autoplay';
      player.tabIndex = -1;
      player.src = heroReel.dataset.src;
      heroReel.replaceChildren(player);
    } else {
      heroReel.replaceChildren();
    }
    reelToggle.setAttribute('aria-pressed', String(playing));
    reelToggle.title = playing ? 'Stop background reel' : 'Play background reel';
  };

  setReelPlaying(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  reelToggle.hidden = false;
  reelToggle.addEventListener('click', () => {
    setReelPlaying(reelToggle.getAttribute('aria-pressed') !== 'true');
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
  const form = inquiry.querySelector('.inquiry-form');
  const submit = form.querySelector('.inquiry-submit');
  const status = inquiry.querySelector('.inquiry-status');
  const title = inquiry.querySelector('#inquiry-title');
  const type = form.elements.inquiry_type;
  const details = form.elements.project;
  const detailsLabel = form.querySelector('[data-details-label]');
  const hint = form.querySelector('.inquiry-hint');
  const updateInquiryType = () => {
    const isEvent = type.value === 'Event';
    title.textContent = isEvent ? 'Tell us about your event.' : 'Tell us about your project.';
    detailsLabel.textContent = isEvent ? 'Event details' : 'Project details';
    hint.hidden = !isEvent;
    if (isEvent) details.setAttribute('aria-describedby', hint.id);
    else details.removeAttribute('aria-describedby');
  };
  const endpoint = form.dataset.formspreeUrl;
  const canSend = /^https:\/\/formspree\.io\/f\/[a-z0-9]+$/i.test(endpoint);
  const setStatus = (message, error = false) => {
    status.toggleAttribute('data-error', error);
    status.textContent = message;
  };
  let sending = false;

  if (canSend) submit.textContent = 'Send Inquiry';
  type.addEventListener('change', updateInquiryType);
  for (const trigger of document.querySelectorAll('[data-project-inquiry]')) {
    trigger.addEventListener('click', (event) => {
      if (!isPlainClick(event)) return;
      event.preventDefault();
      type.value = trigger.dataset.projectInquiry === 'Event' ? 'Event' : 'Project';
      updateInquiryType();
      inquiry.showModal();
    });
  }
  inquiry.addEventListener('close', () => {
    if (!sending) setStatus('');
  });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (sending) return;
    const fields = new FormData(form);
    const isEvent = fields.get('inquiry_type') === 'Event';
    if (canSend) {
      sending = true;
      submit.setAttribute('aria-disabled', 'true');
      submit.textContent = 'Sending...';
      setStatus('Sending your inquiry...');
      fields.set('subject', isEvent ? 'New event inquiry from Reflection Media' : 'New inquiry from Reflection Media');
      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: fields,
          redirect: 'error',
          signal: AbortSignal.timeout?.(15000)
        });
        if (!response.ok) throw new Error('Inquiry submission failed');
        const currentType = type.value;
        form.reset();
        type.value = currentType;
        setStatus('Thanks! Your inquiry was sent.');
        if (typeof gtag === 'function' && location.hostname === 'www.reflectionmedia.io') {
          gtag('event', 'generate_lead', { page_location: location.origin + location.pathname });
        }
      } catch {
        setStatus("We couldn't confirm your inquiry was sent. Please try again or email us directly.", true);
      } finally {
        sending = false;
        submit.removeAttribute('aria-disabled');
        submit.textContent = 'Send Inquiry';
      }
      return;
    }

    const message = [
      `Name: ${fields.get('name').trim()}`,
      `Email: ${fields.get('email').trim()}`,
      `Inquiry type: ${isEvent ? 'Event' : 'Project'}`,
      '',
      fields.get('project').trim()
    ].join('\r\n');
    if (typeof gtag === 'function') {
      gtag('event', 'project_email_draft_open', { page_location: location.origin + location.pathname });
    }
    location.href = `mailto:info@reflectionmedia.io?subject=${isEvent ? 'Event' : 'Project'}%20Inquiry&body=${encodeURIComponent(message)}`;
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
  else if (link.dataset.analyticsEvent) eventName = link.dataset.analyticsEvent;
  else if (link.hash) eventName = 'internal_navigation_click';

  gtag('event', eventName, {
    link_url: href,
    link_text: label,
    page_location: window.location.href
  });
});
