// Page motions approved 18 Dec 2026 for Work, Posters and Project pages.
// About and Contact are deliberately untouched here (redesign in preview
// first; no Poppy Type, no marquees off the homepage).
(() => {
  const page = location.pathname.split('/').pop();
  if (!['work.html', 'gallery.html', 'project.html'].includes(page)) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const asset = name => window.ASSETS?.[name + '.webp'] || `assets/${name}.webp`;
  const posters = window.POSTERS || [];

  /* Pixel Grid Hover: blocky disc follows the cursor over panel images;
     touch devices get one auto-sweep at centre view. */
  const pixelHover = panels => {
    if (reduced.matches) return;
    panels.forEach(panel => {
      const img = panel.querySelector('img');
      if (!img || panel.querySelector('.pixel-canvas')) return;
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
  };

  /* Container drops: alternating-side drop with overshoot on scroll in. */
  const containerDrops = targets => {
    if (reduced.matches || !('IntersectionObserver' in window)) return;
    const list = [...targets];
    const drops = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        drops.unobserve(entry.target);
        const dir = list.indexOf(entry.target) % 2 ? 1 : -1;
        const travel = Math.min(150, innerWidth * 0.22);
        entry.target.animate([
          { translate: `${dir * travel}px -80px`, rotate: `${dir * 3}deg`, opacity: 0 },
          { translate: `${dir * -14}px 12px`, rotate: `${dir * -0.6}deg`, opacity: 1, offset: 0.72 },
          { translate: '0 0', rotate: '0deg', opacity: 1 }
        ], { duration: 900, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'backwards' });
      });
    }, { threshold: 0.15 });
    list.forEach(target => drops.observe(target));
  };

  /* Ink Reveal: wrap an image so it spreads in through an ink mask. */
  const inkReveal = img => {
    if (!img || img.closest('.ink-reveal')) return;
    const wrap = document.createElement('span');
    wrap.className = 'ink-reveal' + (reduced.matches ? '' : ' ink-armed');
    img.before(wrap);
    wrap.append(img);
    if (reduced.matches || !('IntersectionObserver' in window)) { wrap.classList.add('ink-in'); return; }
    const reveal = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        reveal.unobserve(wrap);
        wrap.classList.add('ink-in');
      });
    }, { threshold: 0.25 });
    reveal.observe(wrap);
  };

  if (page === 'work.html') {
    /* Draggable print stack built from the five real spreads below. */
    const spreads = [...document.querySelectorAll('.project-spread')];
    const anchor = document.querySelector('.selected-spreads');
    if (spreads.length && anchor && !document.querySelector('.print-stack')) {
      const section = document.createElement('section');
      section.className = 'print-stack';
      section.setAttribute('aria-label', 'Draggable stack of project prints');
      section.innerHTML = `<div class="print-stack-head"><h2>The pile. <i>Drag a print off.</i></h2><button type="button" class="print-stack-reset">Reset the pile</button></div><div class="print-stack-stage"></div><p class="print-stack-status" aria-live="polite"></p>`;
      anchor.before(section);
      const stage = section.querySelector('.print-stack-stage');
      const status = section.querySelector('.print-stack-status');
      const cards = spreads.map((spread, index) => {
        const title = spread.querySelector('.spread-title a');
        const img = spread.querySelector('.spread-main img');
        const card = document.createElement('article');
        card.className = 'stack-card';
        card.dataset.name = title.textContent.trim();
        card.style.zIndex = String(spreads.length - index);
        card.style.transform = `rotate(${[-4, 3, -2, 5, -3][index % 5]}deg) translateY(${index * 7}px)`;
        card.innerHTML = `<img src="${img.src}" alt="${img.alt}" draggable="false"><div class="stack-card-meta"><strong>${title.textContent.trim()}</strong><a href="${title.getAttribute('href')}">View project</a><button type="button" class="stack-toss">Toss</button></div>`;
        stage.append(card);
        return card;
      });
      let top = 0;
      const announce = () => {
        status.textContent = top < cards.length
          ? `${cards[top].dataset.name} on top · ${top + 1} of ${cards.length} · drag it off or toss it`
          : 'Pile cleared. Reset to stack them again.';
      };
      const toss = (card, dir = 1) => {
        if (cards.indexOf(card) !== top) return;
        top += 1;
        card.style.pointerEvents = 'none';
        const done = () => { card.hidden = true; };
        if (reduced.matches || !card.animate) done();
        else card.animate([
          { transform: card.style.transform },
          { transform: `translate(${dir * (innerWidth * 0.7)}px, -90px) rotate(${dir * 24}deg)`, opacity: 0 }
        ], { duration: 520, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'forwards' }).finished.then(done, done);
        announce();
      };
      cards.forEach(card => {
        card.querySelector('.stack-toss').addEventListener('click', () => toss(card));
        let drag = null;
        card.addEventListener('pointerdown', event => {
          if (cards.indexOf(card) !== top || event.target.closest('a,button')) return;
          drag = { x: event.clientX, y: event.clientY, base: card.style.transform };
          card.setPointerCapture(event.pointerId);
        });
        card.addEventListener('pointermove', event => {
          if (!drag) return;
          const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
          card.style.transform = `translate(${dx}px, ${dy}px) rotate(${dx / 18}deg)`;
        });
        const release = event => {
          if (!drag) return;
          const dx = event.clientX - drag.x;
          const base = drag.base;
          drag = null;
          if (Math.abs(dx) > 90) toss(card, Math.sign(dx));
          else card.style.transform = base;
        };
        card.addEventListener('pointerup', release);
        card.addEventListener('pointercancel', release);
      });
      section.querySelector('.print-stack-reset').addEventListener('click', () => {
        top = 0;
        cards.forEach((card, index) => {
          card.hidden = false;
          card.style.pointerEvents = '';
          card.getAnimations?.().forEach(animation => animation.cancel());
          card.style.transform = `rotate(${[-4, 3, -2, 5, -3][index % 5]}deg) translateY(${index * 7}px)`;
        });
        announce();
      });
      announce();
    }

    pixelHover(document.querySelectorAll('.spread-main, .spread-detail'));
    containerDrops(document.querySelectorAll('.spread-artboard'));

    /* Sticky stacking: covered spread scales down and dims. */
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
  }

  if (page === 'gallery.html') {
    /* Ink Reveal on the opening fan posters. */
    document.querySelectorAll('.fan-poster img').forEach(inkReveal);

    /* Experiments Gallery: scattered prints, tap/hover to straighten,
       second tap opens the existing lightbox via a matching grid tile. */
    const opening = document.querySelector('.poster-gallery-opening');
    if (opening && posters.length && !document.querySelector('.experiments')) {
      const picks = [5, 17, 29, 41, 53, 65, 77, 89].map(step => posters[step % posters.length]);
      const section = document.createElement('section');
      section.className = 'experiments';
      section.setAttribute('aria-label', 'Experiments gallery');
      section.innerHTML = `<h2>Experiments. <i>Tap one straight.</i></h2><p>Scattered prints from the wall. Tap to straighten, tap again to open.</p><div class="experiments-scatter">${picks.map(poster =>
        `<button type="button" class="experiment" data-asset="${poster.asset}" aria-label="${poster.brand} campaign design experiment"><img src="${asset(poster.asset)}" alt="${poster.brand} campaign design" loading="lazy"><span>${poster.brand}</span></button>`).join('')}</div>`;
      opening.after(section);
      section.querySelectorAll('.experiment').forEach(tile => {
        inkReveal(tile.querySelector('img'));
        tile.addEventListener('click', () => {
          if (!tile.classList.contains('is-open')) {
            section.querySelectorAll('.experiment.is-open').forEach(other => other.classList.remove('is-open'));
            tile.classList.add('is-open');
            return;
          }
          const match = document.querySelector(`.gallery-tile[data-lightbox="${tile.dataset.asset}"]`);
          if (match) { match.hidden = false; match.click(); }
        });
      });
    }

    /* Opposing poster lanes under the Print Gallery wall. */
    const wall = document.querySelector('.print-gallery');
    if (wall && posters.length && !document.querySelector('.pm-lanes')) {
      const lane = (slice, reverse) => {
        const group = copy => `<div class="pm-lane-group" ${copy ? 'aria-hidden="true"' : ''}>${slice.map(poster =>
          `<img src="${asset(poster.asset)}" alt="" loading="lazy">`).join('')}</div>`;
        return `<div class="pm-lane${reverse ? ' pm-lane--reverse' : ''}">${group(false)}${group(true)}</div>`;
      };
      const lanes = document.createElement('div');
      lanes.className = 'pm-lanes';
      lanes.setAttribute('aria-hidden', 'true');
      lanes.innerHTML = lane(posters.slice(12, 24), false) + lane(posters.slice(48, 60), true);
      wall.after(lanes);
    }

    /* Animated filter reflow: FLIP the visible tiles when the grid
       refilters, loads more, or switches layout. */
    if (!reduced.matches) {
      let before = null;
      document.addEventListener('click', event => {
        if (!event.target.closest('[data-filter], .more-posters, [data-layout]')) return;
        before = new Map([...document.querySelectorAll('.gallery-tile:not([hidden])')]
          .map(tile => [tile, tile.getBoundingClientRect()]));
      }, true);
      document.addEventListener('posters-filtered', () => {
        const tiles = [...document.querySelectorAll('.gallery-tile:not([hidden])')];
        tiles.forEach((tile, index) => {
          const old = before?.get(tile);
          const now = tile.getBoundingClientRect();
          const dx = old ? old.left - now.left : 0;
          const dy = old ? old.top - now.top : 26;
          if (!dx && !dy && old) return;
          tile.animate([
            { translate: `${dx}px ${dy}px`, opacity: old ? 1 : 0, scale: old ? 1 : 0.94 },
            { translate: '0 0', opacity: 1, scale: 1 }
          ], { duration: 560, delay: Math.min(index, 18) * 22, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'backwards' });
        });
        before = null;
      });
    }
  }

  if (page === 'project.html') {
    inkReveal(document.querySelector('.project-cover'));
    pixelHover(document.querySelectorAll('.project-body button'));
    containerDrops(document.querySelectorAll('.project-body button'));

    /* Sticker type through the next-project name. */
    const next = document.querySelector('.next-project');
    if (next && posters.length && !next.querySelector('.pm-sticker')) {
      [9, 33, 57, 81].forEach(step => {
        const sticker = document.createElement('img');
        sticker.className = 'pm-sticker';
        sticker.src = asset(posters[step % posters.length].asset);
        sticker.alt = '';
        sticker.loading = 'lazy';
        sticker.setAttribute('aria-hidden', 'true');
        next.append(sticker);
      });
      if (reduced.matches || !('IntersectionObserver' in window)) next.classList.add('stickers-in');
      else {
        const grow = new IntersectionObserver(entries => {
          entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            grow.unobserve(next);
            next.classList.add('stickers-in');
          });
        }, { threshold: 0.3 });
        grow.observe(next);
      }
    }
  }
})();
