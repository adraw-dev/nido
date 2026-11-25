import { gsap } from 'gsap';

/** La ruta final recorre los tres pasos y llega a la terminal "Tu casa". */
export function finale() {
  gsap.set('#routeFill', { strokeDasharray: 1, strokeDashoffset: 1 });
  gsap.set('.rst > *', { scale: 0, transformOrigin: '50% 50%' });
  gsap
    .timeline({ scrollTrigger: { trigger: '.route', start: 'top 80%' } })
    .to('#routeFill', { strokeDashoffset: 0, duration: 1.4, ease: 'power1.inOut' })
    .to('.rst > *', { scale: 1, duration: 0.3, stagger: 0.32, ease: 'back.out(2)' }, 0.05);
}
