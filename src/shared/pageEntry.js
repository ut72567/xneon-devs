import '@fontsource/space-grotesk/400.css';
import '@fontsource/space-grotesk/500.css';
import '@fontsource/space-grotesk/700.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';

import '../styles/main.css';
import '../styles/pages.css';
import { initSharedNavigation } from './siteShell.js';

function initInternalPage() {
  initSharedNavigation();

  // Lightweight subtle particle field on internal pages that opt in via #ambient-canvas
  const canvas = document.getElementById('ambient-canvas');
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  if (canvas) {
    const ctx = canvas.getContext('2d');
    if (ctx) {
      let w = 0;
      let h = 0;
      const dots = Array.from({ length: 72 }, (_, i) => ({
        x: ((i * 7919) % 1000) / 1000,
        y: ((i * 3571) % 1000) / 1000,
        r: 0.9 + ((i * 104729) % 100) / 100 * 1.4,
        speed: 0.008 + ((i * 5113) % 100) / 100 * 0.015,
        phase: (i * 0.618) % (Math.PI * 2),
      }));

      const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        w = window.innerWidth;
        h = window.innerHeight;
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      resize();
      window.addEventListener('resize', resize, { passive: true });

      const draw = (timeMs) => {
        const t = reducedMotion ? 0 : timeMs * 0.001;
        ctx.clearRect(0, 0, w, h);
        for (let i = 0; i < dots.length; i++) {
          const d = dots[i];
          const px = ((d.x + Math.sin(t * d.speed + d.phase) * 0.025 + 1) % 1) * w;
          const py = ((d.y - t * d.speed * 0.35 + 10) % 1) * h;
          ctx.fillStyle = i % 5 === 0 ? 'rgba(220, 20, 60, 0.36)' : 'rgba(130, 12, 34, 0.28)';
          ctx.beginPath();
          ctx.arc(px, py, d.r, 0, Math.PI * 2);
          ctx.fill();
        }
        if (!reducedMotion) requestAnimationFrame(draw);
      };
      requestAnimationFrame(draw);
    }
  }

  // Interactive tabs (Forgix / Keevo / Kinora / Docs)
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
    });
  });

  // Category filters (Updates / Docs)
  document.querySelectorAll('.filter-btn[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');
      const scope = btn.closest('[data-filter-scope]') || document;
      scope.querySelectorAll('.filter-btn[data-filter]').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      scope.querySelectorAll('[data-category]').forEach((item) => {
        const cats = (item.getAttribute('data-category') || '').split(/\s+/);
        item.hidden = !(filter === 'all' || cats.includes(filter));
      });
    });
  });

  // Expandable spec notes
  document.querySelectorAll('.update-expand').forEach((btn) => {
    btn.addEventListener('click', () => {
      const row = btn.closest('.update-row');
      const details = row?.querySelector('.update-details');
      if (!details) return;
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
      btn.textContent = expanded ? 'Details' : 'Close';
      details.hidden = expanded;
    });
  });

  // Clipboard copy buttons
  document.querySelectorAll('.copy-cli-btn[data-copy]').forEach((btn) => {
    let timer = null;
    btn.addEventListener('click', async () => {
      const text = btn.getAttribute('data-copy');
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = 'Copied';
        btn.classList.add('is-copied');
      } catch {
        btn.textContent = text;
      }
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        btn.textContent = btn.getAttribute('data-default-label') || 'Copy Command';
        btn.classList.remove('is-copied');
      }, 1800);
    });
  });

  // Docs search filter if present
  const docSearch = document.getElementById('docs-search-input');
  if (docSearch) {
    docSearch.addEventListener('input', () => {
      const q = docSearch.value.trim().toLowerCase();
      document.querySelectorAll('.doc-card[data-category]').forEach((card) => {
        const text = card.textContent.toLowerCase();
        card.hidden = q.length > 0 && !text.includes(q);
      });
    });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initInternalPage);
} else {
  initInternalPage();
}
