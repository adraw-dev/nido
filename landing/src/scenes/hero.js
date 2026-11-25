import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { $, $$ } from '../dom.js';

/** El logotipo se dibuja como la ruta del splash; en el mapa llegan las líneas y circulan trenes. */
export function hero() {
  const wm = $$('.wm');
  const speed = 260; // unidades del logotipo por segundo
  const lens = wm.map((p) => p.getTotalLength());

  gsap.set(wm, { strokeDasharray: 1, strokeDashoffset: 1 });
  gsap.set('.xfer rect', { scale: 0, transformOrigin: '50% 50%' });
  gsap.set('#h1 .w', { yPercent: 60, opacity: 0 });
  gsap.set('.hero-in', { y: 14, opacity: 0 });
  gsap.set('.ml', { strokeDasharray: 1, strokeDashoffset: 1 });
  gsap.set('.ml-you', { opacity: 0, strokeDashoffset: 0.25 });
  gsap.set('.mst > *', { scale: 0, transformOrigin: '50% 50%' });
  gsap.set('.mplate', { opacity: 0 });

  const tl = gsap.timeline({ delay: 0.1 });
  let at = 0;
  wm.forEach((p, i) => {
    tl.to(p, { strokeDashoffset: 0, duration: lens[i] / speed, ease: 'none' }, at);
    at += lens[i] / speed;
  });
  tl.to('.xfer rect', { scale: 1, duration: 0.25, stagger: 0.12, ease: 'back.out(2)' }, 0.5)
    .to('#h1 .w', { yPercent: 0, opacity: 1, duration: 0.5, stagger: 0.05 }, 0.3)
    .to('.hero-in', { y: 0, opacity: 1, duration: 0.45, stagger: 0.08 }, 0.85)
    .to('#mOrange, #mTeal', { strokeDashoffset: 0, duration: 1.1, ease: 'power1.inOut' }, 0.4)
    .to('#mTrunk', { strokeDashoffset: 0, duration: 0.9, ease: 'power1.inOut' }, 1.4)
    .to('.mst > *', { scale: 1, duration: 0.3, stagger: 0.08, ease: 'back.out(2)' }, 1.0)
    .to('.mplate', { opacity: 1, duration: 0.4 }, 1.3)
    .to('.ml-you', { opacity: 1, strokeDashoffset: 0, duration: 1.2, ease: 'power1.inOut' }, 2.1)
    .to('.train', { opacity: 1, duration: 0.3 }, 2.2);

  // Trenes en bucle; se pausan cuando el hero sale de la pantalla.
  const trains = [
    loopTrain('#trainA', ['#mOrange', '#mTrunk'], 9),
    loopTrain('#trainB', ['#mTeal', '#mTrunk'], 11),
  ];
  trains[1].progress(0.45);
  ScrollTrigger.create({
    trigger: '#inicio',
    start: 'top top',
    end: 'bottom top',
    onToggle: (s) => trains.forEach((t) => (s.isActive ? t.resume() : t.pause())),
  });

  // Paralaje leve solo del mapa (decorativo), nunca del texto.
  gsap.to('.map', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '#inicio', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.scroll-hint', { opacity: 0, ease: 'none', scrollTrigger: { trigger: '#inicio', start: 'top top', end: '15% top', scrub: true } });
}

/** Mueve un tren por varias rutas seguidas, orientado según la línea. */
function loopTrain(sel, ids, duration) {
  const el = $(sel);
  const paths = ids.map((id) => $(id));
  const lengths = paths.map((p) => p.getTotalLength());
  const total = lengths.reduce((a, b) => a + b, 0);
  const state = { t: 0 };
  return gsap.to(state, {
    t: 1,
    duration,
    ease: 'none',
    repeat: -1,
    onUpdate() {
      let d = state.t * total;
      for (let i = 0; i < paths.length; i++) {
        if (d <= lengths[i]) {
          const a = paths[i].getPointAtLength(d);
          const b = paths[i].getPointAtLength(Math.min(lengths[i], d + 1));
          const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
          el.setAttribute('transform', `translate(${a.x} ${a.y}) rotate(${angle})`);
          return;
        }
        d -= lengths[i];
      }
    },
  });
}
