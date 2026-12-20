/* =====================================================================
   RUOTA · il palco dell'Etna
   ---------------------------------------------------------------------
   Il "momento dello scroll": mentre scorri passa la serata (18:30 → 22:30).
   Ogni pizza sorge da dietro l'Etna alla sua ora, resta su mentre la
   scheda racconta cosa c'è sopra, poi attraversa il cielo e tramonta a
   sinistra mentre sorge la successiva. Il cielo si scurisce, le finestre
   di Adrano si accendono, la lava brilla di più. Alla fine la terra sale
   e copre la scena: si passa al menu senza stacchi.

   Tutti i tempi sono "finestre" di avanzamento (p da 0 a 1) qui sotto.
   ===================================================================== */
(function () {
  const C = window.RUOTA;
  const { clamp, lerp, range, easeOutCubic, easeInQuad } = window.Scroll.math;
  const reduced = window.Scroll.reduced;
  const $ = (id) => document.getElementById(id);

  const stage = $('stage');
  if (!stage) return;

  /* ---------------------------------------------------------------
     Finestre di avanzamento
     0.000–0.070  il titolo "Ruota" sfuma e sale
     S[i]         inizio della pizza i:
       S+0.00–0.09  sorge da dietro il vulcano
       S+0.07–0.12  compaiono racconto e scheda
       S+0.18–0.22  racconto e scheda spariscono
       S+0.18–0.27  la pizza attraversa il cielo e tramonta a sinistra
     0.940–1.000  la terra sale e copre tutto (passaggio al menu)
     --------------------------------------------------------------- */
  const S = [0.06, 0.28, 0.5, 0.72];
  const RISE = 0.09, EXIT_A = 0.18, EXIT_B = 0.27, END = 0.94;

  /* La serata: a certi punti dello scroll corrispondono un'ora e dei colori.
     Tra un punto e l'altro i valori si mescolano. */
  const EVENING = [
    { p: 0.00, min: 18 * 60 + 30, sky: ['#1b1638', '#3b2448', '#5a2c3c', '#6e3438'], far: '#4a3150', mid: '#30203a', stars: 1.0, lava: 0.45 },
    { p: 0.15, min: 19 * 60,      sky: ['#3a4a8a', '#c86a6a', '#ffb070', '#ffd29a'], far: '#55385a', mid: '#38253f', stars: 0.0, lava: 0.5 },
    { p: 0.37, min: 20 * 60,      sky: ['#2e3470', '#9a4f6e', '#e08a6a', '#f0a878'], far: '#4b3254', mid: '#30213a', stars: 0.15, lava: 0.62 },
    { p: 0.59, min: 21 * 60,      sky: ['#201c4e', '#5e3462', '#9c4f62', '#b8606a'], far: '#3a2a48', mid: '#271c32', stars: 0.5, lava: 0.8 },
    { p: 0.81, min: 22 * 60,      sky: ['#0e0f2a', '#2a1f45', '#43284a', '#4f2c48'], far: '#2a1f3a', mid: '#1d1528', stars: 0.9, lava: 1.0 },
    { p: 1.00, min: 22 * 60 + 30, sky: ['#0b0c22', '#231a3b', '#382242', '#422540'], far: '#251b34', mid: '#1a1325', stars: 1.0, lava: 1.0 },
  ];

  /* Dove volano gli ingredienti attorno alla pizza (in "diametri di pizza").
     depth: quanto si muovono in fretta (più alto = più vicino a te). */
  const SLOTS = [
    { x: -0.80, y: -0.20, s: 0.26, depth: 1.6, rot: -24 },
    { x: 0.78, y: -0.30, s: 0.17, depth: 0.6, rot: 30 },
    { x: 0.66, y: 0.40, s: 0.30, depth: 2.2, rot: 12 },
  ];

  /* ------------------------------------------------ costruzione del DOM */
  const suns = $('suns'), floatersBox = $('floaters'), steps = $('steps');
  const sunEls = C.palco.map((z, i) => {
    const el = document.createElement('div');
    el.className = 'sun';
    const img = document.createElement('img');
    img.alt = `Pizza ${z.nome} vista dall'alto`;
    img.decoding = 'async';
    img.sizes = '(max-width: 860px) 62vw, 38vw';
    const set = `img/pizze/${z.id}-720.webp 720w, img/pizze/${z.id}.webp 1200w`;
    if (i === 0) { img.fetchPriority = 'high'; img.srcset = set; img.src = `img/pizze/${z.id}.webp`; }
    else { img.dataset.srcset = set; img.dataset.src = `img/pizze/${z.id}.webp`; }
    el.appendChild(img);
    suns.appendChild(el);
    return el;
  });
  // Le altre tre pizze si scaricano dopo che la pagina è pronta, per non rallentare l'apertura.
  const loadRest = () => suns.querySelectorAll('img[data-src]').forEach((img) => { img.srcset = img.dataset.srcset; img.src = img.dataset.src; delete img.dataset.src; });
  if (document.readyState === 'complete') setTimeout(loadRest, 300); else addEventListener('load', () => setTimeout(loadRest, 300));

  const floaterEls = C.palco.map((z) => z.volanti.slice(0, SLOTS.length).map((name, k) => {
    const img = document.createElement('img');
    img.className = 'floater';
    img.src = `img/ingredienti/${name}.webp`;
    img.alt = '';
    img.decoding = 'async';
    img.loading = 'lazy';
    if (SLOTS[k].depth < 1) img.style.filter = 'blur(1.2px) drop-shadow(0 8px 10px rgba(20,6,14,.3))';
    floatersBox.appendChild(img);
    return img;
  }));

  C.palco.forEach((z, i) => {
    const li = document.createElement('li');
    li.innerHTML = `<button type="button" aria-label="Vai alla pizza ${z.nome}">${z.ora} ${z.nome}<span class="bar"><i></i></span></button>`;
    li.querySelector('button').addEventListener('click', () => {
      const y = stage.offsetTop + (S[i] + 0.14) * (stage.offsetHeight - innerHeight);
      window.Scroll.scrollTo(y);
    });
    steps.appendChild(li);
  });
  const stepLis = [...steps.children], stepBars = stepLis.map((li) => li.querySelector('.bar i'));

  const sky = $('sky'), stars = $('stars'), hero = $('hero'), hint = $('hint');
  const far = $('far'), mid = $('mid'), near = $('near'), pin = $('pin');
  const story = $('story'), card = $('card'), clock = $('clock'), hud = pin.querySelector('.hud');
  const windows = [...$('windows').children];
  const euro = (n) => n.toLocaleString('it-IT', { style: 'currency', currency: 'EUR' });

  /* ------------------------------------------------ scheda e racconto */
  let current = -1;
  function showPizza(i) {
    if (i === current) return;
    current = i;
    const z = C.palco[i];
    $('storyNum').textContent = `N° 0${i + 1} di 0${C.palco.length} · sorge alle ${z.ora}`;
    $('storyTitle').innerHTML = z.titolo;
    $('storyText').textContent = z.testo;
    $('cardNum').textContent = `La pizza delle ${z.ora}`;
    $('cardName').textContent = z.nome;
    $('cardIng').innerHTML = z.ingredienti.map(([a, b]) => `<li><span>${a}</span><span>${b}</span></li>`).join('');
    $('cardPrice').innerHTML = `${euro(z.prezzo)}${C.datiDiProva ? '<small>prezzo di prova</small>' : ''}`;
    stepLis.forEach((li, k) => li.classList.toggle('on', k === i));
  }
  $('cardAdd').addEventListener('click', () => {
    const z = C.palco[Math.max(0, current)];
    window.Cart && window.Cart.add(z.nome, z.prezzo);
  });
  showPizza(0);

  /* ------------------------------------------------ aiuti per i colori */
  const hex = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, k) => Math.round(lerp(v, B[k], t))).join(',')})`; };
  function evening(p) {
    let k = 0;
    while (k < EVENING.length - 2 && p > EVENING[k + 1].p) k++;
    const a = EVENING[k], b = EVENING[k + 1], t = range(p, a.p, b.p);
    return {
      min: lerp(a.min, b.min, t),
      sky: a.sky.map((c, j) => mix(c, b.sky[j], t)),
      far: mix(a.far, b.far, t), mid: mix(a.mid, b.mid, t),
      stars: lerp(a.stars, b.stars, t), lava: lerp(a.lava, b.lava, t),
    };
  }

  /* ------------------------------------------------ un fotogramma */
  let lastWin = -1;
  function render(p) {
    // 1) leggo le misure (niente letture dopo le scritture)
    const W = innerWidth, H = innerHeight, mobile = W < 860;
    const d = mobile ? Math.min(W * 0.62, H * 0.34) : Math.min(W * 0.38, H * 0.46);
    const base = mobile ? H * 0.08 : 0;             // sul telefono il paesaggio sta un po' più in basso
    const cx = W / 2, cy = mobile ? H * 0.34 : H * 0.32;
    const startY = H * 0.74;                         // sotto la cima: nascosta dietro l'Etna
    // tramonta verso sinistra restando sotto la barra in alto
    const exitX = mobile ? -d * 0.35 : -d * 0.25, exitY = mobile ? cy - H * 0.04 : cy - H * 0.12;
    const end = easeOutCubic(range(p, END, 1));

    // 2) scrivo
    pin.style.setProperty('--d', `${d}px`);

    // la serata
    const ev = evening(p);
    sky.style.background = `linear-gradient(180deg, ${ev.sky[0]} 0%, ${ev.sky[1]} 52%, ${ev.sky[2]} 78%, ${ev.sky[3]} 100%)`;
    stars.style.opacity = ev.stars.toFixed(3);
    pin.style.setProperty('--far', ev.far);
    pin.style.setProperty('--mid', ev.mid);
    pin.style.setProperty('--lava-o', ev.lava.toFixed(3));
    const m = Math.round(ev.min);
    clock.textContent = `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    const lit = Math.round(3 + range(p, 0.15, 0.85) * (windows.length - 3));
    if (lit !== lastWin) { lastWin = lit; windows.forEach((w, k) => w.classList.toggle('on', k < lit)); }

    // il titolo sfuma e sale; l'invito a scorrere sparisce
    const h = range(p, 0.015, 0.07);
    hero.style.opacity = (1 - h).toFixed(3);
    hero.style.transform = `translate3d(0, ${-h * 70}px, 0)`;
    hint.style.setProperty('--hint', (1 - range(p, 0, 0.03)).toFixed(3));
    hud.style.opacity = (1 - range(p, END - 0.02, END + 0.03)).toFixed(3);

    // il paesaggio: il vicino si muove più del lontano; alla fine la terra sale
    far.style.transform = `translate3d(0, ${base + p * H * 0.02 - end * H * 0.15}px, 0)`;
    mid.style.transform = `translate3d(0, ${base + p * H * 0.04 - end * H * 0.35}px, 0)`;
    near.style.transform = `translate3d(0, ${base + p * H * 0.06 - end * H * 1.05}px, 0)`;

    // le pizze
    let focus = 0;
    C.palco.forEach((z, i) => {
      const s = S[i], last = i === C.palco.length - 1;
      if (p >= s + 0.06) focus = i;
      const rise = easeOutCubic(range(p, s, s + RISE));
      const ex = last ? 0 : easeInQuad(range(p, s + EXIT_A, s + EXIT_B));
      let x = cx, y = lerp(startY, cy, rise), sc = 1, op = p >= s ? 1 : 0;
      if (ex > 0) {
        x = lerp(cx, exitX, ex);
        y = cy - Math.sin(ex * Math.PI / 2) * (cy - exitY);
        sc = 1 - ex * 0.45;
        op = 1 - range(ex, 0.55, 1);
      }
      if (last) y -= end * H * 0.12;
      const rot = reduced ? 0 : (p - s) * 560 + i * 47;
      const el = sunEls[i];
      el.style.opacity = op.toFixed(3);
      el.style.transform = `translate3d(${x - d / 2}px, ${y - d / 2}px, 0) rotate(${rot}deg) scale(${sc})`;

      // gli ingredienti che le girano intorno
      const fin = easeOutCubic(range(p, s + 0.05, s + 0.13));
      const fout = last ? range(p, END, END + 0.05) : range(p, s + 0.17, s + 0.23);
      const local = p - s;
      // mentre la pizza tramonta, gli ingredienti non la seguono: escono di lato dal punto in cui erano
      const bx = ex > 0 ? cx : x, by = ex > 0 ? (last ? y : cy) : y;
      floaterEls[i].forEach((f, k) => {
        const sl = SLOTS[k];
        const spread = mobile ? 0.82 : 1;
        const px = bx + sl.x * d * spread * (0.55 + 0.45 * fin) + Math.sign(sl.x) * fout * W * 0.35;
        const drift = reduced ? 0 : Math.min(local, 0.2) * H * 0.16 * sl.depth;   // salgono piano, mai fino alla barra in alto
        const py = by + sl.y * d * (0.55 + 0.45 * fin) - drift - fout * H * 0.04;
        const size = sl.s * d;
        const r = reduced ? sl.rot : sl.rot + local * 240 * sl.depth;
        f.style.width = `${size}px`;
        f.style.opacity = (fin * (1 - fout) ** 2).toFixed(3);
        f.style.transform = `translate3d(${px - size / 2}px, ${py - size / 2}px, 0) rotate(${r}deg) scale(${0.6 + 0.4 * fin})`;
      });

      // barre in basso
      const stepEnd = last ? END : S[i + 1];
      stepBars[i].style.transform = `scaleX(${range(p, s, stepEnd).toFixed(3)})`;
    });

    // racconto e scheda della pizza a fuoco
    showPizza(focus);
    const s = S[focus], last = focus === C.palco.length - 1;
    const tin = easeOutCubic(range(p, s + 0.07, s + 0.12));
    const tout = last ? range(p, END - 0.03, END + 0.005) : range(p, s + EXIT_A, s + 0.22);
    const vis = tin * (1 - tout);
    story.style.opacity = card.style.opacity = vis.toFixed(3);
    story.style.transform = `translate3d(0, ${(1 - tin) * 18 - tout * 18}px, 0)`;
    card.style.transform = `translate3d(0, ${(1 - tin) * 24 - tout * 18}px, 0)`;
    const hidden = vis < 0.05;
    card.style.pointerEvents = hidden ? 'none' : '';
    card.toggleAttribute('inert', hidden);
  }

  window.Scroll.drive(stage, render);
})();
