import '@fontsource/roboto/latin-400.css';
import '@fontsource/roboto/latin-500.css';
import '@fontsource/roboto/latin-700.css';
import '@fontsource/schibsted-grotesk/latin-500.css';
import '@fontsource/schibsted-grotesk/latin-700.css';
import '@fontsource/schibsted-grotesk/latin-800.css';
import './styles.css';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { initChrome } from './chrome.js';
import { finale } from './scenes/finale.js';
import { garage } from './scenes/garage.js';
import { buildHabitDays, habits } from './scenes/habits.js';
import { hero } from './scenes/hero.js';
import { hoy } from './scenes/hoy.js';
import { money } from './scenes/money.js';
import { once } from './scenes/once.js';
import { problem } from './scenes/problem.js';
import { tasks } from './scenes/tasks.js';

gsap.registerPlugin(ScrollTrigger);
gsap.defaults({ ease: 'power2.out' });

buildHabitDays();
initChrome();

/*
 * El HTML ya está en su estado final: así se ve sin JS y con "reducir movimiento".
 * Cada escena pone su estado inicial, anima y devuelve una limpieza que restaura
 * lo que GSAP no revierte solo (textos y atributos). gsap.matchMedia revierte
 * todo si cambia la preferencia de movimiento o el ancho.
 */
const mm = gsap.matchMedia();
const MOTION = '(prefers-reduced-motion: no-preference)';
const run = (fns) => {
  const cleanups = fns.map((fn) => fn()).filter(Boolean);
  return () => cleanups.forEach((c) => c());
};

mm.add(MOTION, () => run([hero, problem, tasks, habits, money, garage, once, finale]));
// La única sección fijada: solo en pantallas anchas (en celular se anima al pasar).
mm.add({ wide: '(min-width: 900px)', motion: MOTION }, (ctx) => {
  if (!ctx.conditions.motion) return;
  return run([() => hoy({ pinned: ctx.conditions.wide })]);
});

document.documentElement.classList.remove('preload');
document.fonts?.ready.then(() => ScrollTrigger.refresh());
