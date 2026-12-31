/* SetuBro product pages · © 2026 Setu */
{
  // Checkout link: set data-buy on <body> to the Polar checkout URL.
  const buy = document.body.dataset.buy || '';
  for (const a of document.querySelectorAll('[data-buy]')) {
    if (a === document.body) continue;
    if (buy) { a.href = buy; a.target = '_blank'; a.rel = 'noopener'; }
    else a.href = '#buy';
  }

  // Lightbox for screenshots and plugin cards
  const dlg = document.getElementById('lb');
  const img = dlg.querySelector('img');
  const cap = dlg.querySelector('figcaption');
  for (const b of document.querySelectorAll('[data-zoom]')) {
    b.addEventListener('click', () => {
      const i = b.querySelector('img');
      img.src = i.src; img.alt = i.alt; cap.textContent = b.dataset.zoom;
      dlg.showModal();
    });
  }
  dlg.querySelector('.x').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

  // Reveal on scroll
  const io = new IntersectionObserver(es => {
    for (const e of es) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }, { rootMargin: '0px 0px -10% 0px' });
  for (const el of document.querySelectorAll('.reveal')) io.observe(el);
}
