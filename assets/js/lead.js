/* Consultation form: sends each request to the firm's inbox through Web3Forms */
(() => {
  const KEY = '5c86f356-4598-4ef4-bfc8-7b0559f831ca';
  const T = {
    en: { sending: 'Sending…', thanks: 'Thank you', next: 'A member of our team will call you shortly.', again: 'Send another form', err: 'Sorry, your request did not go through. Please try again, or call us at 209-600-0874.' },
    es: { sending: 'Enviando…', thanks: 'Gracias', next: 'Un miembro de nuestro equipo le llamará en breve.', again: 'Enviar otro formulario', err: 'Lo sentimos, su solicitud no se envió. Inténtelo de nuevo o llámenos al 209-600-0874.' }
  };
  const lang = () => (window.silvaLang ? window.silvaLang() : 'en');
  const st = document.createElement('style');
  st.textContent = '.form__err{display:none;padding:14px 16px;border-radius:10px;background:#fbe4dc;color:#7a2512;font-weight:600}.form.failed .form__err{display:block}.form.busy .form__go{opacity:.6;pointer-events:none}'
    + '.form.done{justify-content:center;align-items:center;text-align:center}.form.done>:not(.form__done){display:none!important}'
    + '.form__done{display:none;flex-direction:column;align-items:center;max-width:380px;padding:24px 0}.form.done .form__done{display:flex;animation:fdIn .7s var(--ease,ease) both}'
    + '.form__done>svg{width:64px;height:64px;color:#22C55E;animation:fdPop .6s .1s var(--ease,ease) both}'
    + '.form__done b{display:block;margin-top:24px;font-family:var(--disp);font-weight:700;text-transform:uppercase;font-size:clamp(40px,4vw,56px);line-height:.92}'
    + '.form__done p{margin-top:12px;font-size:16px;color:var(--ink-60)}'
    + '.form__again{margin-top:28px;display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 4px;border:0;background:none;font:inherit;font-size:11.5px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--ink);cursor:pointer;text-decoration:underline;text-decoration-color:rgba(31,23,18,.25);text-underline-offset:6px;text-decoration-thickness:1.5px;transition:text-decoration-color .3s}'
    + '.form__again:hover{text-decoration-color:var(--orange)}'
    + '@keyframes fdIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}@keyframes fdPop{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:none}}'
    + '@media (prefers-reduced-motion:reduce){.form__done,.form__done>svg{animation:none!important}}';
  document.head.append(st);

  const showDone = form => {
    let d = form.querySelector('.form__done');
    if (!d) {
      d = document.createElement('div'); d.className = 'form__done'; d.setAttribute('role', 'status'); d.setAttribute('data-notr', '');
      d.innerHTML = '<svg aria-hidden="true"><use href="#check"/></svg><b></b><p></p><button class="form__again" type="button"></button>';
      d.querySelector('.form__again').addEventListener('click', () => {
        form.classList.remove('done', 'sent'); form.style.minHeight = '';
        const first = form.querySelector('input:not([name=botcheck])'); if (first) first.focus({ preventScroll: true });
      });
      form.append(d);
    }
    const t = T[lang()];
    d.querySelector('b').textContent = t.thanks; d.querySelector('p').textContent = t.next; d.querySelector('.form__again').textContent = t.again;
    if (!form.classList.contains('done')) {
      const wide = matchMedia('(min-width:900px)').matches;   // side by side: keep the card's height so the section doesn't jump
      form.style.minHeight = (wide ? form.offsetHeight : Math.min(form.offsetHeight, 520)) + 'px';
      form.classList.add('sent', 'done');
      if (!wide) { const r = form.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) form.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    }
  };
  document.addEventListener('silva:lang', () => document.querySelectorAll('.form.done').forEach(showDone));

  window.silvaSend = async form => {
    const go = form.querySelector('.form__go'), label = go.querySelector('.btn__t'), was = label.textContent;
    let err = form.querySelector('.form__err');
    if (!err) { err = document.createElement('p'); err.className = 'form__err'; err.setAttribute('role', 'alert'); err.setAttribute('data-notr', ''); form.querySelector('.form__ok').before(err); }
    form.classList.remove('failed'); form.classList.add('busy'); label.textContent = T[lang()].sending;
    const v = n => (form.elements[n] && form.elements[n].value || '').trim();
    const sel = n => { const s = form.elements[n]; return s && s.selectedIndex > 0 ? s.options[s.selectedIndex].text : 'Not given'; };
    const page = document.title.split('|')[0].trim();
    const body = {
      access_key: KEY,
      subject: `New case review request from ${v('name')}`,
      from_name: 'Silva Injury Law website',
      Name: v('name'),
      Phone: v('phone'),
      email: v('email'),
      'Type of case': sel('type'),
      'When it happened': sel('when'),
      Message: v('msg'),
      'SMS consent': form.elements.sms && form.elements.sms.checked ? 'Yes' : 'No',
      Language: lang() === 'es' ? 'Spanish' : 'English',
      'Sent from': `${page} (${location.origin}${location.pathname})`,
      botcheck: form.elements.botcheck ? form.elements.botcheck.checked : false
    };
    try {
      const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.success) throw new Error(j.message || r.status);
      showDone(form);
      form.reset(); const c = form.querySelector('#count'); if (c) c.textContent = '0';
    } catch (e) {
      err.textContent = T[lang()].err; form.classList.add('failed');
    } finally {
      form.classList.remove('busy'); label.textContent = was;
    }
  };
})();
