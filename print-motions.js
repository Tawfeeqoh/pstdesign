// Print Ring cleanup and the Print Gallery poster wall.
// The ring itself is CSS; this file only takes it out of the page once it
// has played, and walks the poster wall along its curved track.
(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  const ring = document.querySelector('.print-ring');
  if (ring) {
    if (reduced.matches) ring.remove();
    else setTimeout(() => ring.remove(), 2300);
  }

  const stage = document.querySelector('.print-gallery-stage');
  if (!stage) return;
  const posters = [...stage.querySelectorAll('.print-gallery-poster')];
  const caption = document.querySelector('.print-gallery-caption');
  const count = posters.length;
  if (!count) return;

  // Position is measured in posters and wraps, so the wall never ends.
  let position = 0;
  let velocity = 0;            // posters per second, from a drag
  let dragging = null;
  let centring = null;         // { from, to, started } tap-to-centre tween
  let lastTouch = 0;           // drift waits a moment after any interaction
  let hovering = false;
  let onScreen = true;
  let lastFrame = performance.now();
  let captionIndex = -1;

  const wrap = value => ((value % count) + count) % count;
  // Shortest signed distance from the centre, so neighbours peek both sides.
  const offsetOf = index => {
    let offset = wrap(index - position);
    if (offset > count / 2) offset -= count;
    return offset;
  };
  const spacing = () => Math.min(300, innerWidth * 0.58) * 0.78;

  function render() {
    const gap = spacing();
    posters.forEach((poster, index) => {
      const offset = offsetOf(index);
      const distance = Math.abs(offset);
      const x = offset * gap;
      const turn = Math.max(-58, Math.min(58, -offset * 17));
      const depth = -distance * 115;
      const scale = Math.max(0.72, 1 - distance * 0.07);
      poster.style.transform =
        `translateX(${x}px) translateZ(${depth}px) rotateY(${turn}deg) scale(${scale})`;
      poster.style.opacity = distance > 3.6 ? '0' : String(Math.max(0.25, 1 - distance * 0.22));
      poster.style.zIndex = String(100 - Math.round(distance * 10));
      poster.style.pointerEvents = distance > 3.6 ? 'none' : '';
      poster.setAttribute('aria-hidden', distance > 3.6 ? 'true' : 'false');
      poster.tabIndex = distance > 3.6 ? -1 : 0;
    });
    const nearest = Math.round(wrap(position)) % count;
    if (nearest !== captionIndex) {
      captionIndex = nearest;
      if (caption) {
        caption.textContent =
          `Pick ${nearest + 1} of ${count} · ${posters[nearest].dataset.brand}`;
      }
    }
  }

  function centreOn(index) {
    const target = position + offsetOf(index);
    if (reduced.matches) {
      position = wrap(target);
      render();
      return;
    }
    centring = { from: position, to: target, started: performance.now() };
    velocity = 0;
  }

  function frame(now) {
    const seconds = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;
    if (centring) {
      const progress = Math.min(1, (now - centring.started) / 520);
      const eased = 1 - Math.pow(1 - progress, 3);
      position = centring.from + (centring.to - centring.from) * eased;
      if (progress >= 1) {
        position = wrap(centring.to);
        centring = null;
        lastTouch = now;
      }
      render();
    } else if (!dragging && onScreen && !document.hidden) {
      if (Math.abs(velocity) > 0.02) {
        // Inertia from the drag, easing out like a hand leaving the wall.
        position = wrap(position + velocity * seconds);
        velocity *= Math.pow(0.12, seconds);
        render();
      } else if (!reduced.matches && !hovering && now - lastTouch > 2600) {
        // The slow walk: one poster roughly every six seconds.
        position = wrap(position + seconds / 6);
        render();
      }
    }
    requestAnimationFrame(frame);
  }

  // Drag or swipe to walk the wall. Vertical touch still scrolls the page.
  stage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    centring = null;
    velocity = 0;
    dragging = {
      id: event.pointerId,
      touch: event.pointerType === 'touch',
      startX: event.clientX,
      startY: event.clientY,
      startPosition: position,
      lastX: event.clientX,
      lastTime: performance.now(),
      moved: false
    };
  });
  stage.addEventListener('pointermove', event => {
    if (!dragging || dragging.id !== event.pointerId) return;
    const deltaX = event.clientX - dragging.startX;
    const deltaY = event.clientY - dragging.startY;
    if (!dragging.moved) {
      if (dragging.touch && Math.abs(deltaY) > Math.abs(deltaX) && Math.abs(deltaY) > 8) {
        dragging = null;
        return;
      }
      if (Math.hypot(deltaX, deltaY) < 7) return;
      dragging.moved = true;
      stage.setPointerCapture(event.pointerId);
      stage.classList.add('is-dragging');
    }
    position = wrap(dragging.startPosition - deltaX / spacing());
    const now = performance.now();
    const elapsed = Math.max(1, now - dragging.lastTime) / 1000;
    velocity = Math.max(-4, Math.min(4,
      -(event.clientX - dragging.lastX) / spacing() / elapsed));
    dragging.lastX = event.clientX;
    dragging.lastTime = now;
    render();
  });
  function endDrag(event) {
    if (!dragging || dragging.id !== event.pointerId) return;
    const wasDrag = dragging.moved;
    dragging = null;
    stage.classList.remove('is-dragging');
    lastTouch = performance.now();
    if (wasDrag) {
      // Swallow the click the drag would otherwise fire on a poster.
      stage.addEventListener('click', swallow, { capture: true, once: true });
      setTimeout(() => stage.removeEventListener('click', swallow, { capture: true }), 350);
    } else {
      velocity = 0;
    }
  }
  function swallow(event) {
    event.preventDefault();
    event.stopPropagation();
  }
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);
  stage.addEventListener('lostpointercapture', endDrag);

  // First tap centres a poster; tapping the centred one opens it full
  // through the existing viewer, whose handler sits on the button itself.
  stage.addEventListener('click', event => {
    const poster = event.target.closest('.print-gallery-poster');
    if (!poster) return;
    const index = posters.indexOf(poster);
    if (Math.abs(offsetOf(index)) > 0.35) {
      event.preventDefault();
      event.stopPropagation();
      centreOn(index);
    }
  }, true);

  // Keyboard walkers get the poster they tabbed to, centred.
  stage.addEventListener('focusin', event => {
    const poster = event.target.closest('.print-gallery-poster');
    if (poster) centreOn(posters.indexOf(poster));
  });

  stage.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') hovering = true;
  });
  stage.addEventListener('pointerleave', () => {
    hovering = false;
    lastTouch = performance.now();
  });

  const step = direction => {
    centring = null;
    centreOn(Math.round(wrap(position)) + direction);
  };
  document.querySelector('.print-gallery-prev')
    ?.addEventListener('click', () => step(-1));
  document.querySelector('.print-gallery-next')
    ?.addEventListener('click', () => step(1));

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      onScreen = entries[0].isIntersecting;
    }, { threshold: 0.05 }).observe(stage);
  }
  window.addEventListener('resize', render);

  render();
  requestAnimationFrame(frame);
})();
