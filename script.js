/* =========================================================
   Abinav B (Trace) — portfolio
   Motion layer: silk background parallax · scroll reveals ·
   word-mask reveals · stat counters · scroll progress ·
   header state · mobile nav · custom cursor
   ========================================================= */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer  = window.matchMedia('(pointer: fine)').matches;
  var $  = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var clamp = function (value, min, max) { return value < min ? min : (value > max ? max : value); };

  /* =======================================================
     1. Masked word reveals
     Wraps every word of a [data-split] heading in an
     overflow-hidden mask so the words rise into place.
     ======================================================= */
  function splitWords(root) {
    var textNodes = [];

    (function collect(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) textNodes.push(child);
        else if (child.nodeType === 1 && child.tagName !== 'BR') collect(child);
      });
    })(root);

    var index = 0;

    textNodes.forEach(function (node) {
      var parts = node.nodeValue.split(/(\s+)/);
      if (parts.length < 2 && !parts[0].trim()) return;

      var fragment = document.createDocumentFragment();

      parts.forEach(function (part) {
        if (!part) return;

        if (/^\s+$/.test(part)) {
          fragment.appendChild(document.createTextNode(part));
          return;
        }

        var mask = document.createElement('span');
        mask.className = 'word';

        var inner = document.createElement('span');
        inner.className = 'word__inner';
        inner.textContent = part;
        inner.style.transitionDelay = (index * 55) + 'ms';
        index += 1;

        mask.appendChild(inner);
        fragment.appendChild(mask);
      });

      if (node.parentNode) node.parentNode.replaceChild(fragment, node);
    });
  }

  /* =======================================================
     2. Reveal observer — content blocks, split headings
        and the stat counters
     ======================================================= */
  function initReveals() {
    if (!reduceMotion) $$('[data-split]').forEach(splitWords);

    var items = $$('[data-reveal]');
    var counters = $$('[data-count]');

    if (reduceMotion || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      counters.forEach(function (el) { el.textContent = el.getAttribute('data-count'); });
      return;
    }

    items.forEach(function (el) {
      var delay = el.getAttribute('data-reveal-delay');
      if (delay) el.style.setProperty('--d', delay);
    });

    var pending = items.slice();

    var reveal = function (el) {
      el.classList.add('is-visible');
      observer.unobserve(el);
      var at = pending.indexOf(el);
      if (at > -1) pending.splice(at, 1);
    };

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) reveal(entry.target);
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.01 });

    items.forEach(function (el) { observer.observe(el); });

    /* Safety net: content living in the bottom sliver of the page would never
       enter the shrunk observation area, so release it at the end of the scroll. */
    var flushPending = function () {
      if (!pending.length) {
        window.removeEventListener('scroll', flushPending);
        window.removeEventListener('resize', flushPending);
        return;
      }
      if (window.innerHeight + window.scrollY < document.documentElement.scrollHeight - 4) return;
      pending.slice().forEach(reveal);
    };
    window.addEventListener('scroll', flushPending, { passive: true });
    window.addEventListener('resize', flushPending);
    flushPending();

    /* --- stat counters --- */
    if (!counters.length) return;

    var countObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        countUp(entry.target);
        countObserver.unobserve(entry.target);
      });
    }, { threshold: 0.6 });

    counters.forEach(function (el) { countObserver.observe(el); });
  }

  function countUp(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    var start = null;
    var DURATION = 1200;

    function step(timestamp) {
      if (start === null) start = timestamp;
      var progress = clamp((timestamp - start) / DURATION, 0, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(step);
    }

    el.textContent = '0';
    requestAnimationFrame(step);
  }

  /* =======================================================
     3. Header state + mobile navigation
     ======================================================= */
  function initHeader() {
    var header = $('[data-header]');
    var toggle = $('[data-menu-toggle]');
    var nav    = $('[data-mobile-nav]');

    if (header) {
      var update = function () {
        header.classList.toggle('site-header--scrolled', window.scrollY > 20);
      };
      window.addEventListener('scroll', update, { passive: true });
      update();
    }

    if (!toggle || !nav) return;

    var closeTimer = null;

    function setMenu(open) {
      window.clearTimeout(closeTimer);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      $('.menu-line--first', toggle).classList.toggle('is-open', open);
      $('.menu-line--last', toggle).classList.toggle('is-open', open);

      if (open) {
        nav.hidden = false;
        requestAnimationFrame(function () { nav.classList.add('is-open'); });
      } else {
        nav.classList.remove('is-open');
        closeTimer = window.setTimeout(function () {
          if (toggle.getAttribute('aria-expanded') === 'false') nav.hidden = true;
        }, 240);
      }
    }

    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });

    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) setMenu(false);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        toggle.focus();
      }
    });

    var desktop = window.matchMedia('(min-width: 768px)');
    var onDesktop = function (event) { if (event.matches) setMenu(false); };
    if (desktop.addEventListener) desktop.addEventListener('change', onDesktop);
    else if (desktop.addListener) desktop.addListener(onDesktop);
  }

  /* =======================================================
     4. Cinematics — one on-demand rAF loop. It wakes on
        pointer/scroll/hover, reads layout before writing, and
        parks itself as soon as the silk + cursor settle.
        Drives the silk drift, scroll progress and cursor.
     ======================================================= */
  function initCinematics() {
    var silkField   = $('[data-silk-field]');
    var ribbons     = $('[data-silk-ribbons]');
    var progressBar = $('[data-progress]');
    var cursor      = $('[data-cursor]');
    var dot         = $('[data-cursor-dot]');
    var ring        = $('[data-cursor-ring]');

    var useCursor = !!(cursor && dot && ring && finePointer && !reduceMotion);
    var HOVERABLE = 'a, button, [data-cursor-hover]';

    /* Cached page height — measured only on resize / font swap, never per frame. */
    var scrollMax = 1;
    function measure() {
      scrollMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    }

    function paintProgress() {
      if (!progressBar) return;
      var pct = clamp(window.scrollY / scrollMax, 0, 1) * 100;
      progressBar.style.width = pct.toFixed(2) + '%';
    }

    /* -- pointer state for silk + cursor -- */
    var pointer = { x: 0, y: 0 };
    var silk = { x: 0, y: 0, ribbon: 0 };
    var lastScrollY = window.scrollY;

    var cursorTarget = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    var dotPos = { x: cursorTarget.x, y: cursorTarget.y };
    var ringPos = { x: cursorTarget.x, y: cursorTarget.y };
    var dotScale = 1, ringScale = 0, targetDotScale = 1, targetRingScale = 0;

    var rafId = 0;

    function frame() {
      rafId = 0;

      /* ---- read first ---- */
      var y = window.scrollY;
      var scrollMoved = y !== lastScrollY;
      lastScrollY = y;

      var busy = false;

      /* ---- silk background parallax (lerp while the gap is > 0.05px) ---- */
      if (silkField && !reduceMotion) {
        var drift = -(y * 0.022);
        silk.x += (pointer.x - silk.x) * 0.075;
        silk.y += (pointer.y - silk.y) * 0.075;
        var ribbonTarget = Math.min(y * -0.045, 0);
        silk.ribbon += (ribbonTarget - silk.ribbon) * 0.075;

        if (Math.abs(pointer.x - silk.x) > 0.05 || Math.abs(pointer.y - silk.y) > 0.05 ||
            Math.abs(ribbonTarget - silk.ribbon) > 0.05 || scrollMoved) {
          busy = true;
        }

        silkField.style.transform = 'translate3d(' + silk.x.toFixed(2) + 'px,' + (silk.y + drift).toFixed(2) + 'px,0)';
        if (ribbons) ribbons.style.transform = 'translate3d(0,' + silk.ribbon.toFixed(2) + 'px,0)';
      }

      /* ---- custom cursor ---- */
      if (useCursor) {
        dotPos.x  += (cursorTarget.x - dotPos.x) * 0.32;
        dotPos.y  += (cursorTarget.y - dotPos.y) * 0.32;
        ringPos.x += (cursorTarget.x - ringPos.x) * 0.16;
        ringPos.y += (cursorTarget.y - ringPos.y) * 0.16;
        dotScale  += (targetDotScale - dotScale) * 0.2;
        ringScale += (targetRingScale - ringScale) * 0.2;

        if (Math.abs(cursorTarget.x - dotPos.x) > 0.1 || Math.abs(cursorTarget.y - dotPos.y) > 0.1 ||
            Math.abs(cursorTarget.x - ringPos.x) > 0.1 || Math.abs(cursorTarget.y - ringPos.y) > 0.1 ||
            Math.abs(targetDotScale - dotScale) > 0.005 || Math.abs(targetRingScale - ringScale) > 0.005) {
          busy = true;
        }

        dot.style.transform = 'translate3d(' + dotPos.x.toFixed(2) + 'px,' + dotPos.y.toFixed(2) + 'px,0) scale(' + dotScale.toFixed(3) + ')';
        ring.style.transform = 'translate3d(' + ringPos.x.toFixed(2) + 'px,' + ringPos.y.toFixed(2) + 'px,0) scale(' + ringScale.toFixed(3) + ')';
      }

      if (busy) rafId = requestAnimationFrame(frame);
    }

    function wake() {
      if (!rafId) rafId = requestAnimationFrame(frame);
    }

    /* -- events that wake the loop -- */
    if (!reduceMotion) {
      window.addEventListener('pointermove', function (event) {
        pointer.x = (event.clientX / window.innerWidth - 0.5) * 46;
        pointer.y = (event.clientY / window.innerHeight - 0.5) * 36;
        if (useCursor) {
          cursor.classList.add('is-active');
          cursorTarget.x = event.clientX;
          cursorTarget.y = event.clientY;
        }
        wake();
      }, { passive: true });
    }

    window.addEventListener('scroll', function () {
      paintProgress();
      wake();
    }, { passive: true });

    window.addEventListener('resize', function () {
      measure();
      paintProgress();
      wake();
    }, { passive: true });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { measure(); paintProgress(); });
    }

    if (useCursor) {
      document.addEventListener('pointerover', function (event) {
        if (event.target.closest && event.target.closest(HOVERABLE)) {
          cursor.classList.add('is-hovering');
          targetDotScale = 0;
          targetRingScale = 1;
          wake();
        }
      });
      document.addEventListener('pointerout', function (event) {
        if (event.target.closest && event.target.closest(HOVERABLE)) {
          cursor.classList.remove('is-hovering');
          targetDotScale = 1;
          targetRingScale = 0;
          wake();
        }
      });
      document.addEventListener('pointerleave', function () { cursor.classList.remove('is-active'); });
      document.addEventListener('pointerenter', function () { cursor.classList.add('is-active'); });
    }

    measure();
    paintProgress();
    wake();
  }

  /* =======================================================
     5. Year stamp
     ======================================================= */
  function initYear() {
    var year = String(new Date().getFullYear());
    $$('[data-year]').forEach(function (el) { el.textContent = year; });
  }

  /* =======================================================
     Boot
     ======================================================= */
  function boot() {
    initReveals();
    initHeader();
    initCinematics();
    initYear();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
