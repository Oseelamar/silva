/* Mobile menu: orange full-screen overlay with expandable groups */
(() => {
  const btn = document.querySelector('.burger'), nav = document.getElementById('mnav');
  if (!btn || !nav) return;
  const root = document.documentElement;
  const set = open => {
    root.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', open);
    nav.setAttribute('aria-hidden', !open);
    if (!open) nav.querySelectorAll('.mnav__l[aria-expanded="true"]').forEach(b => b.setAttribute('aria-expanded', 'false'));
  };
  btn.addEventListener('click', () => set(!root.classList.contains('menu-open')));
  nav.addEventListener('click', e => {
    const g = e.target.closest('button.mnav__l');
    if (g) { const open = g.getAttribute('aria-expanded') !== 'true'; nav.querySelectorAll('button.mnav__l').forEach(b => b.setAttribute('aria-expanded', b === g && open)); return; }
    if (e.target.closest('a')) set(false);
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
  matchMedia('(min-width: 1101px)').addEventListener('change', m => { if (m.matches) set(false); });
})();
