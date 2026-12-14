/* Autonome en Guemara — progressive enhancement, without external dependencies. */
(() => {
  'use strict';

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const language = (document.documentElement.lang || 'fr').toLowerCase().split(/[-_]/)[0];
  const dictionaries = {
    fr: {
      demo: {
        previous: 'Précédent', next: 'Suivant',
        progress: (step, total) => `${step} sur ${total}`,
        step: (step, total, label) => `Étape ${step} sur ${total} : ${label}`
      },
      translation: { show: 'Voir la traduction complète', hide: 'Masquer la traduction' },
      quiz: {
        correct: 'Exact. ', hint: 'Regardez le premier mot : ', retry: 'Réessayer',
        explanation: ' signifie « à partir de quand ». La question porte sur le moment où commence le temps de récitation du Chéma du soir.',
        correction: ', « à partir de quand ». Il introduit une question sur le début d’une période. Essayez à nouveau.'
      },
      profiles: {
        beginner: 'Je débute', progress: 'J’étudie, mais je rencontre des difficultés', autonomy: 'Je souhaite devenir autonome'
      },
      whatsapp: {
        greeting: 'Bonjour Rav, je souhaite bénéficier du bilan pédagogique gratuit.',
        firstName: 'Prénom', level: 'Niveau', objective: 'Expérience, difficultés et objectif', separator: ' : '
      },
      validation: {
        firstName: 'Indiquez votre prénom.', name: 'Indiquez votre prénom et votre nom.',
        email: 'Indiquez votre adresse email.', emailInvalid: 'Indiquez une adresse email valide.',
        level: 'Sélectionnez votre niveau actuel.', answer: 'Choisissez une réponse.',
        required: 'Remplissez ce champ.', invalid: 'Vérifiez ce champ.',
        maxLength: limit => `Limitez votre réponse à ${limit} caractères.`
      },
      navigation: { open: 'Ouvrir le menu', close: 'Fermer le menu' }
    },
    he: {
      demo: {
        previous: 'הקודם', next: 'הבא',
        progress: (step, total) => `${step} מתוך ${total}`,
        step: (step, total, label) => `שלב ${step} מתוך ${total}: ${label}`
      },
      translation: { show: 'הצגת התרגום המלא', hide: 'הסתרת התרגום' },
      quiz: {
        correct: 'נכון. ', hint: 'חזרו אל המילה הראשונה: ', retry: 'ניסיון נוסף',
        explanation: ' פירושה ״ממתי״. השאלה עוסקת בתחילת זמן קריאת שמע של ערבית.',
        correction: ', שפירושה ״ממתי״. היא מציגה שאלה על תחילתו של זמן מסוים. נסו שוב.'
      },
      profiles: {
        beginner: 'אני מתחיל', progress: 'אני לומד, אבל נתקל בקשיים', autonomy: 'אני רוצה ללמוד באופן עצמאי'
      },
      whatsapp: {
        greeting: 'שלום הרב, אשמח לקבל מיפוי לימודי חינם.',
        firstName: 'שם פרטי', level: 'רמת הלימוד', objective: 'ניסיון, קשיים ומטרות', separator: ': '
      },
      validation: {
        firstName: 'נא להזין שם פרטי.', name: 'נא להזין שם פרטי ושם משפחה.',
        email: 'נא להזין כתובת דוא״ל.', emailInvalid: 'נא להזין כתובת דוא״ל תקינה.',
        level: 'נא לבחור את רמת הלימוד הנוכחית.', answer: 'נא לבחור תשובה.',
        required: 'נא למלא שדה זה.', invalid: 'נא לבדוק את הערך בשדה זה.',
        maxLength: limit => `ניתן להזין עד ${limit} תווים.`
      },
      navigation: { open: 'פתיחת התפריט', close: 'סגירת התפריט' }
    },
    en: {
      demo: {
        previous: 'Previous', next: 'Next',
        progress: (step, total) => `${step} of ${total}`,
        step: (step, total, label) => `Step ${step} of ${total}: ${label}`
      },
      translation: { show: 'Show the full translation', hide: 'Hide the translation' },
      quiz: {
        correct: 'Correct. ', hint: 'Look at the first word: ', retry: 'Try again',
        explanation: ' means “from when.” The question asks when the time for reciting the evening Shema begins.',
        correction: ', “from when.” It introduces a question about the beginning of a time period. Try again.'
      },
      profiles: {
        beginner: 'I am a beginner', progress: 'I study, but I encounter difficulties', autonomy: 'I want to study independently'
      },
      whatsapp: {
        greeting: 'Hello Rav, I would like to request the free learning assessment.',
        firstName: 'First name', level: 'Current level', objective: 'Experience, difficulties and goals', separator: ': '
      },
      validation: {
        firstName: 'Enter your first name.', name: 'Enter your first and last name.',
        email: 'Enter your email address.', emailInvalid: 'Enter a valid email address.',
        level: 'Select your current level.', answer: 'Choose an answer.',
        required: 'Fill in this field.', invalid: 'Please check this field.',
        maxLength: limit => `Use no more than ${limit} characters.`
      },
      navigation: { open: 'Open the menu', close: 'Close the menu' }
    }
  };
  const text = Object.prototype.hasOwnProperty.call(dictionaries, language) ? dictionaries[language] : dictionaries.fr;
  const isRTL = element => window.getComputedStyle(element).direction === 'rtl';

  const onMediaChange = (query, callback) => {
    if (query.addEventListener) query.addEventListener('change', callback);
    else if (query.addListener) query.addListener(callback);
  };

  function initFormValidation() {
    $$('#comprehension-form, #bilan-form, #contact-form').forEach(form => {
      const controls = $$('input:not([type="hidden"]), select, textarea', form).filter(control => control.willValidate);

      function validate(control) {
        control.setCustomValidity('');
        const value = control.value || '';
        const validity = control.validity;
        const blank = control.required && !['radio', 'checkbox'].includes(control.type) && !value.trim();
        let message = '';
        if (validity.valueMissing || blank) {
          if (control.id === 'b-prenom') message = text.validation.firstName;
          else if (control.id === 'nom') message = text.validation.name;
          else if (control.type === 'email') message = text.validation.email;
          else if (control.id === 'niveau' || control.id === 'b-niveau') message = text.validation.level;
          else if (control.name === 'comprehension') message = text.validation.answer;
          else message = text.validation.required;
        } else if (control.type === 'email' && validity.typeMismatch) {
          message = text.validation.emailInvalid;
        } else if (control.maxLength >= 0 && value.length > control.maxLength) {
          message = text.validation.maxLength(control.maxLength);
        } else if (validity.patternMismatch || validity.tooShort || validity.badInput || validity.rangeOverflow || validity.rangeUnderflow || validity.stepMismatch) {
          message = text.validation.invalid;
        }
        control.setCustomValidity(message);
      }

      const refresh = () => controls.forEach(validate);
      controls.forEach(control => control.addEventListener('invalid', () => validate(control)));
      // Refresh the whole radio group so a previously required answer clears on selection.
      form.addEventListener('input', refresh);
      form.addEventListener('change', refresh);
      form.addEventListener('reset', () => controls.forEach(control => control.setCustomValidity('')));
      form.addEventListener('submit', event => {
        refresh();
        if (!form.checkValidity()) {
          event.preventDefault();
          form.reportValidity();
        }
      });
      refresh();
    });
  }

  /* Arrow keys follow the visual direction of each tablist, including Hebrew. */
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
        const forward = isRTL(list) ? -1 : 1;
        switch (event.key) {
          case 'ArrowRight': next = (index + forward + tabs.length) % tabs.length; break;
          case 'ArrowLeft': next = (index - forward + tabs.length) % tabs.length; break;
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
      if (counter) {
        counter.dir = 'ltr';
        counter.textContent = `${String(index + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}`;
      }
      if (progress) {
        progress.max = count;
        progress.value = index + 1;
        progress.textContent = text.demo.progress(index + 1, count);
        progress.setAttribute('aria-valuetext', text.demo.step(index + 1, count, stepLabels[index]));
      }
      if (previous) {
        previous.hidden = index === 0;
        previous.disabled = index === 0;
        const arrow = document.createElement('span');
        arrow.setAttribute('aria-hidden', 'true');
        arrow.textContent = isRTL(list) ? '→' : '←';
        previous.replaceChildren(arrow, document.createTextNode(` ${text.demo.previous}`));
      }
      if (next) {
        next.hidden = index === count - 1;
        const arrow = document.createElement('span');
        arrow.setAttribute('aria-hidden', 'true');
        arrow.textContent = isRTL(list) ? '←' : '→';
        next.replaceChildren(document.createTextNode(`${stepLabels[index + 1] || text.demo.next} `), arrow);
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
      const showLabel = toggle.dataset.labelShow || text.translation.show;
      const hideLabel = toggle.dataset.labelHide || text.translation.hide;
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
      introduction.textContent = correct ? text.quiz.correct : text.quiz.hint;
      feedback.replaceChildren(introduction, keyword);
      feedback.append(document.createTextNode(correct ? text.quiz.explanation : text.quiz.correction));
      feedback.classList.toggle('is-correct', correct);
      feedback.classList.toggle('is-incorrect', !correct);
      feedback.hidden = false;
      form.dataset.result = correct ? 'correct' : 'retry';
      if (retry) retry.hidden = correct;
    });
    options.forEach(option => option.addEventListener('change', clearFeedback));
    if (retry) {
      retry.type = 'button';
      retry.textContent = text.quiz.retry;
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
    const labels = text.profiles;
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
      firstName.setCustomValidity(firstName.value.trim() ? '' : text.validation.firstName);
      if (!form.reportValidity()) return;
      const selectedLevel = level.selectedOptions[0];
      const levelLabel = selectedLevel ? selectedLevel.textContent.trim() : level.value.trim();
      const line = (label, value) => `${label}${text.whatsapp.separator}${value}`;
      const lines = [
        text.whatsapp.greeting,
        line(text.whatsapp.firstName, firstName.value.trim()),
        line(text.whatsapp.level, levelLabel)
      ];
      if (objective && objective.value.trim()) lines.push(line(text.whatsapp.objective, objective.value.trim()));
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
      toggle.setAttribute('aria-label', opened ? text.navigation.close : text.navigation.open);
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
    initFormValidation();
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
