import { gsap } from 'gsap';

import { $, $$ } from '../dom.js';

/** Las cinco etiquetas sueltas viajan con el scroll hasta quedar en una sola línea. */
export function problem() {
  const stage = $('.problem .stage');
  const chips = $$('.problem .chip');
  // En pantallas angostas la línea es vertical y las etiquetas se apilan sobre ella.
  const narrow = () => stage.clientWidth < 700;

  gsap.set(chips, { rotation: (i) => [-6, 4, -3, 5, -4][i] });
  const tl = gsap.timeline({
    scrollTrigger: { trigger: '#problema', start: 'top 60%', end: 'center 45%', scrub: 0.8, invalidateOnRefresh: true },
  });
  // fromTo y no from(): con invalidateOnRefresh, un from() tomaría el estado oculto como destino.
  tl.fromTo(
    '.problem .oneline',
    { scaleX: () => (narrow() ? 1 : 0), scaleY: () => (narrow() ? 0 : 1) },
    { scaleX: 1, scaleY: 1, ease: 'none', duration: 1 },
    0.4,
  );
  chips.forEach((c, i) => {
    tl.to(
      c,
      {
        duration: 1,
        x: () => (narrow() ? 0 : stage.clientWidth * (0.02 + i * 0.19)) - c.offsetLeft,
        y: () => (narrow() ? 14 + (i * (stage.clientHeight - 60)) / 4 : stage.clientHeight / 2 - c.offsetHeight / 2) - c.offsetTop,
        rotation: 0,
        ease: 'power2.inOut',
      },
      0.2 + i * 0.08,
    );
  });
  tl.fromTo('.problem .after', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5 }, 1.1);
}
