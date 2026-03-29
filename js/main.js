/* ============================================================
   CAFÉ DEL MONDO v2 — MAIN SCRIPT
   Advanced interactions, animations, UX
   ============================================================ */

'use strict';

/* ── LOADER ──────────────────────────────────────────────── */
(function initLoader() {
  const loader   = document.getElementById('loader');
  const fill     = document.getElementById('loaderFill');
  const texts    = ['Brewing something beautiful…', 'Warming up the espresso…', 'Crafting your experience…'];
  const loaderTxt = document.getElementById('loaderText');
  let progress = 0;
  let textIdx  = 0;

  const interval = setInterval(() => {
    progress += Math.random() * 18 + 8;
    if (progress > 100) progress = 100;
    fill.style.width = progress + '%';

    if (progress > 40 && textIdx === 0) { loaderTxt.textContent = texts[1]; textIdx++; }
    if (progress > 75 && textIdx === 1) { loaderTxt.textContent = texts[2]; textIdx++; }

    if (progress >= 100) {
      clearInterval(interval);
      setTimeout(() => {
        loader.classList.add('hidden');
        document.body.style.overflow = '';
        startHeroReveal();
      }, 400);
    }
  }, 120);

  document.body.style.overflow = 'hidden';
})();

function startHeroReveal() {
  document.querySelectorAll('.reveal-clip').forEach(el => {
    const delay = parseInt(el.dataset.delay || 0);
    setTimeout(() => el.classList.add('vis'), delay);
  });
  document.querySelectorAll('.hero-content .reveal-fade').forEach(el => {
    const delay = parseInt(el.dataset.delay || 0);
    setTimeout(() => el.classList.add('vis'), delay);
  });
  // Pills
  const pills = document.querySelector('.hero-pills');
  if (pills) {
    setTimeout(() => {
      pills.style.display = 'flex';
      requestAnimationFrame(() => {
        pills.querySelectorAll('.hero-pill').forEach((p, i) => {
          setTimeout(() => p.classList.add('vis'), i * 150);
        });
      });
    }, 900);
  }
}

/* ── CUSTOM CURSOR ───────────────────────────────────────── */
(function initCursor() {
  const cursor   = document.getElementById('cursor');
  const follower = document.getElementById('cursorFollower');
  if (!cursor || !follower) return;
  if (!window.matchMedia('(hover:hover) and (pointer:fine)').matches) return;

  let mx = 0, my = 0, fx = 0, fy = 0;
  let raf;

  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; }, { passive:true });

  function tick() {
    cursor.style.left   = mx + 'px';
    cursor.style.top    = my + 'px';
    fx += (mx - fx) * 0.1;
    fy += (my - fy) * 0.1;
    follower.style.left = fx + 'px';
    follower.style.top  = fy + 'px';
    raf = requestAnimationFrame(tick);
  }
  tick();

  document.querySelectorAll('a, button, .sig-card, .gal-item, .menu-item').forEach(el => {
    el.addEventListener('mouseenter', () => { cursor.classList.add('hovering'); follower.classList.add('hovering'); });
    el.addEventListener('mouseleave', () => { cursor.classList.remove('hovering'); follower.classList.remove('hovering'); });
  });
})();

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
      const delay = parseInt(el.dataset.delay || 0);
      setTimeout(() => el.classList.add('vis'), delay);
      io.unobserve(el);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -48px 0px' });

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

/* ── MENU TABS ───────────────────────────────────────────── */
(function initTabs() {
  const tabs   = document.querySelectorAll('.tab');
  const panels = document.querySelectorAll('.menu-panel');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected','false'); });
      panels.forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      tab.setAttribute('aria-selected','true');
      const panel = document.getElementById('tab-' + tab.dataset.tab);
      if (panel) {
        panel.classList.add('active');
        // Staggered item animation
        panel.querySelectorAll('.menu-item').forEach((item, i) => {
          item.style.opacity = '0';
          item.style.transform = 'translateY(10px)';
          setTimeout(() => {
            item.style.transition = 'opacity .3s ease, transform .3s ease';
            item.style.opacity    = '1';
            item.style.transform  = 'translateY(0)';
          }, i * 35);
        });
      }
    });
  });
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
    setTimeout(() => { backdrop.classList.remove('open'); }, 350);
    document.body.style.overflow = '';
  }
  function prev() {
    current = (current - 1 + galleryItems.length) % galleryItems.length;
    const img = galleryItems[current].querySelector('img');
    const cap = galleryItems[current].querySelector('.gal-overlay span');
    lbImg.style.opacity = '0';
    setTimeout(() => {
      lbImg.src = img.src;
      lbCaption.textContent = cap ? cap.textContent : '';
      lbImg.style.opacity = '1';
    }, 180);
  }
  function next() {
    current = (current + 1) % galleryItems.length;
    const img = galleryItems[current].querySelector('img');
    const cap = galleryItems[current].querySelector('.gal-overlay span');
    lbImg.style.opacity = '0';
    setTimeout(() => {
      lbImg.src = img.src;
      lbCaption.textContent = cap ? cap.textContent : '';
      lbImg.style.opacity = '1';
    }, 180);
  }

  lbImg.style.transition = 'opacity .18s ease';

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

/* ── SIGNATURE CARDS DRAG SCROLL ────────────────────────── */
(function initDragScroll() {
  const el = document.querySelector('.sigs-scroll');
  if (!el) return;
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

/* ── PARALLAX (desktop only) ─────────────────────────────── */
(function initParallax() {
  if (window.matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  if (!window.matchMedia('(min-width:769px)').matches) return;

  const heroImg = document.getElementById('heroImg');
  let ticking   = false;

  window.addEventListener('scroll', () => {
    if (ticking) return;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      if (heroImg) heroImg.style.transform = `scale(1.01) translateY(${y * 0.25}px)`;
      ticking = false;
    });
    ticking = true;
  }, { passive:true });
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

/* ── MENU ITEM HOVER SOUND FEEDBACK (visual pulse) ────────── */
(function initMenuHover() {
  document.querySelectorAll('.menu-item').forEach(item => {
    item.addEventListener('mouseenter', function() {
      this.style.transition = 'all .2s cubic-bezier(.22,1,.36,1)';
    });
  });
})();

/* ── HOURS: HIGHLIGHT TODAY ──────────────────────────────── */
(function highlightToday() {
  const days  = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const today = days[new Date().getDay()];
  document.querySelectorAll('.hours-row').forEach(row => {
    const dayEl = row.querySelector('span:first-child');
    if (dayEl && dayEl.textContent.trim() === today) {
      row.style.background   = 'rgba(154,112,24,.06)';
      row.style.borderRadius = '8px';
      row.style.padding      = '10px 10px';
      dayEl.style.fontWeight = '700';
      const badge = document.createElement('span');
      badge.textContent = 'Today';
      badge.style.cssText = 'font-size:.6rem;font-weight:700;letter-spacing:.12em;text-transform:uppercase;background:var(--gold);color:#fff;padding:2px 8px;border-radius:999px;margin-left:8px;';
      dayEl.appendChild(badge);
    }
  });
})();