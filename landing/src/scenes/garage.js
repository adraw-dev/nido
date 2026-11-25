import { gsap } from 'gsap';

import { $ } from '../dom.js';
import { int, km as kmText } from '../format.js';

// Escala de la línea de kilometraje del SVG: x 40..760 = 16.000..20.500 km.
const X0 = 40;
const W = 720;
const KM0 = 16000;
const SPAN = 4500;
const START = 17200;
const NOW = 19750;
const OIL = 20000;

/** La moto avanza con el scroll hacia la estación del próximo aceite. */
export function garage() {
  const moto = $('#moto');
  const fill = $('#kmFill');
  const now = $('#kmNow');
  const left = $('#kmLeft');

  const draw = (v) => {
    const x = X0 + ((v - KM0) / SPAN) * W;
    moto.setAttribute('transform', `translate(${x} 50)`);
    fill.setAttribute('stroke-dashoffset', String(1 - (x - X0) / W));
    now.textContent = kmText(v);
    left.textContent = `Faltan ${int(Math.max(0, OIL - v))} km para el aceite`;
  };

  const state = { v: START };
  draw(START);
  gsap.to(state, {
    v: NOW,
    ease: 'none',
    onUpdate: () => draw(state.v),
    scrollTrigger: { trigger: '.km', start: 'top 75%', end: 'bottom 35%', scrub: 0.8 },
  });
  gsap.from('.doc', { opacity: 0, y: 10, duration: 0.35, stagger: 0.08, scrollTrigger: { trigger: '.docs', start: 'top 90%' } });

  return () => draw(NOW);
}
