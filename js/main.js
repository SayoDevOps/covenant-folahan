/* ═══════════════════════════════════════════════════════════
   COVENANT FOLAHAN — Virtual Assistant Portfolio
   main.js
   ═══════════════════════════════════════════════════════════ */

'use strict';

/* ── 1. NAV: Glass on scroll ────────────────────────────── */
(function () {
  const nav = document.getElementById('nav');
  if (!nav) return;
  function update() {
    nav.classList.toggle('scrolled', window.scrollY > 50);
    document.documentElement.style.setProperty('--nav-height', `${nav.offsetHeight}px`);
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
})();


/* ── 2. MOBILE MENU ─────────────────────────────────────── */
(function () {
  const burger   = document.getElementById('burger');
  const drawer   = document.getElementById('drawer');
  const overlay  = document.getElementById('navOverlay');
  const closeBtn = document.getElementById('drawerClose');
  if (!burger || !drawer) return;

  function toggle(forceClose) {
    const open = !forceClose && !burger.classList.contains('open');
    burger.classList.toggle('open', open);
    drawer.classList.toggle('open', open);
    if (overlay) overlay.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    drawer.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  burger.addEventListener('click', () => toggle());
  if (closeBtn) closeBtn.addEventListener('click', () => toggle(true));
  if (overlay)  overlay.addEventListener('click', () => toggle(true));
  drawer.querySelectorAll('a').forEach(a => a.addEventListener('click', () => toggle(true)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') toggle(true); });
  window.addEventListener('resize', () => { if (window.innerWidth > 768) toggle(true); });
})();


/* ── 3. SMOOTH SCROLL with nav offset ───────────────────── */
(function () {
  const NAV_H = 76;
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      window.scrollTo({
        top: target.getBoundingClientRect().top + window.pageYOffset - NAV_H,
        behavior: 'smooth'
      });
    });
  });
})();


/* ── 4. ACTIVE NAV LINK ─────────────────────────────────── */
(function () {
  const sections = document.querySelectorAll('section[id]');
  const links    = document.querySelectorAll('.nav__link');
  if (!sections.length || !links.length) return;

  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const id = e.target.getAttribute('id');
      links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === `#${id}`));
    });
  }, { rootMargin: '-20% 0px -60% 0px' });

  sections.forEach(s => obs.observe(s));
})();


/* 5. SCROLL REVEAL */
(function () {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;

  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('visible');
      obs.unobserve(e.target);
    });
  }, { threshold: 0.07, rootMargin: '0px 0px -24px 0px' });

  items.forEach(el => obs.observe(el));
})();


/* ── 6. FOOTER YEAR ────────*/
(function () {
  const el = document.getElementById('yr');
  if (el) el.textContent = new Date().getFullYear();
})();


/* ── 7. FORM VALIDATION ─────────────────────────────────── */
(function () {
  const form = document.getElementById('contactForm');
  const nameField = document.getElementById('name');
  const emailField = document.getElementById('email');
  const messageField = document.getElementById('message');
  const submitBtn = document.getElementById('submitBtn');

  if (!form) return;

  // Validation rules
  const validators = {
    name: {
      validate: (val) => val.trim().length >= 2,
      error: 'Please enter your full name'
    },
    email: {
      validate: (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
      error: 'Please enter a valid email address'
    },
    message: {
      validate: (val) => val.trim().length >= 10,
      error: 'Please tell me a little more about your needs'
    }
  };

  // Clear error on input
  [nameField, emailField, messageField].forEach(field => {
    field.addEventListener('input', (e) => {
      const errorEl = document.getElementById(`${e.target.id}-error`);
      errorEl.classList.remove('show');
      e.target.classList.remove('error');
    });
  });

  // Form submission
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    let isValid = true;
    const fields = { name: nameField.value, email: emailField.value, message: messageField.value };

    // Validate each field
    Object.keys(fields).forEach(fieldName => {
      const field = document.getElementById(fieldName);
      const errorEl = document.getElementById(`${fieldName}-error`);
      const isFieldValid = validators[fieldName].validate(fields[fieldName]);

      if (!isFieldValid) {
        isValid = false;
        field.classList.add('error');
        errorEl.textContent = validators[fieldName].error;
        errorEl.classList.add('show');
      } else {
        field.classList.remove('error');
        errorEl.classList.remove('show');
      }
    });

    // If all valid, show success state and auto-reset
    if (isValid) {
      // Change button to green with success text
      submitBtn.classList.add('btn--sent');
      submitBtn.disabled = true;
      submitBtn.innerHTML = 'Sent ✓';

      // Submit via Formspree
      fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { 'Accept': 'application/json' }
      }).then(() => {
        // Auto-reset after exactly 3 seconds
        setTimeout(() => {
          form.reset();
          submitBtn.classList.remove('btn--sent');
          submitBtn.disabled = false;
          submitBtn.innerHTML = 'Send Message<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg>';
        }, 3000);
      }).catch(() => {
        // Error - reset for retry
        submitBtn.classList.remove('btn--sent');
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'Send Message<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg>';
      });
    }
  });
})();