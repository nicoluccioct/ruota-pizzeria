/* =====================================================================
   RUOTA · il motore dello scroll
   ---------------------------------------------------------------------
   Un SOLO ciclo per tutta la pagina (requestAnimationFrame): a ogni
   fotogramma Lenis fa avanzare lo scroll morbido, poi ogni sezione che
   si muove con lo scroll legge a che punto è e scrive i suoi stili.
   Schema preso da patterns/engine.md della skill Scrolltide.
   ===================================================================== */
(function () {
  const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  /** Dove sta v tra a e b, da 0 a 1. È l'unità in cui è scritto ogni "momento". */
  const range = (v, a, b) => clamp((v - a) / (b - a));
  const smoothstep = (t) => t * t * (3 - 2 * t);
  const easeOutCubic = (t) => 1 - (1 - t) ** 3;
  const easeInQuad = (t) => t * t;

  /** Avanzamento dentro una sezione alta col figlio "sticky": 0 all'inizio, 1 quando si sblocca. */
  function pinProgress(el) {
    const rect = el.getBoundingClientRect();
    const vh = window.innerHeight;
    return { p: clamp(-rect.top / Math.max(1, rect.height - vh)), rect, vh };
  }

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const subscribers = new Set();
  let lenis = null;

  function start() {
    // Lo scroll morbido è l'unica cosa che cambia nel modo di scorrere; "riduci movimento" lo spegne.
    if (!reduced && window.Lenis) lenis = new window.Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 0.9 });
    const loop = (time) => {
      if (lenis) lenis.raf(time);
      subscribers.forEach((fn) => fn(time));
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  function onFrame(fn) { subscribers.add(fn); return () => subscribers.delete(fn); }

  /** Chiama render(p) per una sezione solo quando è sullo schermo e solo se p è cambiato. */
  function drive(section, render) {
    let last = -1, lastW = 0, lastH = 0;
    return onFrame(() => {
      const { p, rect, vh } = pinProgress(section);
      if (rect.bottom < 0 || rect.top > vh) return;
      const resized = innerWidth !== lastW || innerHeight !== lastH;
      if (!resized && Math.abs(p - last) < 0.00005) return;
      last = p; lastW = innerWidth; lastH = innerHeight;
      render(p, rect, vh);
    });
  }

  /** Link interni: passano da Lenis così scivolano invece di saltare. */
  function scrollTo(target) {
    if (target == null) return;
    if (lenis) lenis.scrollTo(target, { duration: 1.6 });
    else if (typeof target === 'number') window.scrollTo({ top: target });
    else target.scrollIntoView();
  }

  window.Scroll = { start, onFrame, drive, scrollTo, reduced, math: { clamp, lerp, range, smoothstep, easeOutCubic, easeInQuad } };
})();
