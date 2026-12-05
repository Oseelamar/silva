/* English / Español: swaps text from the ES dictionary, remembers the choice */
(() => {
  const INLINE = new Set(['B', 'EM', 'STRONG', 'SMALL', 'BR', 'I', 'U']);
  const SKIP = new Set(['SCRIPT', 'STYLE', 'SVG', 'TEXTAREA', 'SELECT', 'OPTION']);
  const HEADS = '.h-xl,.h-l,.h-m';
  const norm = s => s.replace(/\s+/g, ' ').trim();
  const ES = window.SILVA_ES || {};
  const saved = [];            // [node, englishValue, kind]
  let units = null;

  // translatable units: headings (re-split), inline-only elements, then loose text nodes
  const collect = () => {
    const out = [];
    const walk = el => {
      if (SKIP.has(el.tagName) || el.closest('[data-notr]')) return;
      if (el.matches(HEADS)) { out.push({ el, kind: 'head', key: norm(el.dataset.src || el.innerHTML) }); return; }
      const kids = [...el.children];
      if (kids.length && kids.every(k => INLINE.has(k.tagName)) && norm(el.textContent)) { out.push({ el, kind: 'html', key: norm(el.innerHTML) }); return; }
      el.childNodes.forEach(n => {
        if (n.nodeType === 3 && norm(n.nodeValue)) out.push({ el: n, kind: 'text', key: norm(n.nodeValue) });
        else if (n.nodeType === 1) walk(n);
      });
    };
    walk(document.body);
    ['placeholder', 'aria-label'].forEach(a => document.querySelectorAll(`[${a}]`).forEach(el => out.push({ el, kind: 'attr', attr: a, key: norm(el.getAttribute(a)) })));
    document.querySelectorAll('option').forEach(el => out.push({ el, kind: 'text', key: norm(el.textContent), opt: true }));
    return out;
  };
  window.silvaKeys = () => [...new Set(collect().map(u => u.key))];

  const apply = l => {
    if (!units) { units = collect(); units.forEach(u => u.en = u.kind === 'head' ? (u.el.dataset.src || u.el.innerHTML) : u.kind === 'html' ? u.el.innerHTML : u.kind === 'attr' ? u.el.getAttribute(u.attr) : (u.opt ? u.el.textContent : u.el.nodeValue)); }
    units.forEach(u => {
      const es = ES[u.key];
      if (es === undefined) return;
      const v = l === 'es' ? es : u.en;
      if (u.kind === 'head') { u.el.dataset.src = v; if (!u.el.classList.contains('split')) u.el.innerHTML = v; }
      else if (u.kind === 'html') u.el.innerHTML = v;
      else if (u.kind === 'attr') u.el.setAttribute(u.attr, v);
      else if (u.opt) u.el.textContent = v;
      else u.el.nodeValue = l === 'es' ? u.en.replace(/^(\s*)[\s\S]*?(\s*)$/, (m, a, b) => a + v + b) : u.en;
    });
    window.silvaResplit && window.silvaResplit();
  };

  const setLang = l => {
    document.documentElement.lang = l;
    apply(l);
    document.querySelectorAll('.lang__b').forEach(b => { const on = b.dataset.lang === l; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
    try { localStorage.setItem('silva-lang', l); } catch (_) {}
    document.dispatchEvent(new CustomEvent('silva:lang', { detail: l }));
  };
  window.silvaLang = () => document.documentElement.lang === 'es' ? 'es' : 'en';
  document.addEventListener('click', e => {
    const b = e.target.closest('.lang__b,[data-setlang]'); if (!b) return;
    e.preventDefault(); setLang(b.dataset.lang || b.dataset.setlang);
  });
  const start = () => { try { if (localStorage.getItem('silva-lang') === 'es') setLang('es'); } catch (_) {} };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
})();
