import { gsap } from 'gsap';

import { $ } from '../dom.js';
import { cop } from '../format.js';

/** Rejilla de Dinero: entrada escalonada (receta "Stagger List" de ui-ux-pro-max) y conteo del balance. */
export function money() {
  const balEl = $('#bal');
  const final = balEl.textContent;
  const target = Number(final.replace(/\D/g, ''));
  const enter = (trigger, start = 'top 80%') => ({ trigger, start });

  gsap.from('.bento .card', {
    opacity: 0,
    scale: 0.94,
    y: 16,
    duration: 0.45,
    ease: 'back.out(1.4)',
    stagger: 0.07,
    scrollTrigger: enter('.bento'),
  });

  const bal = { v: 0 };
  balEl.textContent = cop(0);
  gsap.to(bal, { v: target, duration: 1.2, onUpdate: () => (balEl.textContent = cop(bal.v)), scrollTrigger: enter('.b-bal') });

  gsap.from('.mov', { opacity: 0, x: -10, duration: 0.35, stagger: 0.06, scrollTrigger: enter('.b-mov', 'top 75%') });
  gsap.from('.pst > *', { scale: 0, transformOrigin: '50% 50%', duration: 0.3, stagger: 0.1, ease: 'back.out(2)', scrollTrigger: enter('.b-pay') });
  gsap.from('#debt', { scaleX: 0, duration: 1, scrollTrigger: enter('.b-debt', 'top 85%') });
  gsap.from('.irow', { opacity: 0, x: -16, duration: 0.4, stagger: 0.15, delay: 0.3, scrollTrigger: enter('.b-imp') });

  return () => {
    balEl.textContent = final;
  };
}
