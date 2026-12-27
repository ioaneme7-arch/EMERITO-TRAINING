/* EMERITO TRAINING — capa de movimiento Glass UI. No altera datos ni acciones. */
(() => {
  'use strict';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const content = document.getElementById('pageContent');
  if (!content) return;

  const animateNumber = (el) => {
    if (el.dataset.motionCounted || reduceMotion) return;
    const raw = el.textContent.trim();
    const match = raw.match(/^(.*?)(-?\d[\d.,]*)(.*)$/);
    if (!match) return;
    const target = Number(match[2].replace(/\./g, '').replace(',', '.'));
    if (!Number.isFinite(target) || Math.abs(target) > 1000000) return;
    el.dataset.motionCounted = '1';
    const decimals = (match[2].split(/[.,]/)[1] || '').length;
    const prefix = match[1], suffix = match[3];
    const start = performance.now(), duration = 850;
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const value = target * eased;
      const formatted = decimals ? value.toFixed(decimals).replace('.', ',') : Math.round(value).toLocaleString('es-ES');
      el.textContent = prefix + formatted + suffix;
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = raw;
    };
    el.textContent = prefix + (decimals ? (0).toFixed(decimals).replace('.', ',') : '0') + suffix;
    requestAnimationFrame(tick);
  };

  const revealObserver = !reduceMotion && 'IntersectionObserver' in window
    ? new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('motion-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' })
    : null;

  function enhance(root) {
    if (!root) return;
    root.classList.remove('motion-enter');
    void root.offsetWidth;
    root.classList.add('motion-enter');

    root.querySelectorAll('.stat-value').forEach(animateNumber);
    root.querySelectorAll('.progress-fill').forEach((bar) => {
      if (bar.dataset.motionProgress) return;
      const width = bar.style.width || '0%';
      bar.dataset.motionProgress = '1';
      bar.style.width = '0%';
      requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.width = width; }));
    });

    root.querySelectorAll('.chart-line').forEach((path) => {
      if (path.dataset.motionDrawn || reduceMotion) return;
      path.dataset.motionDrawn = '1';
      try {
        const length = path.getTotalLength();
        path.style.strokeDasharray = String(length);
        path.style.strokeDashoffset = String(length);
        requestAnimationFrame(() => { path.style.strokeDashoffset = '0'; });
      } catch (_) {}
    });

    if (revealObserver) {
      root.querySelectorAll('.card, .stat-card, .quick-action, .exercise-tile, .routine-card').forEach((el, i) => {
        if (el.dataset.motionReveal) return;
        el.dataset.motionReveal = '1';
        el.style.setProperty('--motion-delay', Math.min(i % 6, 5) * 55 + 'ms');
        el.classList.add('motion-reveal');
        revealObserver.observe(el);
      });
    }
  }

  enhance(content);
  // Solo reinicia la entrada cuando cambia la pantalla completa, no al editar
  // contenido interno (por ejemplo, al actualizar el cronómetro de sesión).
  let activePageNode = content.firstElementChild;
  const observer = new MutationObserver(() => {
    const nextPageNode = content.firstElementChild;
    if (nextPageNode !== activePageNode) {
      activePageNode = nextPageNode;
      enhance(content);
    }
  });
  observer.observe(content, { childList: true });

  // Microinteracción de inclinación solo con ratón/trackpad; desactivada en pantallas táctiles.
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduceMotion) {
    content.addEventListener('pointermove', (event) => {
      const card = event.target.closest('.stat-card');
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      card.style.setProperty('--tilt-x', (y * -3).toFixed(2) + 'deg');
      card.style.setProperty('--tilt-y', (x * 3).toFixed(2) + 'deg');
      card.classList.add('motion-tilting');
    });
    content.addEventListener('pointerout', (event) => {
      const card = event.target.closest('.stat-card');
      if (card && !card.contains(event.relatedTarget)) {
        card.classList.remove('motion-tilting');
        card.style.removeProperty('--tilt-x');
        card.style.removeProperty('--tilt-y');
      }
    });
  }
})();
