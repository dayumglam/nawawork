/**
 * Shared Section 1 Motion Controller for all 12 Use Case Detail pages (Figma 6256:6859).
 */
import { anim, hide, REDUCED, FINE_HOVER, EASE_MASUK, EASE_POP, EASE_ALIR, initUseCaseStage } from './v3-uc-detail-cases';

function onEnterOnce(el: Element, threshold: number, cb: () => void) {
  if (REDUCED) return;
  let fired = false;
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (fired || !e.isIntersecting) continue;
        fired = true;
        io.unobserve(el);
        cb();
      }
    },
    { threshold }
  );
  io.observe(el);
}

/* ==================== 1. HEADER & NAV EXIT FADE ==================== */
function initHeaderAndNav() {
  // Smooth 150ms fade on breadcrumb / More use cases navigation
  document.querySelectorAll<HTMLAnchorElement>('[data-nw-ucd-nav]').forEach((a) => {
    a.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      const main = document.getElementById('main-content');
      if (!REDUCED && main) {
        e.preventDefault();
        const href = a.href;
        main.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, easing: EASE_MASUK, fill: 'forwards' }).finished.then(
          () => (window.location.href = href),
          () => (window.location.href = href)
        );
      }
    });
  });

  if (!REDUCED) {
    const delays = [0, 60, 140, 220];
    const durs = [400, 500, 500, 500];
    document.querySelectorAll('[data-nw-ucd-hero]').forEach((el, i) => {
      anim(el, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], durs[i] || 500, delays[i] ?? i * 80, EASE_MASUK);
    });
    anim(document.querySelector('[data-nw-ucd-band]'), [{ opacity: 0 }, { opacity: 1 }], 600, 300, EASE_MASUK);
  }

  const stage = document.querySelector<HTMLElement>('[data-nw-ucd-stage]');
  if (!stage) return;
  const slug = stage.dataset.nwUcdStage || '';
  if (REDUCED) {
    initUseCaseStage(slug, stage);
    return;
  }

  // On mobile, if illustration is not yet 30% visible on load, wait until scrolled in
  const rect = stage.getBoundingClientRect();
  const visibleFrac = Math.max(0, Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0)) / Math.max(1, rect.height);
  if (window.innerWidth < 768 && visibleFrac < 0.3) {
    onEnterOnce(stage, 0.3, () => initUseCaseStage(slug, stage));
  } else {
    setTimeout(() => initUseCaseStage(slug, stage), 500);
  }
}

/* ==================== 2. WITHOUT & WITH NAWAWORK ==================== */
function initSituation() {
  const sec = document.querySelector<HTMLElement>('[data-nw-ucd-sit]');
  if (!sec) return;
  const headH = sec.querySelector('[data-nw-ucd-sit-h]');
  const headD = sec.querySelector('[data-nw-ucd-sit-d]');
  const cardWo = sec.querySelector<HTMLElement>('[data-nw-ucd-card="without"]');
  const cardWi = sec.querySelector<HTMLElement>('[data-nw-ucd-card="with"]');
  const woRows = Array.from(sec.querySelectorAll('[data-nw-without-row]'));
  const wiChecks = Array.from(sec.querySelectorAll('[data-nw-with-check]'));
  const wiTexts = Array.from(sec.querySelectorAll('[data-nw-with-text]'));

  if (!REDUCED) {
    if (window.innerWidth < 768 && cardWo && cardWi) {
      // Mobile: each card triggers independently
      hide(headH, { opacity: '0', transform: 'translateY(14px)' });
      hide(headD, { opacity: '0', transform: 'translateY(14px)' });
      hide(cardWo, { opacity: '0', transform: 'translateY(14px)' });
      woRows.forEach((r) => hide(r, { opacity: '0' }));
      hide(cardWi, { clipPath: 'inset(0 100% 0 0)' });
      wiChecks.forEach((c) => hide(c, { opacity: '0', transform: 'scale(0)' }));
      wiTexts.forEach((t) => hide(t, { opacity: '0', transform: 'translateY(10px)' }));

      onEnterOnce(sec, 0.15, () => {
        anim(headH, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 500, 0, EASE_MASUK);
        anim(headD, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 500, 80, EASE_MASUK);
      });
      onEnterOnce(cardWo, 0.3, () => {
        anim(cardWo, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 500, 0, EASE_MASUK);
        woRows.forEach((r, i) => anim(r, [{ opacity: 0 }, { opacity: 1 }], 400, 200 + i * 80, EASE_MASUK));
      });
      onEnterOnce(cardWi, 0.3, () => {
        anim(cardWi, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }], 600, 0, EASE_ALIR);
        wiChecks.forEach((c, i) => anim(c, [{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'scale(1)' }], 400, 350 + i * 120, EASE_POP));
        wiTexts.forEach((t, i) => anim(t, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'translateY(0)' }], 400, 350 + i * 120, EASE_MASUK));
      });
    } else {
      hide(headH, { opacity: '0', transform: 'translateY(14px)' });
      hide(headD, { opacity: '0', transform: 'translateY(14px)' });
      hide(cardWo, { opacity: '0', transform: 'translateY(14px)' });
      woRows.forEach((r) => hide(r, { opacity: '0' }));
      hide(cardWi, { clipPath: 'inset(0 100% 0 0)' });
      wiChecks.forEach((c) => hide(c, { opacity: '0', transform: 'scale(0)' }));
      wiTexts.forEach((t) => hide(t, { opacity: '0', transform: 'translateY(10px)' }));

      onEnterOnce(sec, 0.3, () => {
        anim(headH, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 500, 0, EASE_MASUK);
        anim(headD, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 500, 80, EASE_MASUK);
        anim(cardWo, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 500, 200, EASE_MASUK);
        woRows.forEach((r, i) => anim(r, [{ opacity: 0 }, { opacity: 1 }], 400, 400 + i * 80, EASE_MASUK));
        anim(cardWi, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }], 600, 850, EASE_ALIR);
        wiChecks.forEach((c, i) => anim(c, [{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'scale(1)' }], 400, 1200 + i * 120, EASE_POP));
        wiTexts.forEach((t, i) => anim(t, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'translateY(0)' }], 400, 1200 + i * 120, EASE_MASUK));
      });
    }
  }

  // Paired desktop hover across Without & With cards
  if (FINE_HOVER) {
    const allRows = Array.from(sec.querySelectorAll<HTMLElement>('[data-nw-cmp-row]'));
    allRows.forEach((row) => {
      const idx = row.dataset.nwCmpRow;
      row.addEventListener('pointerenter', () => {
        allRows.forEach((r) => r.classList.toggle('is-cmp-dim', r.dataset.nwCmpRow !== idx));
      });
      row.addEventListener('pointerleave', () => {
        allRows.forEach((r) => r.classList.remove('is-cmp-dim'));
      });
    });
  }
}

/* ==================== 3. HOW IT GOES + KEY STEP RING + OWNER FILTER ==================== */
function initSteps() {
  const sec = document.querySelector<HTMLElement>('[data-nw-ucd-steps]');
  if (!sec) return;
  const heading = sec.querySelector('[data-nw-ucd-steps-h]');
  const lines = Array.from(sec.querySelectorAll('[data-nw-ucd-line]'));
  const rows = Array.from(sec.querySelectorAll<HTMLElement>('[data-nw-ucd-step]'));
  const dots = Array.from(sec.querySelectorAll('[data-nw-step-dot]'));
  const keyRing = sec.querySelector<HTMLElement>('[data-nw-key-ring]');

  if (!REDUCED) {
    hide(heading, { opacity: '0', transform: 'translateY(14px)' });
    lines.forEach((l) => hide(l, { transform: 'scaleX(0)' }));
    rows.forEach((r) => {
      r.querySelectorAll('[data-nw-step-copy]').forEach((c) => hide(c, { opacity: '0', transform: 'translateY(14px)' }));
    });
    dots.forEach((d) => hide(d, { opacity: '0', transform: 'scale(0)' }));

    onEnterOnce(sec, 0.2, () => {
      anim(heading, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 500, 0, EASE_MASUK);
      lines.forEach((l, i) => anim(l, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], 500, 100 + i * 90, EASE_ALIR));
      rows.forEach((r, i) => {
        r.querySelectorAll('[data-nw-step-copy]').forEach((c) =>
          anim(c, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 450, 180 + i * 90, EASE_MASUK)
        );
      });
      dots.forEach((d, i) => anim(d, [{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'scale(1)' }], 300, 350 + i * 90, EASE_POP));

      // Key step one-shot expanding ring right after the last row finishes
      if (keyRing) {
        const afterLast = 350 + Math.max(0, rows.length - 1) * 90 + 320;
        anim(
          keyRing,
          [
            { opacity: 0.9, transform: 'scale(1)' },
            { opacity: 0, transform: 'scale(2.4)' },
          ],
          600,
          afterLast,
          EASE_MASUK,
          'none'
        );
      }
    });
  }

  // Owner highlight (hover on desktop, tap toggle on mobile, keyboard focus)
  let lockedOwner: string | null = null;
  const applyOwner = (owner: string | null) => {
    rows.forEach((r) => r.classList.toggle('is-owner-dim', owner !== null && r.dataset.nwStepOwner !== owner));
    sec.querySelectorAll<HTMLButtonElement>('[data-nw-owner-btn]').forEach((b) => {
      b.setAttribute('aria-pressed', owner !== null && b.dataset.nwOwnerBtn === owner ? 'true' : 'false');
    });
  };
  sec.querySelectorAll<HTMLButtonElement>('[data-nw-owner-btn]').forEach((btn) => {
    const owner = btn.dataset.nwOwnerBtn || '';
    if (FINE_HOVER) {
      btn.addEventListener('pointerenter', (e) => e.pointerType !== 'touch' && !lockedOwner && applyOwner(owner));
      btn.addEventListener('pointerleave', (e) => e.pointerType !== 'touch' && !lockedOwner && applyOwner(null));
    }
    btn.addEventListener('focus', () => btn.matches(':focus-visible') && applyOwner(owner));
    btn.addEventListener('blur', () => !lockedOwner && applyOwner(null));
    btn.addEventListener('click', () => {
      lockedOwner = lockedOwner === owner ? null : owner;
      applyOwner(lockedOwner);
    });
  });
}

/* ==================== 4. FACTS (SELECTIVE COUNT-UP) ==================== */
function initFacts() {
  const sec = document.querySelector<HTMLElement>('[data-nw-ucd-facts]');
  if (!sec) return;
  const cards = Array.from(sec.querySelectorAll<HTMLElement>('[data-nw-ucd-fact]'));
  const footnote = sec.querySelector<HTMLElement>('[data-nw-ucd-footnote]');
  const counters = Array.from(sec.querySelectorAll<HTMLElement>('[data-nw-fact-count]'));

  if (REDUCED) return;
  cards.forEach((c) => hide(c, { opacity: '0', transform: 'translateY(14px)' }));
  hide(footnote, { opacity: '0' });

  onEnterOnce(sec, 0.3, () => {
    cards.forEach((c, i) => anim(c, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 500, i * 120, EASE_MASUK));
    counters.forEach((el) => {
      const cfg = JSON.parse(el.dataset.nwFactCount || '{}') as { prefix: string; target: number; decimals: number; suffix: string };
      el.textContent = `${cfg.prefix}${(0).toFixed(cfg.decimals)}${cfg.suffix}`;
      setTimeout(() => {
        const start = performance.now();
        const tick = (now: number) => {
          const p = Math.min(1, (now - start) / 800);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = `${cfg.prefix}${(cfg.target * eased).toFixed(cfg.decimals)}${cfg.suffix}`;
          if (p < 1) requestAnimationFrame(tick);
          else el.textContent = `${cfg.prefix}${cfg.target.toFixed(cfg.decimals)}${cfg.suffix}`;
        };
        requestAnimationFrame(tick);
      }, 150);
    });
    anim(footnote, [{ opacity: 0 }, { opacity: 1 }], 400, 700, EASE_MASUK);
  });
}

/* ==================== 5. MORE USE CASES + CTA + WATERMARK ==================== */
function initMoreAndClosing() {
  const more = document.querySelector<HTMLElement>('[data-nw-ucd-more]');
  if (more && !REDUCED) {
    const h = more.querySelector('[data-nw-ucd-more-h]');
    const cards = Array.from(more.querySelectorAll('[data-nw-ucd-more-card]'));
    hide(h, { opacity: '0', transform: 'translateY(14px)' });
    cards.forEach((c) => hide(c, { opacity: '0', transform: 'translateY(14px)' }));
    onEnterOnce(more, 0.3, () => {
      anim(h, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 500, 0, EASE_MASUK);
      cards.forEach((c, i) => anim(c, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 500, 100 + i * 120, EASE_MASUK));
    });
  }

  const cta = document.querySelector<HTMLElement>('[data-nw-cta]');
  if (cta && !REDUCED) {
    const items = Array.from(cta.querySelectorAll<HTMLElement>('[data-nw-cta-item]'));
    items.forEach((el) => hide(el, { opacity: '0', transform: 'translateY(14px)' }));
    onEnterOnce(cta, 0.4, () => {
      items.forEach((el, i) => anim(el, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 500, i * 100, EASE_MASUK));
    });
  }

  const wm = document.querySelector<SVGElement>('[data-nw-wm]');
  const wmWrap = wm?.closest('.v3-footer-watermark') || wm;
  if (wm && wmWrap && !REDUCED) {
    hide(wm, { clipPath: 'inset(0 100% 0 0)' });
    onEnterOnce(wmWrap, 0.3, () => {
      const a = anim(wm, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }], 1600, 0, EASE_ALIR);
      if (a) a.finished.then(() => (wm.style.clipPath = 'inset(0 0% 0 0)'), () => {});
    });
  }
}

function boot() {
  initHeaderAndNav();
  initSituation();
  initSteps();
  initFacts();
  initMoreAndClosing();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
