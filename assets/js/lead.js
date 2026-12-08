/* Consultation form: sends each request to the firm's inbox through Web3Forms */
(() => {
  const KEY = '5c86f356-4598-4ef4-bfc8-7b0559f831ca';
  const T = {
    en: { sending: 'Sending…', err: 'Sorry, your request did not go through. Please try again, or call us at 209-600-0874.' },
    es: { sending: 'Enviando…', err: 'Lo sentimos, su solicitud no se envió. Inténtelo de nuevo o llámenos al 209-600-0874.' }
  };
  const lang = () => (window.silvaLang ? window.silvaLang() : 'en');
  const st = document.createElement('style');
  st.textContent = '.form__err{display:none;padding:14px 16px;border-radius:10px;background:#fbe4dc;color:#7a2512;font-weight:600}.form.failed .form__err{display:block}.form.busy .form__go{opacity:.6;pointer-events:none}';
  document.head.append(st);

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
      form.classList.add('sent');
      form.reset(); const c = form.querySelector('#count'); if (c) c.textContent = '0';
    } catch (e) {
      err.textContent = T[lang()].err; form.classList.add('failed');
    } finally {
      form.classList.remove('busy'); label.textContent = was;
    }
  };
})();
