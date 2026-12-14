/* Autonome en Guemara — progressive enhancement, without external dependencies. */
(() => {
  'use strict';

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const onMediaChange = (query, callback) => {
    if (query.addEventListener) query.addEventListener('change', callback);
    else if (query.addListener) query.addListener(callback);
  };

  /* A single keyboard model for the French, left-to-right tab labels. */
  function enhanceTabs(list, selector, onSelect) {
    if (!list) return null;
    const tabs = $$(selector, list);
    const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
    if (!tabs.length || panels.some(panel => !panel)) return null;
    let active = 0;

    function select(index, { focus = false, user = false } = {}) {
      if (index < 0 || index >= tabs.length) return;
      active = index;
      tabs.forEach((tab, position) => {
        const selected = position === active;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
        tab.classList.toggle('is-active', selected);
        panels[position].hidden = !selected;
        panels[position].classList.toggle('is-active', selected);
      });
      if (onSelect) onSelect(index, tabs[index], { user });
      if (focus) tabs[index].focus({ preventScroll: true });
    }

    list.setAttribute('role', 'tablist');
    list.setAttribute('aria-orientation', 'horizontal');
    tabs.forEach((tab, index) => {
      tab.type = 'button';
      tab.setAttribute('role', 'tab');
      panels[index].setAttribute('role', 'tabpanel');
      panels[index].setAttribute('aria-labelledby', tab.id);
      panels[index].tabIndex = 0;
      tab.addEventListener('click', () => select(index, { user: true }));
      tab.addEventListener('keydown', event => {
        let next = index;
        switch (event.key) {
          case 'ArrowRight': next = (index + 1) % tabs.length; break;
          case 'ArrowLeft': next = (index - 1 + tabs.length) % tabs.length; break;
          case 'Home': next = 0; break;
          case 'End': next = tabs.length - 1; break;
          default: return;
        }
        event.preventDefault();
        select(next, { focus: true, user: true });
      });
    });
    select(0);
    return { select, tabs, panels, active: () => active };
  }

  function initDemo() {
    const demo = $('#demo');
    const list = $('#demo-tabs');
    if (!demo || !list) return;
    const counter = $('#demo-counter');
    const progress = $('#demo-progress');
    const previous = $('#demo-prev');
    const next = $('#demo-next');
    const finish = $('#demo-finish');
    const stepLabels = $$('.demo-tab', list).map(tab => {
      const title = $('strong', tab);
      return (title || tab).textContent.trim();
    });
    const count = stepLabels.length;

    const tabs = enhanceTabs(list, '.demo-tab', (index, tab) => {
      demo.dataset.activeStep = String(index);
      if (counter) counter.textContent = `${String(index + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}`;
      if (progress) {
        progress.max = count;
        progress.value = index + 1;
        progress.textContent = `${index + 1} sur ${count}`;
        progress.setAttribute('aria-valuetext', `Étape ${index + 1} sur ${count} : ${stepLabels[index]}`);
      }
      if (previous) {
        previous.hidden = index === 0;
        previous.disabled = index === 0;
      }
      if (next) {
        next.hidden = index === count - 1;
        const arrow = document.createElement('span');
        arrow.setAttribute('aria-hidden', 'true');
        arrow.textContent = '→';
        next.replaceChildren(document.createTextNode(`${stepLabels[index + 1] || 'Suivant'} `), arrow);
      }
      if (finish) finish.hidden = index !== count - 1;
    });
    if (!tabs) return;
    demo.classList.add('demo-ready');
    const controls = $('#demo-controls');
    if (controls) controls.hidden = false;
    if (previous) previous.addEventListener('click', () => tabs.select(tabs.active() - 1, { focus: true, user: true }));
    if (next) next.addEventListener('click', () => tabs.select(tabs.active() + 1, { focus: true, user: true }));
  }

  function initTranslation() {
    const panel = $('#demo-panel-1');
    if (!panel) return;
    const words = $$('.word-group[data-meaning]', panel);
    const meaning = $('#word-meaning');
    if (meaning && words.length) {
      meaning.setAttribute('aria-live', 'polite');
      meaning.setAttribute('aria-atomic', 'true');
      words.forEach(word => {
        word.type = 'button';
        word.setAttribute('aria-pressed', 'false');
        word.addEventListener('click', () => {
          words.forEach(other => {
            const selected = other === word;
            other.classList.toggle('is-selected', selected);
            other.setAttribute('aria-pressed', String(selected));
          });
          meaning.textContent = word.dataset.meaning;
        });
      });
    }
    const toggle = $('#translation-toggle');
    const translation = $('#full-translation');
    if (toggle && translation) {
      const showLabel = toggle.dataset.labelShow || 'Voir la traduction complète';
      const hideLabel = toggle.dataset.labelHide || 'Masquer la traduction';
      toggle.type = 'button';
      toggle.hidden = false;
      toggle.setAttribute('aria-controls', translation.id);
      function setTranslation(visible) {
        translation.hidden = !visible;
        toggle.setAttribute('aria-expanded', String(visible));
        toggle.textContent = visible ? hideLabel : showLabel;
      }
      setTranslation(false);
      toggle.addEventListener('click', () => setTranslation(translation.hidden));
    }
    panel.classList.add('translation-ready');
  }

  function initQuiz() {
    const form = $('#comprehension-form');
    const feedback = $('#quiz-feedback');
    if (!form || !feedback) return;
    const retry = $('#quiz-retry');
    const options = $$('input[name="comprehension"]', form);
    if (!options.length) return;
    feedback.setAttribute('role', 'status');
    feedback.setAttribute('aria-live', 'polite');
    feedback.setAttribute('aria-atomic', 'true');

    function clearFeedback() {
      feedback.textContent = '';
      feedback.hidden = true;
      feedback.classList.remove('is-correct', 'is-incorrect');
      delete form.dataset.result;
      if (retry) retry.hidden = true;
    }

    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const selected = options.find(option => option.checked);
      if (!selected) {
        options[0].focus();
        return;
      }
      const correct = selected.value === 'start';
      const keyword = document.createElement('bdi');
      keyword.lang = 'he';
      keyword.dir = 'rtl';
      keyword.className = 'hebrew';
      keyword.textContent = 'מֵאֵימָתַי';
      const introduction = document.createElement('strong');
      introduction.textContent = correct ? 'Exact. ' : 'Regardez le premier mot : ';
      feedback.replaceChildren(introduction, keyword);
      feedback.append(document.createTextNode(correct
        ? ' signifie « à partir de quand ». La question porte sur le moment où commence le temps de récitation du Chéma du soir.'
        : ', « à partir de quand ». Il introduit une question sur le début d’une période. Essayez à nouveau.'));
      feedback.classList.toggle('is-correct', correct);
      feedback.classList.toggle('is-incorrect', !correct);
      feedback.hidden = false;
      form.dataset.result = correct ? 'correct' : 'retry';
      if (retry) retry.hidden = correct;
    });
    options.forEach(option => option.addEventListener('change', clearFeedback));
    if (retry) {
      retry.type = 'button';
      retry.addEventListener('click', () => {
        form.reset();
        clearFeedback();
        options[0].focus({ preventScroll: true });
      });
    }
    clearFeedback();
    form.classList.add('quiz-ready');
  }

  function initProfiles() {
    const list = $('#profile-tabs');
    const contactProfile = $('#contact-profile');
    const labels = {
      beginner: 'Je débute',
      progress: 'J’étudie, mais je rencontre des difficultés',
      autonomy: 'Je souhaite devenir autonome'
    };
    const remember = profile => {
      if (contactProfile && labels[profile]) contactProfile.value = labels[profile];
    };
    const tabs = enhanceTabs(list, '.profile-tab', (index, tab, { user }) => {
      if (user) remember(tab.dataset.profile);
    });
    if (tabs) list.classList.add('profile-ready');
    $$('.profile-cta').forEach(link => {
      link.addEventListener('click', () => {
        const panel = link.closest('.profile-panel');
        const profile = link.dataset.profile || (panel && panel.id.replace(/^profile-/, ''));
        remember(profile);
      });
    });
    const offer = $('#contact-offer');
    if (offer) $$('a[data-offer]').forEach(link => {
      link.addEventListener('click', () => { offer.value = link.dataset.offer; });
    });
  }

  function initBilan() {
    const details = $('#bilan-details');
    const openBilan = () => { if (details) details.open = true; };
    $$('a[href="#bilan"]').forEach(link => link.addEventListener('click', openBilan));
    const checkHash = () => {
      if (window.location.hash === '#bilan' || window.location.hash === '#bilan-details') openBilan();
    };
    window.addEventListener('hashchange', checkHash);
    checkHash();

    const form = $('#bilan-form');
    const firstName = $('#b-prenom');
    const level = $('#b-niveau');
    const objective = $('#b-objectif');
    if (!form || !firstName || !level) return;
    firstName.addEventListener('input', () => firstName.setCustomValidity(''));
    form.addEventListener('submit', event => {
      event.preventDefault();
      firstName.setCustomValidity(firstName.value.trim() ? '' : 'Indiquez votre prénom.');
      if (!form.reportValidity()) return;
      const lines = [
        'Bonjour Rav, je souhaite bénéficier du bilan pédagogique gratuit.',
        `Prénom : ${firstName.value.trim()}`,
        `Niveau : ${level.value.trim()}`
      ];
      if (objective && objective.value.trim()) lines.push(`Expérience, difficultés et objectif : ${objective.value.trim()}`);
      // Opens a draft. The visitor still chooses whether to send it in WhatsApp.
      window.location.assign(`https://wa.me/972528917509?text=${encodeURIComponent(lines.join('\n'))}`);
    });
    form.classList.add('bilan-ready');
  }

  function initNavigation() {
    const toggle = $('#nav-toggle');
    const nav = $('#site-nav');
    if (!toggle || !nav) return;
    const header = toggle.closest('header') || toggle.parentElement;
    const narrow = window.matchMedia('(max-width: 820px)');
    let opened = false;
    toggle.type = 'button';
    toggle.setAttribute('aria-controls', nav.id);
    nav.classList.add('nav-ready');
    if (header) header.classList.add('nav-ready');

    function setOpen(open, restoreFocus = false) {
      opened = narrow.matches && open;
      toggle.hidden = !narrow.matches;
      nav.hidden = narrow.matches && !opened;
      toggle.setAttribute('aria-expanded', String(!narrow.matches || opened));
      toggle.classList.toggle('is-open', opened);
      nav.classList.toggle('is-open', opened);
      if (header) header.classList.toggle('is-open', opened);
      if (restoreFocus && narrow.matches) toggle.focus({ preventScroll: true });
    }
    toggle.addEventListener('click', () => setOpen(!opened));
    $$('a', nav).forEach(link => link.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && opened) {
        event.preventDefault();
        setOpen(false, true);
      }
    });
    onMediaChange(narrow, () => setOpen(false));
    setOpen(false);
  }

  function initMobileCTA() {
    const cta = $('#mobile-cta');
    const hero = $('#hero, .hero');
    if (!cta || !hero) return;
    const small = window.matchMedia('(max-width: 760px)');
    const destinations = [$('#demo'), $('#bilan'), $('#formulaire')].filter(Boolean);
    const visibility = new Map(destinations.map(section => [section, false]));
    let heroPassed = false;

    function update() {
      const focused = document.activeElement;
      const editing = focused && focused.matches('input, select, textarea, [contenteditable="true"]');
      cta.hidden = !small.matches || !heroPassed || editing || [...visibility.values()].some(Boolean);
    }

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.target === hero) heroPassed = !entry.isIntersecting && entry.boundingClientRect.bottom <= 0;
          else visibility.set(entry.target, entry.isIntersecting);
        });
        update();
      }, { threshold: 0 });
      observer.observe(hero);
      destinations.forEach(section => observer.observe(section));
    } else {
      let queued = false;
      const measure = () => {
        queued = false;
        heroPassed = hero.getBoundingClientRect().bottom <= 0;
        destinations.forEach(section => {
          const rect = section.getBoundingClientRect();
          visibility.set(section, rect.bottom > 0 && rect.top < window.innerHeight);
        });
        update();
      };
      const schedule = () => {
        if (!queued) {
          queued = true;
          window.requestAnimationFrame(measure);
        }
      };
      window.addEventListener('scroll', schedule, { passive: true });
      window.addEventListener('resize', schedule, { passive: true });
      measure();
    }
    onMediaChange(small, update);
    document.addEventListener('focusin', update);
    document.addEventListener('focusout', () => window.requestAnimationFrame(update));
    update();
  }

  function initReveals() {
    if (motion.matches || !('IntersectionObserver' in window)) return;
    const elements = $$('.reveal').filter(element => !element.closest('#hero, .hero'));
    if (!elements.length) return;
    let safetyTimer;
    const cleanupTimers = new Map();
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) reveal(entry.target);
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -20px 0px' });

    function reveal(element, immediate = false) {
      element.classList.add('is-visible');
      observer.unobserve(element);
      window.clearTimeout(cleanupTimers.get(element));
      cleanupTimers.delete(element);
      if (!element.classList.contains('reveal-pending')) return;
      if (immediate || motion.matches) {
        element.classList.remove('reveal-pending');
        return;
      }
      // Keep the class that owns the .5s transition until it has finished.
      // .reveal-pending.is-visible is already fully visible in the stylesheet.
      const timer = window.setTimeout(() => {
        element.classList.remove('reveal-pending');
        cleanupTimers.delete(element);
      }, 600);
      cleanupTimers.set(element, timer);
    }
    function revealAll() {
      elements.forEach(element => reveal(element, true));
      observer.disconnect();
      window.clearTimeout(safetyTimer);
    }

    document.addEventListener('focusin', event => {
      if (!(event.target instanceof Element)) return;
      let pending = event.target.closest('.reveal-pending');
      while (pending) {
        reveal(pending, true);
        pending = pending.parentElement && pending.parentElement.closest('.reveal-pending');
      }
    });

    window.requestAnimationFrame(() => {
      if (motion.matches) return;
      elements.forEach(element => {
        // Never delay content already in view, including a directly linked section.
        const rect = element.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) reveal(element, true);
        else {
          element.classList.add('reveal-pending');
          observer.observe(element);
        }
      });
      // All content remains accessible even if observation is interrupted.
      safetyTimer = window.setTimeout(revealAll, 10000);
    });
    onMediaChange(motion, () => { if (motion.matches) revealAll(); });
  }

  function init() {
    initDemo();
    initTranslation();
    initQuiz();
    initProfiles();
    initBilan();
    initNavigation();
    initMobileCTA();
    initReveals();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
