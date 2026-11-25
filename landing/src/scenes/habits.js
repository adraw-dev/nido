import { gsap } from 'gsap';

import { $, $$ } from '../dom.js';

const DAYS = 'LMMJVSD';
const C = 150;
const R = 110;

/** Dibuja las 7 estaciones de la semana sobre el anillo (estado final: todas llenas). */
export function buildHabitDays() {
  const g = $('#days');
  const ns = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs) => {
    const n = document.createElementNS(ns, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    return n;
  };
  [...DAYS].forEach((d, i) => {
    const a = ((-90 + i * (360 / 7)) * Math.PI) / 180;
    const x = C + R * Math.cos(a);
    const y = C + R * Math.sin(a);
    const day = el('g', {});
    day.append(
      el('circle', { cx: x, cy: y, r: 12, fill: 'var(--surface)', stroke: 'var(--teal)' }),
      el('circle', { class: 'f', cx: x, cy: y, r: 12, fill: 'var(--teal)' }),
    );
    const label = el('text', { x: C + 140 * Math.cos(a), y: C + 140 * Math.sin(a) + 4.5, 'text-anchor': 'middle' });
    label.textContent = d;
    g.append(day, label);
  });
}

/** El anillo se llena con el scroll y la racha cuenta hasta 12. */
export function habits() {
  const fills = $$('#days .f');
  const streakEl = $('#streak');
  const final = streakEl.textContent;
  const streak = { v: 5 };

  gsap.set('#arc', { strokeDasharray: 1, strokeDashoffset: 1 });
  gsap.set(fills, { scale: 0, transformOrigin: '50% 50%' });

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: '#habitos', start: 'top 65%', end: 'center 40%', scrub: 0.8 },
  });
  tl.to('#arc', { strokeDashoffset: 0, duration: 7 }, 0).to(
    streak,
    { v: Number(final), duration: 7, onUpdate: () => (streakEl.textContent = Math.round(streak.v)) },
    0,
  );
  fills.forEach((f, i) => tl.to(f, { scale: 1, duration: 0.25, ease: 'back.out(2)' }, i + 0.05));
  streakEl.textContent = streak.v;

  return () => {
    streakEl.textContent = final;
  };
}
