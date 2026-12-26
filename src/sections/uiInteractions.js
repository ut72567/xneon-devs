import { initSharedNavigation } from '../shared/siteShell.js';

/**
 * Initializes functional UI interactions across the homepage:
 * shared navigation/dropdowns/drawer, smooth section jumps, update filters/spec notes,
 * product tabs, clipboard CLI copy, stat counters, and motion override.
 */

export function initUIInteractions({ onMotionOverrideChange, onLayoutMutated }) {
  // 1. Shared Navigation, Dropdowns & Mobile Drawer
  initSharedNavigation();

  // 2. Smooth anchor & rail navigation
  const railButtons = document.querySelectorAll('.rail-node[data-target]');
  railButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      const el = targetId ? document.getElementById(targetId) : null;
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // 3. Latest Updates Filter & Spec Notes Accordion
  const filterButtons = document.querySelectorAll('.filter-btn[data-filter]');
  const updateRows = document.querySelectorAll('#updates-list .update-row');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');
      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });

      updateRows.forEach((row) => {
        const cat = row.getAttribute('data-category');
        const visible = filter === 'all' || cat === filter;
        row.hidden = !visible;
      });

      onLayoutMutated?.();
    });
  });

  document.querySelectorAll('.update-expand').forEach((btn) => {
    btn.addEventListener('click', () => {
      const row = btn.closest('.update-row');
      const details = row?.querySelector('.update-details');
      if (!details) return;
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
      btn.textContent = expanded ? 'Spec Notes' : 'Close Notes';
      details.hidden = expanded;
      onLayoutMutated?.();
    });
  });

  // 4. Product Ecosystem Tab Switchers (Forgix, Keevo, Kinora OS)
  document.querySelectorAll('.tab-btn[data-tab-group]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const group = btn.getAttribute('data-tab-group');
      const tab = btn.getAttribute('data-tab');
      if (!group || !tab) return;

      document.querySelectorAll(`.tab-btn[data-tab-group="${group}"]`).forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });

      const panelGroup = document.querySelector(`.tab-panels[data-panel-group="${group}"]`);
      panelGroup?.querySelectorAll('.tab-panel').forEach((panel) => {
        const isMatch = panel.getAttribute('data-panel') === tab;
        panel.hidden = !isMatch;
        panel.classList.toggle('is-active', isMatch);
      });

      onLayoutMutated?.();
    });
  });

  // 5. Open-Source CLI Clone Copy Buttons
  document.querySelectorAll('.copy-cli-btn[data-copy]').forEach((btn) => {
    let resetTimer = null;
    btn.addEventListener('click', async () => {
      const text = btn.getAttribute('data-copy');
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = 'Copied Command';
        btn.classList.add('is-copied');
      } catch {
        btn.textContent = text;
      }
      if (resetTimer) clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        btn.textContent = 'Copy Clone CLI';
        btn.classList.remove('is-copied');
      }, 1800);
    });
  });

  // 6. Section Reveal & Stat Count-Up Observer
  const revealEls = document.querySelectorAll('[data-reveal]');
  const statEls = document.querySelectorAll('.stat-value[data-count-target]');
  let statsAnimated = false;

  if ('IntersectionObserver' in window) {
    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
    );
    revealEls.forEach((el) => revealObs.observe(el));

    const statsSection = document.getElementById('scene-stats');
    if (statsSection) {
      const statObs = new IntersectionObserver(
        (entries) => {
          if (statsAnimated) return;
          if (entries.some((e) => e.isIntersecting)) {
            statsAnimated = true;
            animateStats(statEls);
            statObs.disconnect();
          }
        },
        { threshold: 0.25 }
      );
      statObs.observe(statsSection);
    }
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // 7. Motion Mode Toggle (Dynamic vs Reduced Motion)
  const motionBtn = document.getElementById('motion-toggle-btn');
  let userReducedMotion = null;

  function syncMotionLabel(isReduced) {
    if (!motionBtn) return;
    motionBtn.textContent = isReduced ? 'Motion: Reduced' : 'Motion: Dynamic';
    document.documentElement.classList.toggle('reduced-motion', isReduced);
  }

  const systemReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  syncMotionLabel(systemReduced);

  motionBtn?.addEventListener('click', () => {
    const current = userReducedMotion ?? systemReduced;
    userReducedMotion = !current;
    syncMotionLabel(userReducedMotion);
    onMotionOverrideChange?.(userReducedMotion);
  });

  return {
    updateHUD({ scrollProgress, sceneMeta, stage }) {
      const bar = document.getElementById('scroll-progress-bar');
      if (bar) {
        bar.style.transform = `scaleX(${scrollProgress.toFixed(4)})`;
      }

      const label = document.getElementById('hud-scene-label');
      if (label && sceneMeta) {
        label.textContent = sceneMeta.sceneLabel;
      }

      // Highlight matching rail button
      let activeRailId = 'scene-hero';
      if (stage >= 5.3) activeRailId = 'scene-final';
      else if (stage >= 2.6) activeRailId = 'product-forgix';
      else if (stage >= 1.6) activeRailId = 'scene-updates';
      else if (stage >= 0.6) activeRailId = 'scene-intro';

      railButtons.forEach((btn) => {
        btn.classList.toggle('is-active', btn.getAttribute('data-target') === activeRailId);
      });
    },
  };
}

function animateStats(statEls) {
  const start = performance.now();
  const duration = 950;

  function tick(now) {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);

    statEls.forEach((el) => {
      const target = parseFloat(el.getAttribute('data-count-target') || '0');
      const suffix = el.getAttribute('data-count-suffix') || '';
      const isDecimal = String(target).includes('.');
      const val = target * eased;
      el.textContent = (isDecimal ? val.toFixed(1) : Math.round(val)) + suffix;
    });

    if (t < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
