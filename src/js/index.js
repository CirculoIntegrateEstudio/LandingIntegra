/* =====================================================
   Círculo de Estudios Intégrate (CEID) — interacciones
   ===================================================== */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Menú móvil ---------- */
  var burger = document.getElementById('burger');
  var menu = document.getElementById('mobileMenu');

  function closeMenu() {
    menu.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Abrir menú');
  }

  burger.addEventListener('click', function () {
    var open = menu.classList.toggle('open');
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  });

  menu.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.classList.contains('open')) {
      closeMenu();
      burger.focus();
    }
  });

  /* ---------- Header: sombra al hacer scroll + barra de progreso ---------- */
  var header = document.getElementById('siteHeader');
  var progress = document.getElementById('scrollProgress');

  function onScroll() {
    header.classList.toggle('is-stuck', window.scrollY > 8);

    var max = document.documentElement.scrollHeight - window.innerHeight;
    var pct = max > 0 ? window.scrollY / max : 0;
    progress.style.transform = 'scaleX(' + Math.min(1, Math.max(0, pct)) + ')';
  }

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      onScroll();
      ticking = false;
    });
  }, { passive: true });
  onScroll();

  /* ---------- Año actual ---------- */
  document.getElementById('year').textContent = new Date().getFullYear();

  /* ---------- Reveal on scroll, escalonado por grupo ---------- */
  var revealIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      revealIO.unobserve(e.target);
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal').forEach(function (el) {
    // Los hermanos de una misma grilla entran en cascada, no todos a la vez.
    var siblings = Array.prototype.filter.call(el.parentNode.children, function (n) {
      return n.classList.contains('reveal');
    });
    var i = siblings.indexOf(el);
    el.style.setProperty('--d', Math.min(i, 6) * 70 + 'ms');
    revealIO.observe(el);
  });

  /* ---------- Contadores de las cifras del hero ---------- */
  document.querySelectorAll('[data-count]').forEach(function (el) {
    var target = Number(el.dataset.count);
    var prefix = el.dataset.prefix || '';

    if (reduced) {
      el.textContent = prefix + target;
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      io.disconnect();

      var duration = 1100;
      var start = null;

      function frame(now) {
        if (start === null) start = now;
        var t = Math.min(1, (now - start) / duration);
        var eased = 1 - Math.pow(1 - t, 3); // easeOutCubic
        el.textContent = prefix + Math.round(target * eased);
        if (t < 1) window.requestAnimationFrame(frame);
      }
      window.requestAnimationFrame(frame);
    }, { threshold: 0.6 });

    io.observe(el);
  });

  /* ---------- Scroll spy: resalta el enlace de la sección visible ---------- */
  var navLinks = Array.prototype.slice.call(
    document.querySelectorAll('#navLinks a[href^="#"]')
  );
  var sections = navLinks
    .map(function (a) { return document.querySelector(a.getAttribute('href')); })
    .filter(Boolean);

  if (sections.length) {
    var spyIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        navLinks.forEach(function (a) {
          a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    sections.forEach(function (s) { spyIO.observe(s); });
  }

  /* ---------- Foco que sigue al cursor sobre la tarjeta del hero ---------- */
  var heroCard = document.getElementById('heroCard');
  if (heroCard && !reduced && window.matchMedia('(hover: hover)').matches) {
    heroCard.addEventListener('pointermove', function (e) {
      var r = heroCard.getBoundingClientRect();
      heroCard.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      heroCard.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  }
})();
