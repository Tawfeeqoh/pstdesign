// Extra motions approved 18 Dec 2026. Each block is independent and
// decorative: with JS off, or reduced motion on, the site reads as before.
(() => {
  // Homepage only for this pass; other pages await Tawfeeqoh's approval.
  const page = location.pathname.split('/').pop();
  if (page && page !== 'index.html') return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const asset = name => window.ASSETS?.[name + '.webp'] || `assets/${name}.webp`;
  const posters = window.POSTERS || [];

  /* 1. Pixel Grid Hover. A canvas over each project panel draws the panel
     image blown up from a tiny grid inside a disc at the cursor, so the
     artwork dissolves into blocks and resolves as the disc moves on.
     Touch devices get one auto-sweep when the panel reaches centre view. */
  if (!reduced.matches) {
    document.querySelectorAll('.spread-main, .spread-detail').forEach(panel => {
      const img = panel.querySelector('img');
      if (!img) return;
      const canvas = document.createElement('canvas');
      canvas.className = 'pixel-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      panel.append(canvas);
      const ctx = canvas.getContext('2d');
      const tiny = document.createElement('canvas');
      let raf = null, disc = null, fade = 0;

      const draw = () => {
        raf = null;
        const rect = panel.getBoundingClientRect();
        if (!rect.width || !img.complete || !img.naturalWidth) return;
        if (canvas.width !== Math.round(rect.width)) {
          canvas.width = Math.round(rect.width);
          canvas.height = Math.round(rect.height);
        }
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (!disc || fade <= 0) return;
        const blocks = 26;
        tiny.width = blocks;
        tiny.height = Math.max(2, Math.round(blocks * canvas.height / canvas.width));
        tiny.getContext('2d').drawImage(img, 0, 0, tiny.width, tiny.height);
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.beginPath();
        ctx.arc(disc.x, disc.y, disc.r, 0, Math.PI * 2);
        ctx.clip();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(tiny, 0, 0, canvas.width, canvas.height);
        ctx.restore();
        if (disc.sweeping) {
          disc.x += canvas.width / 46;
          fade = Math.min(1, fade + 0.08);
          if (disc.x - disc.r > canvas.width) { disc = null; fade = 0; ctx.clearRect(0, 0, canvas.width, canvas.height); return; }
          raf = requestAnimationFrame(draw);
        } else if (fade < 1) {
          fade = Math.min(1, fade + 0.14);
          raf = requestAnimationFrame(draw);
        }
      };
      const kick = () => { if (!raf) raf = requestAnimationFrame(draw); };

      if (finePointer.matches) {
        panel.addEventListener('pointermove', event => {
          const rect = panel.getBoundingClientRect();
          disc = { x: event.clientX - rect.left, y: event.clientY - rect.top, r: Math.max(70, rect.width * 0.24) };
          kick();
        });
        panel.addEventListener('pointerleave', () => {
          const fadeOut = () => {
            fade -= 0.12;
            if (fade <= 0) { disc = null; fade = 0; ctx.clearRect(0, 0, canvas.width, canvas.height); return; }
            draw();
            requestAnimationFrame(fadeOut);
          };
          fadeOut();
        });
      } else if ('IntersectionObserver' in window) {
        const sweep = new IntersectionObserver(entries => {
          entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            sweep.unobserve(panel);
            const rect = panel.getBoundingClientRect();
            disc = { x: -40, y: rect.height / 2, r: Math.max(70, rect.width * 0.3), sweeping: true };
            kick();
          });
        }, { threshold: 0.55 });
        sweep.observe(panel);
      }
    });
  }

  /* 2. Two-row opposite marquee: clone the services lane, run it backwards.
     Pages without one (about, contact, project) get the same marquee built
     here and placed after their main section, clear of any form. */
  let marquee = document.querySelector('.services-marquee');
  if (!marquee) {
    const anchor = document.querySelector('.next-project, .about-page, .contact-page');
    if (anchor) {
      const services = ['Brand identity', 'Visual design', 'Packaging', 'Campaign graphics', 'Social & campaign design', 'Presentations', 'Posters'];
      const group = copy => `<div class="services-marquee-group" ${copy ? 'aria-hidden="true"' : ''}>${services.map(s => `<span>${s}</span><i aria-hidden="true">✦</i>`).join('')}</div>`;
      marquee = document.createElement('section');
      marquee.className = 'services-marquee';
      marquee.setAttribute('aria-label', `Services: ${services.join(', ')}`);
      marquee.innerHTML = `<div class="services-marquee-lane" aria-hidden="true">${group(false)}${group(true)}</div>`;
      anchor.before(marquee);
      if (anchor.classList.contains('about-page') || anchor.classList.contains('contact-page')) anchor.after(marquee);
    }
  }
  if (marquee && !marquee.querySelector('.services-marquee-lane--reverse')) {
    const lane = marquee.querySelector('.services-marquee-lane');
    if (lane) {
      const reverse = lane.cloneNode(true);
      reverse.classList.add('services-marquee-lane--reverse');
      reverse.setAttribute('aria-hidden', 'true');
      marquee.append(reverse);
    }
  }

  /* 3. Container drops: each spread's artboard drops in from alternating
     sides with a slight overshoot, like a print being placed on the wall. */
  if (!reduced.matches && 'IntersectionObserver' in window) {
    const drops = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        drops.unobserve(entry.target);
        const spread = entry.target.closest('.project-spread');
        const index = spread
          ? [...document.querySelectorAll('.project-spread')].indexOf(spread)
          : [...document.querySelectorAll('.project-body button')].indexOf(entry.target);
        const dir = index % 2 ? 1 : -1;
        const travel = Math.min(150, innerWidth * 0.22);
        entry.target.animate([
          { translate: `${dir * travel}px -80px`, rotate: `${dir * 3}deg`, opacity: 0 },
          { translate: `${dir * -14}px 12px`, rotate: `${dir * -0.6}deg`, opacity: 1, offset: 0.72 },
          { translate: '0 0', rotate: '0deg', opacity: 1 }
        ], { duration: 900, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'backwards' });
      });
    }, { threshold: 0.18 });
    document.querySelectorAll('.spread-artboard').forEach(board => drops.observe(board));
  }

  /* 4. Sticky stacking: spreads stick (CSS) and the covered one scales
     down and dims as the next spread slides over it. */
  const spreads = [...document.querySelectorAll('.project-spread')];
  if (!reduced.matches && spreads.length > 1) {
    let ticking = false;
    const stack = () => {
      ticking = false;
      spreads.forEach((spread, index) => {
        const next = spreads[index + 1];
        if (!next) { spread.style.scale = ''; spread.style.filter = ''; return; }
        const progress = Math.min(1, Math.max(0, 1 - next.getBoundingClientRect().top / innerHeight));
        spread.style.scale = String(1 - progress * 0.06);
        spread.style.filter = progress ? `brightness(${1 - progress * 0.22})` : '';
      });
    };
    addEventListener('scroll', () => {
      if (!ticking) { ticking = true; requestAnimationFrame(stack); }
    }, { passive: true });
    stack();
  }

  /* 5. Sticker type: real poster stickers grow through the footer PST on
     every page, and through the designer name on the about page. */
  const addStickers = host => {
    if (!host || !posters.length || host.querySelector('.footer-sticker')) return;
    [3, 21, 47, 78].forEach(step => {
      const poster = posters[step % posters.length];
      const sticker = document.createElement('img');
      sticker.className = 'footer-sticker';
      sticker.src = asset(poster.asset);
      sticker.alt = '';
      sticker.loading = 'lazy';
      sticker.setAttribute('aria-hidden', 'true');
      host.append(sticker);
    });
    if (reduced.matches || !('IntersectionObserver' in window)) {
      host.classList.add('stickers-in');
    } else {
      const grow = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          grow.unobserve(host);
          host.classList.add('stickers-in');
        });
      }, { threshold: 0.3 });
      grow.observe(host);
    }
  };
  addStickers(document.querySelector('.footer-wordmark'));

  /* 6. Two opposing poster lanes above the Print Gallery wall on the
     homepage. Decorative: the wall and gallery keep every poster. */
  const preview = document.querySelector('.poster-preview') || document.querySelector('main');
  const wall = document.querySelector('.print-gallery--home') || document.querySelector('.print-gallery');
  if (preview && wall && posters.length && !document.querySelector('.poster-lanes')) {
    const lane = (slice, reverse) => {
      const group = copy => `<div class="poster-lane-group" ${copy ? 'aria-hidden="true"' : ''}>${slice.map(poster =>
        `<img src="${asset(poster.asset)}" alt="" loading="lazy">`).join('')}</div>`;
      return `<div class="poster-lane${reverse ? ' poster-lane--reverse' : ''}">${group(false)}${group(true)}</div>`;
    };
    const lanes = document.createElement('div');
    lanes.className = 'poster-lanes';
    lanes.setAttribute('aria-hidden', 'true');
    lanes.innerHTML = lane(posters.slice(0, 12), false) + lane(posters.slice(36, 48), true);
    wall.before(lanes);
  }
})();
