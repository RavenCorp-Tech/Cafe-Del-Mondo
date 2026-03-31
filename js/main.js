/* ============================================================
   CAFÉ DEL MONDO v2 — MAIN SCRIPT
   Advanced interactions, animations, UX
   ============================================================ */

'use strict';

/* ── INITIAL REVEAL ──────────────────────────────────────── */
window.addEventListener('DOMContentLoaded', () => {
  startHeroReveal();
});

function startHeroReveal() {
  document.querySelectorAll('.hero .reveal-fade, .hero .reveal-clip, .hero .reveal-up').forEach(el => {
    const delay = parseInt(el.dataset.delay || 0, 10);
    setTimeout(() => el.classList.add('vis'), delay);
  });
}

/* ── NAV ─────────────────────────────────────────────────── */
(function initNav() {
  const nav       = document.getElementById('nav');
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');
  const overlay   = document.getElementById('navOverlay');

  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive:true });

  function openNav() {
    hamburger.classList.add('open');
    navLinks.classList.add('open');
    overlay.classList.add('visible');
    document.body.style.overflow = 'hidden';
  }
  function closeNav() {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
    overlay.classList.remove('visible');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', () => navLinks.classList.contains('open') ? closeNav() : openNav());
  overlay.addEventListener('click', closeNav);
  navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', closeNav));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeNav(); });
})();

/* ── SCROLL REVEAL ───────────────────────────────────────── */
(function initReveal() {
  const els = document.querySelectorAll('.reveal-up, .reveal-fade, .reveal-left, .reveal-right');
  const io  = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el    = entry.target;
      const delay = parseInt(el.dataset.delay || 0, 10);
      setTimeout(() => el.classList.add('vis'), delay);
      io.unobserve(el);
    });
  }, { threshold: 0.18, rootMargin: '0px 0px -8% 0px' });

  els.forEach(el => io.observe(el));
})();

/* ── SMOOTH ANCHOR SCROLL ────────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id === '#') return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    const offset = 76;
    window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - offset, behavior: 'smooth' });
  });
});

/* ── MENU DESKTOP CAROUSEL ─────────────────────────────── */
(function initMenuDesktopCarousel() {
  const scroller = document.querySelector('.menu-masonry');
  if (!scroller) return;

  const media = window.matchMedia('(min-width: 769px)');
  let originals = [];
  let segmentWidth = 0;
  let isReady = false;
  let isDragging = false;
  let didDrag = false;
  let dragStartX = 0;
  let dragStartScroll = 0;
  let smoothTargetLeft = null;
  let smoothRafId = 0;

  const allCards = () => Array.from(scroller.querySelectorAll('.menu-category-card'));
  const realCards = () => allCards().filter(card => !card.classList.contains('menu-clone'));

  const clampScrollLeft = value => {
    const max = Math.max(0, scroller.scrollWidth - scroller.clientWidth);
    return Math.max(0, Math.min(value, max));
  };

  const stopSmoothScroll = () => {
    if (smoothRafId) {
      cancelAnimationFrame(smoothRafId);
      smoothRafId = 0;
    }
    smoothTargetLeft = null;
  };

  const animateSmoothScroll = () => {
    if (smoothTargetLeft === null) {
      smoothRafId = 0;
      return;
    }

    const diff = smoothTargetLeft - scroller.scrollLeft;
    if (Math.abs(diff) < 0.6) {
      scroller.scrollLeft = smoothTargetLeft;
      smoothTargetLeft = null;
      normalizeLoopPosition();
      updateDepthStates();
      smoothRafId = 0;
      return;
    }

    scroller.scrollLeft += diff * 0.16;
    normalizeLoopPosition();
    updateDepthStates();
    smoothRafId = requestAnimationFrame(animateSmoothScroll);
  };

  const queueSmoothScrollBy = delta => {
    const base = smoothTargetLeft === null ? scroller.scrollLeft : smoothTargetLeft;
    smoothTargetLeft = clampScrollLeft(base + delta);
    if (!smoothRafId) {
      smoothRafId = requestAnimationFrame(animateSmoothScroll);
    }
  };

  const clearStateClasses = () => {
    allCards().forEach(card => {
      card.classList.remove('menu-card-active', 'menu-card-side', 'menu-card-far');
    });
  };

  const centerCard = (card, smooth) => {
    if (!card) return;
    const target = card.offsetLeft - (scroller.clientWidth - card.offsetWidth) / 2;
    const clamped = clampScrollLeft(target);

    if (smooth) {
      const base = smoothTargetLeft === null ? scroller.scrollLeft : smoothTargetLeft;
      queueSmoothScrollBy(clamped - base);
      return;
    }

    stopSmoothScroll();
    scroller.scrollLeft = clamped;
  };

  const measureSegment = () => {
    if (!originals.length) {
      segmentWidth = 0;
      return;
    }
    const gap = parseFloat(window.getComputedStyle(scroller).gap || '0');
    const totalWidth = originals.reduce((sum, card) => sum + card.getBoundingClientRect().width, 0);
    segmentWidth = totalWidth + gap * (originals.length - 1);
  };

  const normalizeLoopPosition = () => {
    if (!isReady || !segmentWidth || !originals.length) return;
    let viewportCenter = scroller.scrollLeft + scroller.clientWidth / 2;
    const firstCenter = originals[0].offsetLeft + originals[0].offsetWidth / 2;
    const lastCard = originals[originals.length - 1];
    const lastCenter = lastCard.offsetLeft + lastCard.offsetWidth / 2;

    while (viewportCenter < firstCenter) {
      scroller.scrollLeft += segmentWidth;
      if (smoothTargetLeft !== null) smoothTargetLeft += segmentWidth;
      viewportCenter += segmentWidth;
    }
    while (viewportCenter > lastCenter) {
      scroller.scrollLeft -= segmentWidth;
      if (smoothTargetLeft !== null) smoothTargetLeft -= segmentWidth;
      viewportCenter -= segmentWidth;
    }
  };

  const updateDepthStates = () => {
    if (!isReady) return;
    const cards = allCards();
    if (!cards.length) return;

    const viewportCenter = scroller.scrollLeft + scroller.clientWidth / 2;
    let activeIndex = 0;
    let minDistance = Number.POSITIVE_INFINITY;

    cards.forEach((card, idx) => {
      const center = card.offsetLeft + card.offsetWidth / 2;
      const distance = Math.abs(center - viewportCenter);
      if (distance < minDistance) {
        minDistance = distance;
        activeIndex = idx;
      }
    });

    clearStateClasses();
    cards[activeIndex].classList.add('menu-card-active');

    const leftIndex = (activeIndex - 1 + cards.length) % cards.length;
    const rightIndex = (activeIndex + 1) % cards.length;
    cards[leftIndex].classList.add('menu-card-side');
    cards[rightIndex].classList.add('menu-card-side');

    cards.forEach((card, idx) => {
      if (idx !== activeIndex && idx !== leftIndex && idx !== rightIndex) {
        card.classList.add('menu-card-far');
      }
    });
  };

  const onScroll = () => {
    normalizeLoopPosition();
    updateDepthStates();
  };

  const onWheel = e => {
    if (!isReady || !media.matches) return;
    const delta = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (delta === 0) return;
    e.preventDefault();
    queueSmoothScrollBy(delta * 1.05);
  };

  const onCardClick = e => {
    if (!isReady || !media.matches) return;
    if (didDrag) {
      e.preventDefault();
      return;
    }
    const card = e.target.closest('.menu-category-card');
    if (!card || !scroller.contains(card)) return;
    centerCard(card, true);
  };

  const startDrag = e => {
    if (!isReady || !media.matches || e.button !== 0) return;
    if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    isDragging = true;
    didDrag = false;
    stopSmoothScroll();
    scroller.classList.add('dragging');
    dragStartX = e.clientX;
    dragStartScroll = scroller.scrollLeft;
    if (typeof scroller.setPointerCapture === 'function') {
      try {
        scroller.setPointerCapture(e.pointerId);
      } catch (err) {
      }
    }
    e.preventDefault();
  };

  const moveDrag = e => {
    if (!isDragging) return;
    e.preventDefault();
    const rawDx = e.clientX - dragStartX;
    const dx = rawDx * 1.12;
    if (Math.abs(rawDx) > 6) didDrag = true;
    scroller.scrollLeft = dragStartScroll - dx;
  };

  const endDrag = e => {
    if (!isDragging) return;
    isDragging = false;
    scroller.classList.remove('dragging');
    if (e && typeof scroller.releasePointerCapture === 'function' && typeof e.pointerId === 'number') {
      try {
        if (typeof scroller.hasPointerCapture === 'function' && scroller.hasPointerCapture(e.pointerId)) {
          scroller.releasePointerCapture(e.pointerId);
        }
      } catch (err) {
      }
    }
    if (didDrag) {
      setTimeout(() => {
        didDrag = false;
      }, 0);
    }
  };

  const makeClone = card => {
    const clone = card.cloneNode(true);
    clone.classList.add('menu-clone');
    clone.setAttribute('aria-hidden', 'true');
    clone.classList.remove('reveal-up', 'reveal-fade', 'reveal-left', 'reveal-right', 'vis');
    clone.removeAttribute('data-delay');
    return clone;
  };

  const activate = () => {
    if (isReady) return;
    originals = realCards();
    if (originals.length < 2) return;

    scroller.classList.add('menu-carousel-ready');

    const headFrag = document.createDocumentFragment();
    originals.forEach(card => {
      headFrag.appendChild(makeClone(card));
    });
    scroller.insertBefore(headFrag, scroller.firstChild);

    const tailFrag = document.createDocumentFragment();
    originals.forEach(card => {
      tailFrag.appendChild(makeClone(card));
    });
    scroller.appendChild(tailFrag);

    measureSegment();
    isReady = true;

    requestAnimationFrame(() => {
      centerCard(originals[0], false);
      updateDepthStates();
    });
  };

  const deactivate = () => {
    if (!isReady) return;
    stopSmoothScroll();
    scroller.classList.remove('menu-carousel-ready', 'dragging');
    scroller.querySelectorAll('.menu-clone').forEach(node => node.remove());
    clearStateClasses();
    scroller.scrollLeft = 0;
    isDragging = false;
    originals = [];
    segmentWidth = 0;
    isReady = false;
  };

  const syncMode = () => {
    if (media.matches) activate();
    else deactivate();
  };

  scroller.addEventListener('scroll', onScroll, { passive: true });
  scroller.addEventListener('wheel', onWheel, { passive: false, capture: true });
  scroller.addEventListener('click', onCardClick);
  scroller.addEventListener('pointerdown', startDrag);
  scroller.addEventListener('pointermove', moveDrag);
  scroller.addEventListener('pointerup', endDrag);
  scroller.addEventListener('pointercancel', endDrag);
  scroller.addEventListener('pointerleave', e => {
    if (!isDragging) return;
    if (typeof scroller.hasPointerCapture === 'function' && scroller.hasPointerCapture(e.pointerId)) return;
    endDrag(e);
  });

  window.addEventListener('resize', () => {
    if (!isReady) return;
    if (smoothTargetLeft !== null) smoothTargetLeft = clampScrollLeft(smoothTargetLeft);
    measureSegment();
    updateDepthStates();
  }, { passive: true });

  if (typeof media.addEventListener === 'function') {
    media.addEventListener('change', syncMode);
  } else {
    media.addListener(syncMode);
  }

  syncMode();
})();

/* ── GALLERY LIGHTBOX ────────────────────────────────────── */
(function initLightbox() {
  const galleryItems = Array.from(document.querySelectorAll('.gal-item'));
  const lightbox  = document.getElementById('lightbox');
  const backdrop  = document.getElementById('lbBackdrop');
  const lbImg     = document.getElementById('lbImg');
  const lbClose   = document.getElementById('lbClose');
  const lbPrev    = document.getElementById('lbPrev');
  const lbNext    = document.getElementById('lbNext');
  const lbCaption = document.getElementById('lbCaption');
  const BACKDROP_FADE_MS = 360;
  let current = 0;

  function open(idx) {
    current = idx;
    const item    = galleryItems[idx];
    const img     = item.querySelector('img');
    const caption = item.querySelector('.gal-overlay span');
    lbImg.src     = img.src;
    lbImg.alt     = img.alt;
    lbCaption.textContent = caption ? caption.textContent : '';
    lightbox.classList.add('open');
    backdrop.classList.add('open');
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => backdrop.classList.add('vis'));
  }
  function close() {
    lightbox.classList.remove('open');
    backdrop.classList.remove('vis');
    setTimeout(() => { backdrop.classList.remove('open'); }, BACKDROP_FADE_MS);
    document.body.style.overflow = '';
  }
  function prev() {
    current = (current - 1 + galleryItems.length) % galleryItems.length;
    const img = galleryItems[current].querySelector('img');
    const cap = galleryItems[current].querySelector('.gal-overlay span');
    lbImg.src = img.src;
    lbCaption.textContent = cap ? cap.textContent : '';
  }
  function next() {
    current = (current + 1) % galleryItems.length;
    const img = galleryItems[current].querySelector('img');
    const cap = galleryItems[current].querySelector('.gal-overlay span');
    lbImg.src = img.src;
    lbCaption.textContent = cap ? cap.textContent : '';
  }

  galleryItems.forEach((item, idx) => item.addEventListener('click', () => open(idx)));
  lbClose.addEventListener('click', close);
  backdrop.addEventListener('click', close);
  lbPrev.addEventListener('click', e => { e.stopPropagation(); prev(); });
  lbNext.addEventListener('click', e => { e.stopPropagation(); next(); });

  document.addEventListener('keydown', e => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape')      close();
    if (e.key === 'ArrowLeft')   prev();
    if (e.key === 'ArrowRight')  next();
  });

  // Touch swipe
  let touchX = 0;
  lightbox.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive:true });
  lightbox.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) dx < 0 ? next() : prev();
  });
})();

/* ── GALLERY HORIZONTAL SCROLL ──────────────────────────── */
(function initGalleryScroll() {
  const el = document.querySelector('.gallery-scroll');
  const track = document.querySelector('.gallery-track');
  const prevBtn = document.getElementById('gallery-prev');
  const nextBtn = document.getElementById('gallery-next');
  if (!el || !track || !prevBtn || !nextBtn) return;

  const smoothScrollTo = left => {
    const target = Math.max(0, Math.min(left, el.scrollWidth - el.clientWidth));
    if (typeof el.scrollTo === 'function') {
      try {
        el.scrollTo({ left: target, behavior: 'smooth' });
        return;
      } catch (err) {
      }
    }
    el.scrollLeft = target;
  };

  const getStep = () => {
    const card = el.querySelector('.gal-item');
    if (!card) return Math.max(el.clientWidth * 0.8, 240);
    const gap = parseFloat(window.getComputedStyle(track).gap || '0');
    return card.getBoundingClientRect().width + gap;
  };

  const scrollOneCard = direction => {
    const step = getStep();
    const currentIndex = Math.round(el.scrollLeft / step);
    smoothScrollTo((currentIndex + direction) * step);
  };

  const updateBtns = () => {
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const hasOverflow = maxScroll > 8;
    const atStart = el.scrollLeft <= 5;
    const atEnd = el.scrollLeft >= maxScroll - 5;
    prevBtn.classList.toggle('is-edge', !hasOverflow || atStart);
    nextBtn.classList.toggle('is-edge', !hasOverflow || atEnd);
  };

  let lastPointerTs = 0;
  const bindScrollButton = (btn, direction) => {
    const run = () => scrollOneCard(direction);
    btn.addEventListener('pointerup', e => {
      lastPointerTs = Date.now();
      e.preventDefault();
      run();
    });
    btn.addEventListener('click', e => {
      if (Date.now() - lastPointerTs < 350) return;
      e.preventDefault();
      run();
    });
  };

  bindScrollButton(prevBtn, -1);
  bindScrollButton(nextBtn, 1);

  el.addEventListener('scroll', updateBtns, { passive: true });
  window.addEventListener('resize', updateBtns, { passive: true });
  window.addEventListener('orientationchange', updateBtns, { passive: true });
  window.addEventListener('load', updateBtns, { passive: true });
  requestAnimationFrame(updateBtns);
  setTimeout(updateBtns, 180);

  let isDown = false;
  let didDrag = false;
  let startX = 0;
  let scrollLeft = 0;

  const resetDrag = () => {
    isDown = false;
    el.classList.remove('dragging');
    if (didDrag) {
      setTimeout(() => {
        didDrag = false;
      }, 0);
    }
  };

  el.addEventListener('mousedown', e => {
    isDown = true;
    didDrag = false;
    el.classList.add('dragging');
    startX = e.pageX - el.offsetLeft;
    scrollLeft = el.scrollLeft;
  });
  el.addEventListener('mouseleave', resetDrag);
  el.addEventListener('mouseup', resetDrag);
  el.addEventListener('mousemove', e => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - el.offsetLeft;
    const dx = (x - startX) * 1.2;
    if (Math.abs(dx) > 6) didDrag = true;
    el.scrollLeft = scrollLeft - dx;
  });

  // Prevent opening the lightbox when the user drags instead of clicks.
  el.addEventListener('click', e => {
    if (!didDrag) return;
    e.preventDefault();
    e.stopPropagation();
  }, true);
})();

/* ── SIGNATURE CARDS DRAG SCROLL ────────────────────────── */
(function initSigsScroll() {
  const el = document.querySelector('.sigs-scroll');
  const prevBtn = document.getElementById('sigs-prev');
  const nextBtn = document.getElementById('sigs-next');
  if (!el) return;

  const smoothScrollBy = delta => {
    const target = Math.max(0, Math.min(el.scrollLeft + delta, el.scrollWidth - el.clientWidth));
    if (typeof el.scrollTo === 'function') {
      try {
        el.scrollTo({ left: target, behavior: 'smooth' });
        return;
      } catch (err) {
      }
    }
    el.scrollLeft = target;
  };

  const getCardStep = () => {
    const card = el.querySelector('.sig-card');
    if (!card) return Math.max(el.clientWidth * 0.8, 240);
    const track = el.querySelector('.sigs-track');
    const gap = track ? parseFloat(window.getComputedStyle(track).gap || '0') : 0;
    return card.getBoundingClientRect().width + gap;
  };

  const scrollOneCard = direction => {
    const step = getCardStep();
    const currentIndex = Math.round(el.scrollLeft / step);
    const target = (currentIndex + direction) * step;
    smoothScrollBy(target - el.scrollLeft);
  };

  // Buttons visibility & logic
  const updateBtns = () => {
    if (!prevBtn || !nextBtn) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const hasOverflow = maxScroll > 8;
    const atStart = el.scrollLeft <= 5;
    const atEnd = el.scrollLeft >= maxScroll - 5;
    prevBtn.classList.toggle('is-edge', !hasOverflow || atStart);
    nextBtn.classList.toggle('is-edge', !hasOverflow || atEnd);
  };

  if (prevBtn && nextBtn) {
    let lastPointerTs = 0;
    const bindScrollButton = (btn, direction) => {
      const run = () => scrollOneCard(direction);
      btn.addEventListener('pointerup', e => {
        lastPointerTs = Date.now();
        e.preventDefault();
        run();
      });
      btn.addEventListener('click', e => {
        if (Date.now() - lastPointerTs < 350) return;
        e.preventDefault();
        run();
      });
    };

    bindScrollButton(prevBtn, -1);
    bindScrollButton(nextBtn, 1);

    el.addEventListener('scroll', updateBtns, { passive: true });
    window.addEventListener('resize', updateBtns, { passive: true });
    window.addEventListener('orientationchange', updateBtns, { passive: true });
    window.addEventListener('load', updateBtns, { passive: true });
    requestAnimationFrame(updateBtns);
    setTimeout(updateBtns, 180);
  }

  let isDown = false, startX, scrollLeft;

  el.addEventListener('mousedown', e => {
    isDown    = true;
    el.classList.add('dragging');
    startX    = e.pageX - el.offsetLeft;
    scrollLeft= el.scrollLeft;
  });
  el.addEventListener('mouseleave', () => { isDown = false; el.classList.remove('dragging'); });
  el.addEventListener('mouseup',    () => { isDown = false; el.classList.remove('dragging'); });
  el.addEventListener('mousemove',  e => {
    if (!isDown) return;
    e.preventDefault();
    const x  = e.pageX - el.offsetLeft;
    const dx = (x - startX) * 1.4;
    el.scrollLeft = scrollLeft - dx;
  });
})();

/* ── BACK TO TOP ─────────────────────────────────────────── */
(function initBackTop() {
  const btn = document.getElementById('backTop');
  if (!btn) return;
  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 600);
  }, { passive:true });
  btn.addEventListener('click', () => window.scrollTo({ top:0, behavior:'smooth' }));
})();

/* ── NAV ACTIVE LINK ON SCROLL ───────────────────────────── */
(function initScrollSpy() {
  const sections  = document.querySelectorAll('section[id]');
  const navLinks  = document.querySelectorAll('.nav-link');

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      navLinks.forEach(link => {
        link.classList.toggle('active-link', link.getAttribute('href') === '#' + e.target.id);
      });
    });
  }, { threshold: 0.4 });

  sections.forEach(s => io.observe(s));
})();

/* ── HOURS: HIGHLIGHT TODAY ──────────────────────────────── */
(function highlightToday() {
  const days  = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const today = days[new Date().getDay()];
  document.querySelectorAll('.hours-row').forEach(row => {
    const dayEl = row.querySelector('span:first-child');
    if (dayEl && dayEl.textContent.trim() === today) {
      row.classList.add('is-today');
      const badge = document.createElement('span');
      badge.textContent = 'Today';
      badge.className = 'today-badge';
      dayEl.appendChild(badge);
    }
  });
})();