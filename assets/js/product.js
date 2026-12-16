/* Gardenz — fiche produit */
(() => {
  const { P, byId, CATS, catUrl, prodUrl, brandOf, cleanName, fromPrice, eur, card, add, toast, reveal, PAY, $, $$ } = window.GZ;
  const id = new URLSearchParams(location.search).get('id');
  const p = byId[id] || P.find(x => x.id === 'miyazaki-frozen') || P[0];
  const name = cleanName(p), brand = brandOf(p);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  document.title = `${name} — Gardenz`;
  const desc = document.querySelector('meta[name="description"]');
  if (p.desc) desc.content = p.desc;

  /* ---------- Fil d'Ariane ---------- */
  const cat = CATS[p.tab];
  $('#crumbs').innerHTML = `<a href="index.html">Accueil</a><span>/</span><a href="${catUrl(p.tab)}">${cat.label}</a>${p.crumbs && p.crumbs.length > 1 ? `<span>/</span><a href="${catUrl(p.tab)}&s=${encodeURIComponent(p.crumbs[p.crumbs.length - 1])}">${esc(p.crumbs[p.crumbs.length - 1])}</a>` : ''}<span>/</span><b>${esc(name)}</b>`;

  /* ---------- Galerie ---------- */
  const gal = p.gallery && p.gallery.length ? p.gallery : [p.img];
  const badge = { new: ['badge--new', 'Nouveau'], top: ['badge--top', 'Top vente'], destock: ['badge--promo', 'Déstock'] }[p.tag];
  $('#galleryMain').innerHTML = `<div class="gallery__track" id="track">${gal.map((src, i) => `<figure class="gallery__slide"><img src="${src}" alt="${esc(name)} — vue ${i + 1}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}></figure>`).join('')}</div>
    ${badge ? `<span class="badge ${badge[0]} gallery__badge">${badge[1]}</span>` : ''}
    ${gal.length > 1 ? `<div class="gallery__dots">${gal.map((_, i) => `<i class="${i ? '' : 'is-on'}"></i>`).join('')}</div>` : ''}`;
  $('#galleryThumbs').innerHTML = gal.length > 1 ? gal.map((src, i) => `<button class="${i ? '' : 'is-on'}" data-i="${i}" aria-label="Voir la photo ${i + 1}"><img src="${src}" alt=""></button>`).join('') : '';
  const track = $('#track');
  const go = i => track.scrollTo({ left: i * track.clientWidth, behavior: 'smooth' });
  $('#galleryThumbs').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) go(+b.dataset.i); });
  track.addEventListener('scroll', () => {
    const i = Math.round(track.scrollLeft / track.clientWidth);
    $$('#galleryThumbs button').forEach((b, k) => b.classList.toggle('is-on', k === i));
    $$('.gallery__dots i').forEach((d, k) => d.classList.toggle('is-on', k === i));
  }, { passive: true });
  // zoom au survol
  $$('.gallery__slide').forEach(f => {
    f.addEventListener('mousemove', e => { const r = f.getBoundingClientRect(); f.style.setProperty('--x', ((e.clientX - r.left) / r.width * 100) + '%'); f.style.setProperty('--y', ((e.clientY - r.top) / r.height * 100) + '%'); f.classList.add('is-zoom'); });
    f.addEventListener('mouseleave', () => f.classList.remove('is-zoom'));
  });

  /* ---------- Bloc achat ---------- */
  $('#pEyebrow').textContent = [brand, p.crumbs && p.crumbs[p.crumbs.length - 1]].filter((v, i, a) => v && a.indexOf(v) === i).join(' · ');
  $('#pTitle').textContent = name;
  $('#pSub').textContent = p.subtitle || p.desc || '';
  $('#pAromas').innerHTML = (p.aromas || []).map(a => `<span class="chip">${esc(a)}</span>`).join('');

  const isG = p.unit === 'g';
  const tiers = p.tiers && p.tiers.length > 1 ? p.tiers : null;
  let sel = tiers ? (tiers.find(t => t[0] === (isG ? 5 : 1)) || tiers[0]) : [1, p.price];
  let qty = 1;
  const base = tiers ? tiers[0][1] / tiers[0][0] : p.price;

  if (tiers) {
    $('#pTiers').innerHTML = tiers.map(([q, pr]) => {
      const off = Math.round((1 - (pr / q) / base) * 100);
      return `<button type="button" role="radio" class="tier" data-q="${q}" aria-checked="false">
        ${off >= 5 ? `<span class="tier__off">−${off} %</span>` : ''}
        <b>${isG ? `${q}<small>g</small>` : `×${q}`}</b>
        <span class="tier__price">${eur(pr)}</span>
        <span class="tier__unit">${eur(pr / q)}${isG ? '/g' : '/u'}</span>
      </button>`;
    }).join('');
    $('#pTiers').addEventListener('click', e => { const b = e.target.closest('.tier'); if (!b) return; sel = tiers.find(t => t[0] === +b.dataset.q); update(); });
  } else $('#pTiers').remove();

  const update = () => {
    $$('.tier').forEach(b => b.setAttribute('aria-checked', +b.dataset.q === sel[0]));
    const total = sel[1] * qty;
    $('#pPrice').textContent = eur(tiers ? sel[1] : p.price);
    $('#pUnit').textContent = tiers ? `${isG ? `${sel[0]} g` : `lot de ${sel[0]}`} · soit ${eur(sel[1] / sel[0])}${isG ? '/g' : ' l’unité'}` : 'TTC';
    $('#atcPrice').textContent = eur(total);
    $('#qtyVal').textContent = qty;
    $('#mbarPrice').textContent = eur(total);
    const left = 49 - total;
    $('#pShip').innerHTML = left > 0
      ? `<i style="--w:${Math.min(100, total / 49 * 100)}%"></i><span>Plus que <b>${eur(left)}</b> pour la livraison offerte en relais</span>`
      : `<i style="--w:100%"></i><span><b>Livraison offerte</b> en point relais avec cet article ✓</span>`;
  };
  $('#qtyMinus').addEventListener('click', () => { qty = Math.max(1, qty - 1); update(); });
  $('#qtyPlus').addEventListener('click', () => { qty = Math.min(20, qty + 1); update(); });
  const buy = () => add(p.id, sel[0], sel[1], qty);
  $('#atc').addEventListener('click', buy);
  $('#mbarBtn').addEventListener('click', buy);
  $('#mbarName').textContent = name;

  let fav; try { fav = new Set(JSON.parse(localStorage.getItem('gz-favs') || '[]')); } catch { fav = new Set(); }
  $('#pFav').classList.toggle('is-on', fav.has(p.id));
  $('#pFav').dataset.fav = p.id;

  $('#pPay').innerHTML = `${PAY}<img src="assets/img/payment/up2pay.svg" alt="Up2Pay" width="73" height="29">`;
  $('#pLegal').textContent = p.tab === 'neo'
    ? 'Réservé aux personnes majeures. Ne pas consommer avant de prendre le volant. Déconseillé aux femmes enceintes ou allaitantes.'
    : 'Réservé aux personnes majeures. Ce produit n’est pas un médicament.';
  update();

  /* ---------- Fiche technique ---------- */
  const specs = (p.specs || []).filter(([k, v]) => k && v);
  if (specs.length) $('#pSpecs').innerHTML = specs.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
  else $('#specsBand').remove();

  /* ---------- Description ---------- */
  $('#pLead').textContent = p.subtitle || p.desc || '';
  const body = p.body || [];
  if (body.length) {
    let html = '', list = false, skip = false;
    const seenH = new Set(), norm = t => t.toLowerCase().replace(/[^a-zà-ÿ]/g, '');
    body.forEach(([t, c]) => {
      if (t === 'h2') { skip = seenH.has(norm(c.split(':')[0])); seenH.add(norm(c.split(':')[0])); }
      if (skip) return;
      if (t === 'li' && !list) { html += '<ul class="checks">'; list = true; }
      if (t !== 'li' && list) { html += '</ul>'; list = false; }
      html += t === 'h2' ? `<h2>${esc(c)}</h2>` : t === 'li' ? `<li>${esc(c)}</li>` : `<p>${esc(c)}</p>`;
    });
    if (list) html += '</ul>';
    $('#pBody').innerHTML = html;
  } else if (p.desc) {
    $('#pBody').innerHTML = `<h2>${esc(name)}</h2><p>${esc(p.desc)}</p>`;
  } else $('#storySection').remove();

  /* ---------- FAQ ---------- */
  const faq = p.faq || [];
  if (faq.length) $('#pFaq').innerHTML = faq.map(([q, a], i) => `<details ${i ? '' : 'open'}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('');
  else $('#faqSection').remove();

  /* ---------- Produits liés ---------- */
  const same = P.filter(x => x.id !== p.id && x.tab === p.tab);
  const sub = p.crumbs && p.crumbs[p.crumbs.length - 1];
  same.sort((a, b) => (b.crumbs?.includes(sub) ? 1 : 0) - (a.crumbs?.includes(sub) ? 1 : 0));
  $('#related').innerHTML = same.slice(0, 4).map(card).join('');
  $('#relatedAll').href = catUrl(p.tab);

  /* ---------- Barre mobile ---------- */
  const mbar = $('#mbar');
  new IntersectionObserver(([e]) => mbar.classList.toggle('is-on', !e.isIntersecting && e.boundingClientRect.top < 0)).observe($('#atc'));

  reveal();
})();
