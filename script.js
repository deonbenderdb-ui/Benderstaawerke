/* ═══════════════════════════════════════════════
   BENDER STEELWORKS — script.js
   ═══════════════════════════════════════════════ */

'use strict';

/* ── NAVBAR SCROLL ── */
(function () {
  var navbar = document.getElementById('navbar');
  if (!navbar) return;
  window.addEventListener('scroll', function () {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });
})();

/* ── HAMBURGER MOBILE MENU ── */
(function () {
  var hamburger = document.getElementById('hamburger');
  var navLinks  = document.getElementById('navLinks');
  if (!hamburger || !navLinks) return;

  hamburger.addEventListener('click', function () {
    var open = navLinks.classList.toggle('open');
    hamburger.classList.toggle('active', open);
    hamburger.setAttribute('aria-expanded', String(open));
  });

  navLinks.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      navLinks.classList.remove('open');
      hamburger.classList.remove('active');
      hamburger.setAttribute('aria-expanded', 'false');
    });
  });

  document.addEventListener('click', function (e) {
    if (!hamburger.contains(e.target) && !navLinks.contains(e.target)) {
      navLinks.classList.remove('open');
      hamburger.classList.remove('active');
    }
  });
})();

/* ── SMOOTH SCROLL ── */
(function () {
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var id = this.getAttribute('href').slice(1);
      if (!id) return;
      var target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      var navH = parseInt(
        getComputedStyle(document.documentElement).getPropertyValue('--nav-h')
      ) || 72;
      window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - navH, behavior: 'smooth' });
    });
  });
})();

/* ══════════════════════════════════════
   GALLERY CAROUSEL
   — Slides are sized by their natural content (image ratio or placeholder size).
   — Prev/Next advance one slide at a time.
   — Auto-plays every 5 s; pauses on hover/interaction.
   — Touch / mouse-drag supported.
══════════════════════════════════════ */
(function () {
  var track     = document.getElementById('carouselTrack');
  var prevBtn   = document.getElementById('carouselPrev');
  var nextBtn   = document.getElementById('carouselNext');
  var dotsWrap  = document.getElementById('carouselDots');
  var carousel  = document.getElementById('carousel');

  if (!track || !prevBtn || !nextBtn) return;

  var slides     = Array.prototype.slice.call(track.querySelectorAll('.carousel-slide'));
  var total      = slides.length;
  var current    = 0;
  var autoTimer  = null;
  var isPlaying  = true;
  var GAP        = 16;   // must match CSS gap value

  /* ── build dots ── */
  var dots = [];
  if (dotsWrap) {
    slides.forEach(function (_, i) {
      var dot = document.createElement('button');
      dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('aria-label', 'Go to slide ' + (i + 1));
      dot.addEventListener('click', function () { goTo(i); resetAuto(); });
      dotsWrap.appendChild(dot);
      dots.push(dot);
    });
  }

  /* ── measure the offset for slide[index] ──
     Each slide may have a different width, so we sum up widths+gaps
     from slide 0 to slide index-1.                                   */
  function offsetForSlide(index) {
    var offset = 0;
    for (var i = 0; i < index; i++) {
      offset += slides[i].offsetWidth + GAP;
    }
    return offset;
  }

  /* ── apply translation ── */
  function goTo(index) {
    // clamp
    if (index < 0) index = 0;
    if (index >= total) index = total - 1;
    current = index;

    track.style.transform = 'translateX(-' + offsetForSlide(current) + 'px)';

    dots.forEach(function (d, i) {
      d.classList.toggle('active', i === current);
    });

    prevBtn.disabled = current === 0;
    nextBtn.disabled = current === total - 1;
  }

  function next() { if (current < total - 1) goTo(current + 1); else goTo(0); }
  function prev() { if (current > 0) goTo(current - 1); else goTo(total - 1); }

  prevBtn.addEventListener('click', function () { prev(); resetAuto(); });
  nextBtn.addEventListener('click', function () { next(); resetAuto(); });

  /* ── auto-play ── */
  function startAuto() {
    stopAuto();
    autoTimer = setInterval(function () { if (isPlaying) next(); }, 5000);
  }
  function stopAuto() { if (autoTimer) { clearInterval(autoTimer); autoTimer = null; } }
  function resetAuto() { if (isPlaying) startAuto(); }

  /* pause on hover */
  if (carousel) {
    carousel.addEventListener('mouseenter', function () { isPlaying = false; });
    carousel.addEventListener('mouseleave', function () { isPlaying = true; });
  }

  /* ── keyboard arrows ── */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft')  { prev(); resetAuto(); }
    if (e.key === 'ArrowRight') { next(); resetAuto(); }
  });

  /* ── touch / mouse drag ── */
  var dragStart  = null;
  var dragOffset = 0;
  var isDragging = false;

  function onPointerDown(e) {
    dragStart  = e.type === 'touchstart' ? e.touches[0].clientX : e.clientX;
    isDragging = true;
    if (carousel) carousel.classList.add('grabbing');
    isPlaying  = false;
  }

  function onPointerMove(e) {
    if (!isDragging || dragStart === null) return;
    dragOffset = (e.type === 'touchmove' ? e.touches[0].clientX : e.clientX) - dragStart;
  }

  function onPointerUp() {
    if (!isDragging) return;
    isDragging = false;
    if (carousel) carousel.classList.remove('grabbing');
    if (Math.abs(dragOffset) > 50) {
      if (dragOffset < 0) next(); else prev();
    }
    dragStart  = null;
    dragOffset = 0;
    isPlaying  = true;
    resetAuto();
  }

  if (carousel) {
    carousel.addEventListener('mousedown',   onPointerDown);
    carousel.addEventListener('touchstart',  onPointerDown, { passive: true });
  }
  window.addEventListener('mousemove',  onPointerMove);
  window.addEventListener('touchmove',  onPointerMove, { passive: true });
  window.addEventListener('mouseup',    onPointerUp);
  window.addEventListener('touchend',   onPointerUp);

  /* ── reflow on window resize (slide widths may change) ── */
  window.addEventListener('resize', function () {
    goTo(current);
  }, { passive: true });

  /* ── init ── */
  goTo(0);
  startAuto();
})();

/* ── SCROLL REVEAL ── */
(function () {
  var items = [];

  function register() {
    document.querySelectorAll(
      '.service-card, .contact-card, .gallery, .about-text, .about-visual, .section-header'
    ).forEach(function (el) {
      if (!el.classList.contains('reveal')) {
        el.classList.add('reveal');
        items.push(el);
      }
    });
    /* stagger service cards */
    document.querySelectorAll('.service-card').forEach(function (c, i) {
      c.style.transitionDelay = (i % 4) * 0.07 + 's';
    });
  }

  function check() {
    var h = window.innerHeight;
    items.forEach(function (el) {
      if (!el.classList.contains('visible') && el.getBoundingClientRect().top < h - 70) {
        el.classList.add('visible');
      }
    });
  }

  register();
  check();
  window.addEventListener('scroll', check, { passive: true });
  window.addEventListener('resize', check, { passive: true });
})();

/* ── ACTIVE NAV LINK ── */
(function () {
  var ids   = ['home', 'services', 'about', 'gallery', 'contact'];
  var links = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', function () {
    var scrollY = window.scrollY + 100;
    var active  = ids[0];
    ids.forEach(function (id) {
      var el = document.getElementById(id);
      if (el && el.offsetTop <= scrollY) active = id;
    });
    links.forEach(function (link) {
      link.style.color = link.getAttribute('href') === '#' + active ? 'var(--blue)' : '';
    });
  }, { passive: true });
})();

/* ── MARQUEE PAUSE ON HOVER ── */
(function () {
  var strip = document.querySelector('.marquee-strip');
  var track = document.querySelector('.marquee-track');
  if (!strip || !track) return;
  strip.addEventListener('mouseenter', function () { track.style.animationPlayState = 'paused'; });
  strip.addEventListener('mouseleave', function () { track.style.animationPlayState = 'running'; });
})();

/* ── CONTACT FORM ── */
(function () {
  var form       = document.getElementById('contactForm');
  var submitBtn  = document.getElementById('submitBtn');
  var successMsg = document.getElementById('formSuccess');
  if (!form) return;

  function showErr(el)  { el.classList.add('error'); }
  function clearErr(el) { el.classList.remove('error'); }

  form.querySelectorAll('input, textarea').forEach(function (el) {
    el.addEventListener('input', function () { clearErr(el); });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    var name    = form.querySelector('#name');
    var phone   = form.querySelector('#phone');
    var message = form.querySelector('#message');
    var email   = form.querySelector('#email');
    var service = form.querySelector('#service');

    [name, phone, message].forEach(clearErr);
    var valid = true;
    if (!name.value.trim())    { showErr(name);    valid = false; }
    if (!phone.value.trim())   { showErr(phone);   valid = false; }
    if (!message.value.trim()) { showErr(message); valid = false; }
    if (!valid) return;

    var waText = [
      '*New Quote Request – Bender Steelworks*', '',
      '*Name:* '    + name.value.trim(),
      '*Phone:* '   + phone.value.trim(),
      email.value.trim()   ? '*Email:* '   + email.value.trim()   : null,
      service.value        ? '*Service:* ' + service.value        : null,
      '', '*Message:*', message.value.trim()
    ].filter(function (l) { return l !== null; }).join('\n');

    submitBtn.disabled = true;
    var btnText   = submitBtn.querySelector('.btn-text');
    var btnLoader = submitBtn.querySelector('.btn-loader');
    if (btnText)   btnText.style.display   = 'none';
    if (btnLoader) btnLoader.style.display = 'inline';

    setTimeout(function () {
      submitBtn.disabled = false;
      if (btnText)   btnText.style.display   = 'inline';
      if (btnLoader) btnLoader.style.display = 'none';
      if (successMsg) successMsg.style.display = 'block';
      window.open('https://wa.me/27739146692?text=' + encodeURIComponent(waText), '_blank', 'noopener,noreferrer');
      form.reset();
      if (successMsg) successMsg.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 800);
  });
})();