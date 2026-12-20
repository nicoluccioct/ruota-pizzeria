/* =====================================================================
   RUOTA · il resto della pagina
   Menu, ordine (carrello + messaggio WhatsApp), impasto, orari,
   comparse delle sezioni, scritta finale a tutta larghezza.
   ===================================================================== */
(function () {
  const C = window.RUOTA;
  const $ = (id) => document.getElementById(id);
  const euro = (n) => n.toLocaleString('it-IT', { style: 'currency', currency: 'EUR' });
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // testi semplici presi da config.js
  document.querySelectorAll('[data-k]').forEach((el) => { el.textContent = C[el.dataset.k] ?? ''; });
  if (!C.datiDiProva) document.querySelectorAll('[data-trial]').forEach((el) => el.remove());

  /* ------------------------------------------------ avviso breve in basso */
  const toastEl = $('toast');
  let toastTimer = 0;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }

  /* ------------------------------------------------ il carrello */
  const cart = []; // { nome, prezzo, q }
  const navCount = $('navCount');
  function renderCart() {
    const list = $('cartList');
    list.innerHTML = cart.map((r, i) => `
      <li>
        <span class="n">${esc(r.nome)}</span>
        <span class="q">
          <button type="button" data-i="${i}" data-d="-1" aria-label="Togli una ${esc(r.nome)}">−</button>
          ${r.q}
          <button type="button" data-i="${i}" data-d="1" aria-label="Aggiungi una ${esc(r.nome)}">+</button>
        </span>
        <span class="p">${euro(r.prezzo * r.q)}</span>
      </li>`).join('');
    const n = cart.reduce((a, r) => a + r.q, 0);
    $('cartEmpty').hidden = n > 0;
    $('cartTotal').textContent = euro(cart.reduce((a, r) => a + r.q * r.prezzo, 0));
    navCount.hidden = n === 0;
    navCount.textContent = n;
  }
  $('cartList').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-i]');
    if (!b) return;
    const r = cart[+b.dataset.i];
    r.q += +b.dataset.d;
    if (r.q <= 0) cart.splice(+b.dataset.i, 1);
    renderCart();
  });
  window.Cart = {
    add(nome, prezzo) {
      const r = cart.find((x) => x.nome === nome);
      if (r) r.q++; else cart.push({ nome, prezzo, q: 1 });
      renderCart();
      navCount.classList.remove('bump'); void navCount.offsetWidth; navCount.classList.add('bump');
      const n = cart.reduce((a, x) => a + x.q, 0);
      toast(`${nome} aggiunta · ${n} ${n === 1 ? 'pizza' : 'pizze'} nell'ordine`);
    },
  };
  renderCart();

  /* ------------------------------------------------ menu */
  $('menuList').innerHTML = C.menu.map((m, i) => `
    <li data-reveal style="--i:${i % 2}">
      <h3>${esc(m.nome)}</h3>
      <p>${esc(m.desc)}</p>
      <span class="price">${euro(m.prezzo)}</span>
      <button class="pill pill--ghost add" type="button" data-n="${i}" aria-label="Aggiungi ${esc(m.nome)} all'ordine">+</button>
    </li>`).join('');
  $('menuList').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-n]');
    if (b) { const m = C.menu[+b.dataset.n]; window.Cart.add(m.nome, m.prezzo); }
  });

  /* ------------------------------------------------ impasto */
  $('numbers').innerHTML = C.impasto.map((x, i) => `
    <div class="number" data-reveal style="--i:${i}"><b>${esc(x.numero)}<span>${esc(x.unita)}</span></b><p>${esc(x.testo)}</p></div>`).join('');

  /* ------------------------------------------------ ordine su WhatsApp */
  const form = $('orderForm'), msg = $('formMsg');
  $('timeSelect').innerHTML = C.orariRitiro.map((o) => `<option>${o}</option>`).join('');
  form.addEventListener('change', () => { $('addrField').hidden = form.modo.value !== 'Consegna a domicilio'; });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const nome = form.nome.value.trim();
    const consegna = form.modo.value === 'Consegna a domicilio';
    if (!cart.length) { msg.textContent = "Aggiungi almeno una pizza all'ordine."; return; }
    if (!nome) { msg.textContent = 'Scrivi il tuo nome.'; form.nome.focus(); return; }
    if (consegna && !form.indirizzo.value.trim()) { msg.textContent = "Scrivi l'indirizzo per la consegna."; form.indirizzo.focus(); return; }
    const righe = cart.map((r) => `- ${r.q}× ${r.nome} (${euro(r.q * r.prezzo)})`);
    const totale = euro(cart.reduce((a, r) => a + r.q * r.prezzo, 0));
    const testo = [
      `Ciao ${C.nome}! Vorrei ordinare:`, ...righe, `Totale: ${totale}`, '',
      `Nome: ${nome}`, `Come: ${form.modo.value}`,
      consegna ? `Indirizzo: ${form.indirizzo.value.trim()}` : null,
      `Orario: ${form.orario.value}`,
      form.note.value.trim() ? `Note: ${form.note.value.trim()}` : null,
    ].filter((r) => r !== null).join('\n');
    msg.textContent = 'Si apre WhatsApp con il messaggio pronto: controllalo e premi invia.';
    window.open(`https://wa.me/${C.whatsapp}?text=${encodeURIComponent(testo)}`, '_blank', 'noopener');
  });

  /* ------------------------------------------------ dove siamo */
  $('addr').textContent = C.indirizzo + (C.datiDiProva ? ' (indirizzo di prova)' : '');
  $('mapsLink').href = C.mappe;
  $('phoneLink').href = `tel:+${C.whatsapp}`;
  $('phoneLink').textContent = C.telefonoVisibile;
  $('hours').innerHTML = C.orari.map(([g, o]) => `<tr><td>${esc(g)}</td><td>${esc(o)}</td></tr>`).join('');

  /* ------------------------------------------------ scritta finale a tutta larghezza
     Misuro la parola vera e la scalo al contenitore (niente stime a occhio con vw). */
  const mark = $('wordmark');
  const fit = () => {
    const parent = mark.parentElement;
    mark.style.fontSize = '100px';
    const natural = mark.offsetWidth;
    if (natural > 0) mark.style.fontSize = `${(100 * parent.clientWidth) / natural}px`;
  };
  fit();
  document.fonts && document.fonts.ready.then(fit);
  new ResizeObserver(fit).observe(mark.parentElement);

  /* ------------------------------------------------ comparse delle sezioni (una volta sola) */
  const targets = () => document.querySelectorAll('[data-reveal]:not(.is-in)');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -10% 0px' });
    targets().forEach((el) => io.observe(el));
  } else targets().forEach((el) => el.classList.add('is-in'));
  // rete di sicurezza: se qualcosa va storto, dopo 2,5 s si vede comunque tutto
  setTimeout(() => {
    document.querySelectorAll('[data-reveal]:not(.is-in)').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight && r.bottom > 0) el.classList.add('is-in');
    });
  }, 2500);

  /* ------------------------------------------------ link interni morbidi */
  document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    const target = id === '#top' ? 0 : document.querySelector(id);
    if (target === null) return;
    e.preventDefault();
    window.Scroll.scrollTo(target);
  }));

  /* ------------------------------------------------ barra in alto: diventa piena sotto il palco */
  const nav = $('nav'), stageEl = $('stage');
  let solid = null;
  window.Scroll.onFrame(() => {
    const s = stageEl.getBoundingClientRect().bottom < 90;
    if (s !== solid) { solid = s; nav.classList.toggle('is-solid', s); }
  });

  window.Scroll.start();
})();
