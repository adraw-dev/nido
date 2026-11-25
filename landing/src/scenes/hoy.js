import { gsap } from 'gsap';

import { $, $$ } from '../dom.js';

/**
 * Hoy: las estaciones se llenan con el scroll y el contador sube.
 * Fijada en pantallas anchas; en celular se anima mientras pasa.
 */
export function hoy({ pinned }) {
  const fills = $$('.hs');
  const counts = $$('.hoy-count');
  const stepsWrap = $('.steps');
  const steps = $$('.step', stepsWrap);
  stepsWrap.classList.add('live');

  const update = (p) => {
    const n = fills.filter((f) => gsap.getProperty(f, 'scale') > 0.5).length;
    counts.forEach((c) => (c.textContent = n));
    const k = p < 0.34 ? 0 : p < 0.67 ? 1 : 2;
    steps.forEach((s, i) => s.classList.toggle('on', i === k));
  };

  gsap.set('.hp', { strokeDasharray: 1, strokeDashoffset: 1 });
  gsap.set(fills, { scale: 0, transformOrigin: '50% 50%' });

  const fill = (i, at) => tl.to(fills[i], { scale: 1, duration: 0.2, ease: 'back.out(2)' }, at);
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    onUpdate() {
      update(this.progress());
    },
    scrollTrigger: pinned
      ? { trigger: '#hoy', start: 'top top', end: '+=200%', scrub: 0.8, pin: true, anticipatePin: 1 }
      : { trigger: '#hoy', start: 'top 75%', end: 'bottom 45%', scrub: 0.8 },
  });
  tl.to('#hpO', { strokeDashoffset: 0, duration: 3 }, 0).to('#hpT', { strokeDashoffset: 0, duration: 3 }, 0.3);
  fill(0, 0.5);
  fill(1, 1.2);
  fill(2, 1.7);
  fill(3, 2.6);
  tl.to('#hpK', { strokeDashoffset: 0, duration: 2.6 }, 3.2);
  fill(4, 3.7);
  fill(5, 4.6);
  fill(6, 5.6);
  tl.to({}, { duration: 0.6 });
  update(0);

  return () => {
    stepsWrap.classList.remove('live');
    steps.forEach((s) => s.classList.remove('on'));
    counts.forEach((c) => (c.textContent = fills.length));
  };
}
