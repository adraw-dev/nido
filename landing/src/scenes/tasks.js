import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/** Laura completa una tarea, viaja un pulso y aparece hecha en el celular de Daniel. */
export function tasks() {
  const rings = ['#ringA', '#ringB'];
  gsap.set(rings, { '--f': 0 });
  gsap.set('#sigB', { opacity: 0 });

  const sync = gsap.timeline({ repeat: -1, repeatDelay: 1.6, paused: true });
  sync
    .set(rings, { '--f': 0 })
    .set('#toastB', { y: 20, opacity: 0 })
    .set('#sigB', { opacity: 0 })
    .set('#pulse', { attr: { cx: 4 }, opacity: 0 })
    .fromTo('#tapA', { scale: 0.3, opacity: 0.35 }, { scale: 1.6, opacity: 0, duration: 0.5 }, 0.4)
    .to('#ringA', { '--f': 1, duration: 0.2, ease: 'back.out(2)' }, 0.45)
    .to('#pulse', { opacity: 1, duration: 0.1 }, 0.7)
    .to('#pulse', { attr: { cx: 116 }, duration: 0.7, ease: 'power1.inOut' }, 0.7)
    .to('#pulse', { opacity: 0, duration: 0.15 }, 1.35)
    .to('#ringB', { '--f': 1, duration: 0.2, ease: 'back.out(2)' }, 1.4)
    .to('#sigB', { opacity: 1, duration: 0.3 }, 1.45)
    .to('#toastB', { y: 0, opacity: 1, duration: 0.35 }, 1.5)
    .to('#toastB', { y: 20, opacity: 0, duration: 0.25 }, 3.6);

  // Solo corre mientras se ve.
  ScrollTrigger.create({
    trigger: '#tareas',
    start: 'top 70%',
    end: 'bottom 20%',
    onToggle: (s) => (s.isActive ? sync.play() : sync.pause()),
  });
}
