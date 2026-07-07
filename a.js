// Pequena animação de entrada para os elementos ao rolar a página.
document.addEventListener('DOMContentLoaded', () => {
  const alvos = document.querySelectorAll('.note, .stat, .stamp');

  alvos.forEach(el => {
    el.style.opacity = '0';
    el.style.transform += ' translateY(14px)';
    el.style.transition = 'opacity .5s ease, transform .5s ease';
  });

  const observer = new IntersectionObserver((entradas) => {
    entradas.forEach(entrada => {
      if (entrada.isIntersecting) {
        entrada.target.style.opacity = '1';
        entrada.target.style.transform = entrada.target.style.transform.replace('translateY(14px)', 'translateY(0)');
        observer.unobserve(entrada.target);
      }
    });
  }, { threshold: 0.2 });

  alvos.forEach(el => observer.observe(el));
});
