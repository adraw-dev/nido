/**
 * Encabezado, barra de progreso y riel de recorrido. Son navegación, no
 * decoración: funcionan igual con "reducir movimiento" y sin GSAP.
 */
export function initChrome() {
  const top = document.getElementById('top');
  const bar = top.querySelector('.progress');
  const railFill = document.querySelector('.rail .fill');

  let queued = false;
  const paint = () => {
    queued = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, scrollY / max) : 0;
    top.classList.toggle('scrolled', scrollY > 8);
    bar.style.transform = `scaleX(${p})`;
    railFill.style.transform = `scaleY(${p})`;
  };
  const onScroll = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(paint);
    }
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll, { passive: true });
  paint();

  // Estación activa: la sección que cruza la mitad de la pantalla.
  const links = [...document.querySelectorAll('.rail a')];
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const i = Number(e.target.dataset.st);
        links.forEach((a, j) => {
          a.classList.toggle('on', j === i);
          a.classList.toggle('done', j < i);
          if (j === i) a.setAttribute('aria-current', 'step');
          else a.removeAttribute('aria-current');
        });
      }
    },
    { rootMargin: '-45% 0px -50% 0px' },
  );
  document.querySelectorAll('section[data-st]').forEach((s) => io.observe(s));
}
