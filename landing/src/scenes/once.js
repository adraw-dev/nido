import { gsap } from 'gsap';

/** Un gasto se divide en sus dos destinos (Garaje y Dinero) por la misma línea. */
export function once() {
  gsap.set('.wp', { strokeDasharray: 1, strokeDashoffset: 1 });
  gsap
    .timeline({ scrollTrigger: { trigger: '.once', start: 'top 70%' } })
    .from('.once .src', { opacity: 0, scale: 0.94, duration: 0.4, ease: 'back.out(1.4)' })
    .to('.wp', { strokeDashoffset: 0, duration: 0.7, ease: 'power1.inOut' }, '+=0.1')
    .from('.once .dest', { opacity: 0, x: -12, duration: 0.35, stagger: 0.12 }, '-=0.25');

  const rise = (targets, trigger) =>
    gsap.from(targets, { opacity: 0, y: 16, duration: 0.4, stagger: 0.07, scrollTrigger: { trigger, start: 'top 85%' } });
  rise('.principles .card', '.principles');
  rise('.device', '.devices');
  rise('.faq details', '.faq');
}
