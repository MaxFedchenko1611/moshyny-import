/* ============================================================
   МОШЫНЫ ИМПОРТ — interactions
   ============================================================ */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isMobile = function () { return window.matchMedia('(max-width: 860px)').matches; };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };

  /* ---------- Header + mobile menu ---------- */
  var header = document.getElementById('header');
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');

  function closeMenu() {
    burger.classList.remove('is-open');
    nav.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Открыть меню');
    document.body.style.overflow = '';
  }

  burger.addEventListener('click', function () {
    var open = nav.classList.toggle('is-open');
    burger.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    document.body.style.overflow = open ? 'hidden' : '';
  });

  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) closeMenu();
  });

  window.addEventListener('resize', function () {
    if (window.innerWidth > 860) closeMenu();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      closeMenu();
      burger.focus();
    }
  });

  /* ---------- Scroll reveal ---------- */
  var revealEls = document.querySelectorAll('.rv, .title, .footer__giant');
  function revealAll() { revealEls.forEach(function (el) { el.classList.add('is-in'); }); }
  if ('IntersectionObserver' in window && !reduceMotion && !isMobile()) {
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        revealIO.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) { revealIO.observe(el); });
  } else {
    revealAll();
  }
  window.addEventListener('resize', function () {
    if (isMobile()) revealAll();
  });

  /* ---------- Animated counters ---------- */
  var counters = document.querySelectorAll('[data-count]');
  function animateCounter(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var duration = 1500;
    var start = null;
    function tick(now) {
      if (start === null) start = now;
      var p = Math.min((now - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased);
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  if ('IntersectionObserver' in window && !reduceMotion && !isMobile()) {
    var countIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        animateCounter(entry.target);
        countIO.unobserve(entry.target);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { countIO.observe(el); });
  } else {
    counters.forEach(function (el) { el.textContent = el.getAttribute('data-count'); });
  }

  /* ---------- Active nav link ---------- */
  var navLinks = document.querySelectorAll('.nav__link');
  var sections = document.querySelectorAll('main section[id]');
  if ('IntersectionObserver' in window && sections.length) {
    var navIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = '#' + entry.target.id;
        navLinks.forEach(function (link) {
          link.classList.toggle('is-active', link.getAttribute('href') === id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { navIO.observe(s); });
  }

  /* ---------- FAQ: one open at a time ---------- */
  var faqItems = document.querySelectorAll('.qa');
  faqItems.forEach(function (item) {
    item.addEventListener('toggle', function () {
      if (!item.open) return;
      faqItems.forEach(function (other) {
        if (other !== item) other.open = false;
      });
    });
  });

  /* ---------- Hero: fade-in, light scroll parallax ---------- */
  requestAnimationFrame(function () {
    requestAnimationFrame(function () { document.body.classList.add('is-loaded'); });
  });

  var hero = document.querySelector('.hero');
  var sy = 0;

  /* ---------- Footer: fit the giant wordmark to the container width ---------- */
  var giant = document.getElementById('footerGiant');
  var giantText = giant ? giant.querySelector('span') : null;

  var BASE_SIZE = 120; /* must match the font-size of .footer__giant span in CSS */

  function fitGiant() {
    if (!giantText) return;
    giantText.style.fontSize = BASE_SIZE + 'px';
    var cs = window.getComputedStyle(giant);
    var available = giant.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    var natural = giantText.scrollWidth;
    if (natural > 0 && available > 0) {
      giantText.style.fontSize = (BASE_SIZE * available / natural).toFixed(2) + 'px';
    }
  }
  fitGiant();
  window.addEventListener('resize', fitGiant);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(fitGiant);
  }
  window.addEventListener('load', fitGiant);

  /* ---------- Scroll loop ---------- */
  var vh = window.innerHeight;
  var ticking = false;

  function frame() {
    ticking = false;
    var y = window.scrollY;
    vh = window.innerHeight;

    header.classList.toggle('is-scrolled', y > 10);

    if (!reduceMotion) {
      /* only the hero parallaxes, and only while it is on screen */
      var target = clamp(y / vh, 0, 1);
      sy = lerp(sy, target, 0.2);
      document.documentElement.style.setProperty('--sy', sy.toFixed(4));
      if (Math.abs(sy - target) > 0.001) requestAnimationFrame(frame);
    }
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(frame);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('load', onScroll);
  onScroll();

  /* ---------- Lead form ----------
     Demo mode: nothing is sent to a server.
     Integration point: sendLead() — replace the stub with a fetch() call. */
  var form = document.getElementById('leadForm');
  var success = document.getElementById('formSuccess');

  function setError(input, message) {
    var field = input.closest('.form__field');
    var err = field.querySelector('.form__error');
    field.classList.toggle('is-invalid', Boolean(message));
    if (err) err.textContent = message || '';
  }

  function validate() {
    var ok = true;
    var name = form.elements.name;
    var contact = form.elements.contact;

    if (name.value.trim().length < 2) {
      setError(name, 'Укажите имя — минимум 2 символа');
      ok = false;
    } else {
      setError(name, '');
    }

    var cv = contact.value.trim();
    var isPhone = /^[+]?[\d\s\-()]{10,18}$/.test(cv);
    var isTelegram = /^@[A-Za-z0-9_]{4,32}$/.test(cv);
    if (!cv || (!isPhone && !isTelegram)) {
      setError(contact, 'Укажите телефон или Telegram в формате @username');
      ok = false;
    } else {
      setError(contact, '');
    }

    if (!ok) {
      var firstInvalid = form.querySelector('.is-invalid input');
      if (firstInvalid) firstInvalid.focus();
    }
    return ok;
  }

  function sendLead(data) {
    // TODO: replace with a real request, e.g.
    // return fetch('/api/leads', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(data)
    // }).then(function (res) { if (!res.ok) throw new Error('lead failed'); });
    return new Promise(function (resolve) {
      setTimeout(function () {
        console.info('[Мошыны Импорт] Заявка (демо-режим):', data);
        resolve();
      }, 700);
    });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate()) return;

    var btn = form.querySelector('.form__submit');
    btn.disabled = true;
    btn.textContent = 'Отправляем…';

    sendLead({
      name: form.elements.name.value.trim(),
      contact: form.elements.contact.value.trim(),
      car: form.elements.car.value.trim(),
      comment: form.elements.comment.value.trim(),
      createdAt: new Date().toISOString()
    }).then(function () {
      success.hidden = false;
      success.setAttribute('tabindex', '-1');
      success.focus();
    }).catch(function () {
      btn.disabled = false;
      btn.textContent = 'Отправить заявку';
      setError(form.elements.contact, 'Не удалось отправить. Попробуйте ещё раз или напишите нам в Telegram.');
    });
  });

  form.addEventListener('input', function (e) {
    if (e.target.matches('input, textarea')) setError(e.target, '');
  });
})();
