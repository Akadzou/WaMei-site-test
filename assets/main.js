/* WaMei — homepage interactions.
   Progressive enhancement: the page is fully readable without JavaScript. */
(() => {
  'use strict';

  const header = document.querySelector('.site-header');
  const nav = document.getElementById('nav-principale');
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileQuery = window.matchMedia('(max-width: 959px)');

  /* Header state on scroll ------------------------------------------------- */
  const updateHeader = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  };

  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  /* Mobile navigation ------------------------------------------------------ */
  const isMenuOpen = () => Boolean(nav && nav.classList.contains('is-open'));

  const openMenu = () => {
    if (!nav || !menuToggle) return;
    nav.classList.add('is-open');
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', 'Fermer le menu');
    document.body.classList.add('menu-open');
    const firstLink = nav.querySelector('a[href]');
    if (firstLink) firstLink.focus();
  };

  const closeMenu = (restoreFocus = false) => {
    if (!nav || !menuToggle || !isMenuOpen()) return;
    nav.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Ouvrir le menu');
    document.body.classList.remove('menu-open');
    if (restoreFocus) menuToggle.focus();
  };

  if (menuToggle && nav) {
    menuToggle.addEventListener('click', () => {
      if (isMenuOpen()) {
        closeMenu(true);
      } else {
        openMenu();
      }
    });

    nav.addEventListener('click', (event) => {
      if (event.target.closest('a[href]') && isMenuOpen()) {
        closeMenu();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && isMenuOpen()) {
        closeMenu(true);
        return;
      }

      if (event.key !== 'Tab' || !isMenuOpen() || !mobileQuery.matches) return;

      const focusable = [...nav.querySelectorAll('a[href]'), menuToggle];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    const handleViewportChange = () => {
      if (!mobileQuery.matches) closeMenu();
    };

    if (typeof mobileQuery.addEventListener === 'function') {
      mobileQuery.addEventListener('change', handleViewportChange);
    } else {
      mobileQuery.addListener(handleViewportChange);
    }
  }

  /* Current section in the main navigation -------------------------------- */
  const navLinks = [...document.querySelectorAll('.main-nav .nav-link')];

  if (navLinks.length && 'IntersectionObserver' in window) {
    const linksBySection = new Map();

    navLinks.forEach((link) => {
      const id = link.getAttribute('href');
      if (id && id.startsWith('#')) linksBySection.set(id.slice(1), link);
    });

    const setCurrent = (link) => {
      navLinks.forEach((item) => {
        if (item === link) {
          item.setAttribute('aria-current', 'true');
        } else {
          item.removeAttribute('aria-current');
        }
      });
    };

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setCurrent(linksBySection.get(entry.target.id) || null);
        });
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
    );

    linksBySection.forEach((link, id) => {
      const section = document.getElementById(id);
      if (section) sectionObserver.observe(section);
    });

    // Sections without a matching nav link clear the current item.
    ['accueil', 'contact'].forEach((id) => {
      const section = document.getElementById(id);
      if (section) sectionObserver.observe(section);
    });
  }

  /* Reveal on scroll ------------------------------------------------------- */
  const reveals = [...document.querySelectorAll('.reveal')];

  if (reveals.length) {
    if ('IntersectionObserver' in window) {
      const revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          });
        },
        { rootMargin: '0px 0px -6% 0px', threshold: 0.06 }
      );

      reveals.forEach((element) => revealObserver.observe(element));
    } else {
      reveals.forEach((element) => element.classList.add('is-visible'));
    }
  }

  /* Contact form: client-side validation, then a pre-filled email ---------- */
  const form = document.getElementById('contact-form');

  if (form) {
    const status = document.getElementById('form-status');
    const fields = [...form.querySelectorAll('input, textarea')];
    const validators = {
      name: (value) => value.trim().length >= 2,
      email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim()),
      message: (value) => value.trim().length >= 10,
    };
    const messages = {
      name: 'Merci d’indiquer votre nom (2 caractères minimum).',
      email: 'Merci d’indiquer une adresse e-mail valide.',
      message: 'Quelques mots suffisent : 10 caractères minimum.',
    };

    const setError = (field, hasError) => {
      const error = document.getElementById(`error-${field.name}`);
      if (hasError) {
        field.setAttribute('aria-invalid', 'true');
        if (error) error.textContent = messages[field.name];
      } else {
        field.removeAttribute('aria-invalid');
        if (error) error.textContent = '';
      }
    };

    fields.forEach((field) => {
      field.addEventListener('input', () => {
        const validator = validators[field.name];
        if (!validator) return;
        if (field.getAttribute('aria-invalid') === 'true' && validator(field.value)) {
          setError(field, false);
        }
      });
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();

      let firstInvalid = null;

      fields.forEach((field) => {
        const validator = validators[field.name];
        if (!validator) return;
        const valid = validator(field.value);
        setError(field, !valid);
        if (!valid && !firstInvalid) firstInvalid = field;
      });

      if (firstInvalid) {
        if (status) {
          status.textContent = 'Merci de vérifier les champs signalés.';
          status.classList.add('is-error');
        }
        firstInvalid.focus();
        return;
      }

      const data = new FormData(form);
      const name = String(data.get('name') || '').trim();
      const email = String(data.get('email') || '').trim();
      const message = String(data.get('message') || '').trim();
      const subject = `Projet — ${name}`;
      const body = `${message}\n\n${name}\n${email}`;
      const mailto = `mailto:bonjour@wamei.fr?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

      if (status) {
        status.textContent = 'Votre messagerie s’ouvre avec le message prérempli. Vous pouvez aussi écrire à bonjour@wamei.fr.';
        status.classList.remove('is-error');
      }

      window.location.href = mailto;
    });
  }

  /* Footer year ------------------------------------------------------------ */
  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
