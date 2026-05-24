/* Лидская епархия — interactions & animations */

(function () {
  'use strict';

  // ---------- Preloader ----------
  window.addEventListener('load', () => {
    const p = document.querySelector('.preloader');
    if (p) setTimeout(() => p.classList.add('hidden'), 350);
  });

  // ---------- Burger / mobile nav ----------
  const burger = document.querySelector('.burger');
  const nav = document.querySelector('.nav');
  if (burger && nav) {
    burger.addEventListener('click', () => {
      burger.classList.toggle('open');
      nav.classList.toggle('open');
      document.body.style.overflow = nav.classList.contains('open') ? 'hidden' : '';
    });
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      burger.classList.remove('open');
      nav.classList.remove('open');
      document.body.style.overflow = '';
    }));
  }

  // ---------- IntersectionObserver reveal ----------
  const revealEls = document.querySelectorAll('[data-reveal], [data-stagger]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -10% 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-in'));
  }

  // ---------- Hero parallax ----------
  const heroBg = document.querySelector('.hero__bg');
  if (heroBg) {
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const y = window.scrollY;
          heroBg.style.transform = `scale(1.08) translateY(${y * 0.25}px)`;
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  // ---------- Stat counters ----------
  const counters = document.querySelectorAll('[data-counter]');
  if (counters.length) {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el = e.target;
        const target = parseFloat(el.getAttribute('data-counter')) || 0;
        const dur = 1600;
        const start = performance.now();
        const tick = (now) => {
          const t = Math.min(1, (now - start) / dur);
          const v = Math.round(target * (1 - Math.pow(1 - t, 3)));
          el.textContent = v.toLocaleString('ru-RU');
          if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        obs.unobserve(el);
      });
    }, { threshold: 0.4 });
    counters.forEach(c => obs.observe(c));
  }

  // ---------- Particles ----------
  const particleHost = document.querySelector('.particles');
  if (particleHost) {
    const count = window.innerWidth < 768 ? 14 : 28;
    for (let i = 0; i < count; i++) {
      const s = document.createElement('span');
      s.className = 'particle';
      const size = 1 + Math.random() * 3.5;
      s.style.width  = `${size}px`;
      s.style.height = `${size}px`;
      s.style.left = `${Math.random() * 100}vw`;
      s.style.animationDuration = `${10 + Math.random() * 18}s`;
      s.style.animationDelay = `${-Math.random() * 14}s`;
      s.style.opacity = (0.2 + Math.random() * 0.6).toFixed(2);
      particleHost.appendChild(s);
    }
  }

  // ---------- Smooth anchor scroll with offset ----------
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (ev) => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const tgt = document.querySelector(id);
      if (!tgt) return;
      ev.preventDefault();
      const headerH = document.querySelector('.site-header')?.offsetHeight || 0;
      const y = tgt.getBoundingClientRect().top + window.scrollY - headerH + 1;
      window.scrollTo({ top: y, behavior: 'smooth' });
    });
  });

  // ---------- Parish tabs ----------
  const tabs = document.querySelectorAll('.parish-tab');
  const groups = document.querySelectorAll('.parish-list[data-group]');
  if (tabs.length && groups.length) {
    tabs.forEach(tab => tab.addEventListener('click', () => {
      const g = tab.getAttribute('data-target');
      tabs.forEach(t => t.classList.toggle('active', t === tab));
      groups.forEach(gp => {
        gp.style.display = gp.getAttribute('data-group') === g ? '' : 'none';
      });
    }));
  }

  // ---------- Year in footer ----------
  const yearEl = document.querySelector('[data-year]');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ---------- Tilt for cards (mouse follow) ----------
  document.querySelectorAll('[data-tilt]').forEach(el => {
    let bound = el.getBoundingClientRect();
    const update = () => { bound = el.getBoundingClientRect(); };
    window.addEventListener('resize', update);
    el.addEventListener('mouseenter', update);
    el.addEventListener('mousemove', e => {
      const x = (e.clientX - bound.left) / bound.width  - 0.5;
      const y = (e.clientY - bound.top)  / bound.height - 0.5;
      el.style.transform = `perspective(900px) rotateX(${-y*6}deg) rotateY(${x*6}deg) translateY(-6px)`;
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = '';
    });
  });

  // ---------- Gallery simple lightbox ----------
  const gallery = document.querySelectorAll('.gallery-strip img, [data-lightbox]');
  if (gallery.length) {
    const lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.innerHTML = '<button class="lightbox__close" aria-label="Закрыть">×</button><img alt="">';
    Object.assign(lb.style, {
      position: 'fixed', inset: '0', background: 'rgba(8,16,30,0.95)',
      display: 'none', alignItems: 'center', justifyContent: 'center',
      zIndex: '999', padding: '40px', backdropFilter: 'blur(8px)'
    });
    const lbImg = lb.querySelector('img');
    Object.assign(lbImg.style, { maxWidth: '92vw', maxHeight: '88vh', borderRadius: '12px', boxShadow: '0 30px 80px rgba(0,0,0,0.7)' });
    const closeBtn = lb.querySelector('.lightbox__close');
    Object.assign(closeBtn.style, {
      position: 'absolute', top: '24px', right: '24px',
      width: '48px', height: '48px', borderRadius: '50%',
      border: '1px solid var(--c-gold)', background: 'transparent',
      color: 'var(--c-gold)', fontSize: '28px', cursor: 'pointer'
    });
    document.body.appendChild(lb);
    const open = (src) => { lbImg.src = src; lb.style.display = 'flex'; document.body.style.overflow = 'hidden'; };
    const close = () => { lb.style.display = 'none'; document.body.style.overflow = ''; };
    gallery.forEach(img => img.addEventListener('click', () => open(img.dataset.full || img.src)));
    closeBtn.addEventListener('click', close);
    lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  }
})();
