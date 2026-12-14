/* Video testimonials: a YouTube player is created only after an explicit action. */
(() => {
  'use strict';

  const validVideoId = /^[A-Za-z0-9_-]{11}$/;
  const language = (document.documentElement.lang || 'fr').toLowerCase().split(/[-_]/)[0];
  const dictionaries = {
    fr: {
      title: 'Témoignage — Autonome en Guemara', loading: 'Chargement de la vidéo…',
      error: 'Le lecteur ne s’est pas chargé. Ouvrez la vidéo sur YouTube.'
    },
    he: {
      title: 'סרטון — עצמאות בגמרא', loading: 'הסרטון נטען…',
      error: 'הנגן לא נטען. אפשר לפתוח את הסרטון ב-YouTube.'
    },
    en: {
      title: 'Video — Gemara Independence', loading: 'Loading video…',
      error: 'The player could not be loaded. Open the video on YouTube.'
    }
  };
  const text = Object.prototype.hasOwnProperty.call(dictionaries, language) ? dictionaries[language] : dictionaries.fr;
  let active = null;

  function readStartSeconds(raw) {
    // Only whole seconds, up to one day; never insert raw attribute text in a URL.
    if (typeof raw !== 'string' || !/^\d{1,5}$/.test(raw)) return 0;
    const seconds = Number(raw);
    return Number.isSafeInteger(seconds) && seconds >= 0 && seconds <= 86400 ? seconds : 0;
  }

  function closePlayer(state, restoreFocus = false) {
    if (!state || !state.iframe) return;
    state.iframe.remove();
    state.iframe = null;
    state.player.classList.remove('is-loaded');
    state.card.classList.remove('is-playing');
    state.launch.hidden = false;
    if (state.close) state.close.hidden = true;
    if (state.status) state.status.textContent = '';
    if (active === state) active = null;
    if (restoreFocus && state.launch.isConnected) state.launch.focus({ preventScroll: true });
  }

  function openPlayer(state) {
    if (state.iframe) {
      state.iframe.focus({ preventScroll: true });
      return;
    }
    // Removing the previous iframe stops its sound without moving focus backwards.
    if (active) closePlayer(active);

    const iframe = document.createElement('iframe');
    iframe.title = state.title;
    iframe.width = '560';
    iframe.height = '315';
    iframe.loading = 'eager';
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    iframe.allowFullscreen = true;
    const start = state.start > 0 ? `&start=${state.start}` : '';
    iframe.src = `https://www.youtube-nocookie.com/embed/${state.id}?autoplay=1&rel=0&playsinline=1${start}`;

    iframe.addEventListener('load', () => {
      // The frame is opaque: loading it does not prove successful video playback.
      if (state.iframe === iframe && state.status) state.status.textContent = '';
    });
    iframe.addEventListener('error', () => {
      if (state.iframe === iframe && state.status) {
        state.status.textContent = text.error;
      }
    });

    active = state;
    state.iframe = iframe;
    if (state.status) state.status.textContent = text.loading;
    state.launch.hidden = true;
    state.player.classList.add('is-loaded');
    state.card.classList.add('is-playing');
    if (state.close) state.close.hidden = false;
    state.player.append(iframe);
    iframe.focus({ preventScroll: true });
  }

  function initMoreVideos() {
    document.querySelectorAll('button[data-more-videos]').forEach(button => {
      const target = document.getElementById(button.dataset.moreVideos || '');
      const label = button.querySelector('[data-more-label]');
      const icon = button.querySelector('[data-more-icon]');
      const openLabel = (button.dataset.moreOpenLabel || '').trim();
      const closeLabel = (button.dataset.moreCloseLabel || '').trim();
      if (!target || target.tagName !== 'DETAILS' || !target.classList.contains('video-more') || !label || !icon || !openLabel || !closeLabel) return;
      const summary = target.querySelector(':scope > summary');
      const summaryLabel = summary && summary.querySelector('[data-more-summary-label]');
      if (!summaryLabel) return;

      button.type = 'button';
      button.setAttribute('aria-controls', target.id);
      icon.setAttribute('aria-hidden', 'true');
      const sync = () => {
        const expanded = target.open;
        const text = expanded ? closeLabel : openLabel;
        button.setAttribute('aria-expanded', String(expanded));
        label.textContent = text;
        icon.textContent = expanded ? '−' : '+';
        summaryLabel.textContent = text;
      };
      button.addEventListener('click', () => {
        target.open = !target.open;
        sync();
        if (target.open) {
          const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          target.scrollIntoView({ block: 'start', behavior: reducedMotion ? 'auto' : 'smooth' });
        }
      });
      target.addEventListener('toggle', sync);
      sync();
      // Without this enhancement, the native summary remains the local control.
      button.hidden = false;
    });
  }

  function init() {
    const players = [...document.querySelectorAll('.video-card .video-player[data-video-id]')];
    players.forEach((player, index) => {
      const id = player.dataset.videoId || '';
      const launch = player.querySelector('a.video-launch');
      const card = player.closest('.video-card');
      // Invalid data leaves the ordinary YouTube link fully functional.
      if (!validVideoId.test(id) || !launch || !card) return;

      const title = (player.dataset.videoTitle || '').trim() || text.title;
      const start = readStartSeconds(player.dataset.videoStart);
      const close = card.querySelector('.video-close');
      const status = card.querySelector('.video-status');
      if (!player.id) {
        let candidate = `testimonial-player-${index + 1}`;
        while (document.getElementById(candidate)) candidate += '-video';
        player.id = candidate;
      }
      const state = { id, title, start, player, card, launch, close, status, iframe: null };
      launch.setAttribute('role', 'button');
      launch.setAttribute('aria-controls', player.id);
      if (status) {
        status.setAttribute('role', 'status');
        status.setAttribute('aria-live', 'polite');
        status.setAttribute('aria-atomic', 'true');
      }

      launch.addEventListener('click', event => {
        // Ctrl/Cmd/Shift/Alt clicks keep normal link behavior, including new tabs.
        if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        openPlayer(state);
      });
      launch.addEventListener('keydown', event => {
        if ((event.key !== ' ' && event.key !== 'Spacebar') || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        if (!event.repeat) openPlayer(state);
      });
      if (close) {
        close.type = 'button';
        close.hidden = true;
        close.setAttribute('aria-controls', player.id);
        close.addEventListener('click', () => closePlayer(state, true));
      }
    });

    document.querySelectorAll('details.video-more').forEach(details => {
      details.addEventListener('toggle', () => {
        if (!details.open && active && details.contains(active.player)) closePlayer(active);
      });
    });
    initMoreVideos();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
