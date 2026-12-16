/* Gardenz — éléments partagés : en-tête, pied de page, panier, cartes produit */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const eur = n => n.toFixed(2).replace('.', ',') + ' €';
  const P = window.GZ_PRODUCTS || [];
  const byId = Object.fromEntries(P.map(p => [p.id, p]));
  const ARROW = '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const PAY = `<span class="pay">${['cb', 'visa', 'mastercard', '3dsecure'].map(k => `<img src="assets/img/payment/${k}.svg" alt="${{ cb: 'Carte Bancaire', visa: 'Visa', mastercard: 'Mastercard', '3dsecure': '3D Secure' }[k]}" width="46" height="29">`).join('')}</span>`;

  const CATS = {
    all: { label: 'Tout le catalogue', short: 'Tout', text: "L'ensemble de la sélection Gardenz : CBD, au-delà du CBD, headshop et produits de la nature." },
    new: { label: 'Nouveautés', short: 'Nouveautés', text: "Les derniers arrivages du shop, à découvrir avant tout le monde." },
    cbd: { label: 'Univers CBD', short: 'CBD', text: "Le CBD sous toutes ses formes : fleurs Indoor, Greenhouse et Outdoor, résines, huiles et e-liquides. Tous nos produits respectent le seuil légal de 0,3 % de THC." },
    neo: { label: 'Au-delà du CBD', short: 'Néo', text: "Pour les connaisseurs : une gamme élaborée à partir d'autres molécules issues du chanvre, avec la molécule et le bulletin d'analyse affichés sur chaque fiche. Réservé aux majeurs, à ne pas consommer avant de prendre le volant." },
    head: { label: 'Headshop', short: 'Accessoires', text: "Grinders, feuilles, filtres, plateaux et vaporisateurs signés RAW, Clipper et d'autres marques de référence." },
    nature: { label: 'Produits de la nature', short: 'Nature', text: "Lion's mane, ashwagandha, damiana : des plantes et champignons choisis pour leur traçabilité, avec la même exigence que pour notre CBD." },
    promo: { label: 'Promos & déstock', short: 'Promos', text: "Fins de série et prix doux : le CBD en grand, le prix en petit." },
  };
  const inCat = (p, c) => c === 'all' ? true : c === 'new' ? p.tag === 'new' : c === 'promo' ? p.tag === 'destock' || (p.tiers && p.tiers.length > 1) : p.tab === c;
  const catUrl = c => `catalogue.html?c=${c}`;
  const prodUrl = id => `product.html?id=${encodeURIComponent(id)}`;
  const brandOf = p => {
    const m = p.name.match(/\s[-–]\s([^-–]+)$/);
    if (m) return m[1].trim();
    return (p.crumbs && p.crumbs.length ? p.crumbs[p.crumbs.length - 1] : 'Gardenz');
  };
  const cleanName = p => p.name.replace(/\s[-–]\s([^-–]+)$/, '').replace(/\s+/g, ' ');
  const fromPrice = p => (p.unit === 'g' ? p.from : p.price) ?? p.from ?? 0;

  /* ---------- Layout ---------- */
  const solid = document.body.dataset.solid === 'true';
  const header = `
  <div class="announce"><div class="announce__track">${[0, 1].map(() => `
    <span>Livraison offerte dès 49 € en point relais</span><i></i>
    <span>−20 % sur ta première commande avec la newsletter</span><i></i>
    <span>Expédition en 24 à 48 h · colis neutre</span><i></i>
    <span>Calendrier de l'Avent : une récompense par jour jusqu'au 24 décembre</span><i></i>`).join('')}
  </div></div>
  <header class="header ${solid ? 'is-solid is-static' : ''}" id="header">
    <div class="header__inner container">
      <button class="icon-btn header__burger" id="burger" aria-label="Ouvrir le menu" aria-expanded="false"><svg viewBox="0 0 24 24"><path d="M3 7h18M3 12h18M3 17h12"/></svg></button>
      <nav class="nav nav--left" aria-label="Catégories">
        <a href="${catUrl('cbd')}">CBD</a><a href="${catUrl('neo')}">Néo</a><a href="${catUrl('new')}">Nouveautés</a><a href="${catUrl('head')}">Accessoires</a><a href="${catUrl('nature')}">Nature</a>
      </nav>
      <a href="index.html" class="header__logo" aria-label="Gardenz — accueil">
        <img src="assets/img/brand/logo-light.png" alt="Gardenz" class="logo-light">
        <img src="assets/img/brand/logo-dark.png" alt="" class="logo-dark" aria-hidden="true">
      </a>
      <div class="header__actions">
        <a href="${catUrl('promo')}" class="nav-promo">Promos</a>
        <a class="icon-btn" href="${catUrl('all')}" aria-label="Rechercher dans le catalogue"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></svg></a>
        <a class="icon-btn hide-sm" href="index.html#fidelite" aria-label="Mon compte"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg></a>
        <button class="icon-btn cart-btn" id="cartOpen" aria-label="Ouvrir le panier">
          <svg viewBox="0 0 24 24"><path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8Z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg>
          <span class="cart-count" id="cartCount">0</span>
        </button>
      </div>
    </div>
  </header>
  <div class="mnav" id="mnav" hidden><nav>
    <a href="${catUrl('cbd')}">CBD</a><a href="${catUrl('neo')}">Au-delà du CBD</a><a href="${catUrl('new')}">Nouveautés</a><a href="${catUrl('head')}">Accessoires</a><a href="${catUrl('nature')}">Nature</a>
    <a href="${catUrl('promo')}" class="is-promo">Promos</a><a href="index.html#fidelite">Fidélité</a><a href="index.html#boutiques">Nos boutiques</a>
  </nav></div>`;

  const footer = `
  <footer class="footer">
    <div class="container">
      <div class="footer__top">
        <div class="footer__brand"><img src="assets/img/brand/logo-light.png" alt="Gardenz"><p>Ton CBD shop depuis 2019. Une boutique en ligne et deux magasins à Paris.</p></div>
        <div class="footer__cols">
          <div><h4>Boutique</h4><a href="${catUrl('cbd')}">Univers CBD</a><a href="${catUrl('neo')}">Au-delà du CBD</a><a href="${catUrl('new')}">Nouveautés</a><a href="${catUrl('head')}">Accessoires</a><a href="${catUrl('nature')}">Nature</a></div>
          <div><h4>Gardenz</h4><a href="index.html#boutiques">Le concept</a><a href="index.html#boutiques">Nos boutiques</a><a href="index.html#fidelite">Fidélité</a><a href="#">Le blog</a><a href="https://wearz.gardenz.fr/">Wearz</a></div>
          <div><h4>Aide</h4><a href="#">Livraison & retours</a><a href="#">Contact</a><a href="#">CGV</a><a href="#">Mentions légales</a><a href="#">Cookies</a></div>
          <div><h4>Boutiques</h4><p>2 rue d'Alexandrie<br>75002 Paris</p><p>21 bis rue Albert Thomas<br>75010 Paris</p></div>
        </div>
      </div>
      <div class="footer__legal">
        <p><strong>Informations importantes :</strong> produits réservés aux personnes majeures. Le CBD n'est pas un médicament et ne remplace pas un avis médical. Déconseillé aux femmes enceintes ou allaitantes. En cas de traitement médicamenteux, demande conseil à un médecin ou à un pharmacien.</p>
        <div class="footer__pay"><span>Paiement sécurisé</span>${PAY}<img src="assets/img/payment/up2pay.svg" alt="Up2Pay" width="73" height="29"></div>
        <p class="footer__copy">© 2026 Gardenz · Maquette</p>
      </div>
    </div>
    <div class="footer__mega" aria-hidden="true">Gardenz</div>
  </footer>
  <div class="overlay" id="overlay" hidden></div>
  <aside class="drawer" id="drawer" aria-label="Panier" aria-hidden="true">
    <div class="drawer__head"><h3>Ton weed bag</h3><button class="icon-btn" id="cartClose" aria-label="Fermer le panier"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
    <div class="ship"><p id="shipText"></p><div class="ship__bar"><i id="shipBar"></i><span style="left:62%">Relais 49 €</span><span style="left:100%">Domicile 79 €</span></div></div>
    <div class="drawer__items" id="cartItems"></div>
    <div class="drawer__foot">
      <div class="drawer__total"><span>Total</span><strong id="cartTotal">0,00 €</strong></div>
      <a class="btn btn--lime btn--block" href="checkout.html" id="checkoutBtn">Commander ${ARROW}</a>
      <div class="drawer__pay">${PAY}</div>
      <p class="drawer__note">Paiement 100 % sécurisé par carte bancaire · Colis neutre</p>
    </div>
  </aside>
  <div class="toast" id="toast" role="status" aria-live="polite"></div>`;

  const agegate = `
  <div class="agegate" id="agegate" role="dialog" aria-modal="true" aria-labelledby="agegate-title" hidden>
    <div class="agegate__card">
      <img src="assets/img/brand/logo-light.png" alt="Gardenz" class="agegate__logo">
      <p class="eyebrow">Accès réservé</p>
      <h2 id="agegate-title" class="agegate__title">As-tu 18 ans <em>ou plus</em> ?</h2>
      <p class="agegate__text">Les produits Gardenz sont exclusivement réservés aux personnes majeures.</p>
      <div class="agegate__actions"><button class="btn btn--light" data-age="yes">Oui, je suis majeur</button><a class="btn btn--ghost-light" href="https://www.service-public.fr/">Non, je suis mineur</a></div>
    </div>
  </div>`;

  $('#gz-header').outerHTML = agegate + header;
  $('#gz-footer').outerHTML = footer;

  /* ---------- Age gate ---------- */
  const gate = $('#agegate');
  if (!sessionStorage.getItem('gz-age')) { gate.hidden = false; document.body.classList.add('is-locked'); }
  $('[data-age="yes"]').addEventListener('click', () => {
    sessionStorage.setItem('gz-age', '1');
    gate.style.transition = 'opacity .6s'; gate.style.opacity = 0;
    setTimeout(() => { gate.hidden = true; document.body.classList.remove('is-locked'); }, 600);
  });

  /* ---------- Header ---------- */
  const hd = $('#header');
  const onScroll = () => { if (!solid) hd.classList.toggle('is-solid', scrollY > 40 || !mnav.hidden); };
  const burger = $('#burger'), mnav = $('#mnav');
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const toggleMenu = (open = mnav.hidden) => {
    mnav.hidden = !open; burger.setAttribute('aria-expanded', open);
    onScroll(); document.body.classList.toggle('is-locked', open);
  };
  burger.addEventListener('click', () => toggleMenu());

  /* ---------- Toast ---------- */
  let tt;
  const toast = msg => { const t = $('#toast'); t.textContent = msg; t.classList.add('is-on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('is-on'), 2200); };

  /* ---------- Cart (persisté) ---------- */
  // ligne : { key, id, qty (nombre de lots), size (taille du lot), price (prix du lot) }
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem('gz-cart') || '[]').filter(l => byId[l.id]); } catch { cart = []; }
  const save = () => { try { localStorage.setItem('gz-cart', JSON.stringify(cart)); } catch {} };
  const drawer = $('#drawer'), overlay = $('#overlay');
  const openCart = (open = true) => {
    drawer.classList.toggle('is-open', open); drawer.setAttribute('aria-hidden', !open);
    overlay.hidden = !open; document.body.classList.toggle('is-locked', open);
  };
  $('#cartOpen').addEventListener('click', () => openCart());
  $('#cartClose').addEventListener('click', () => openCart(false));
  overlay.addEventListener('click', () => openCart(false));
  addEventListener('keydown', e => { if (e.key === 'Escape') { openCart(false); if (!mnav.hidden) toggleMenu(false); } });

  const sizeLabel = (p, size) => !p.tiers ? '' : p.unit === 'g' ? `${size} g` : `Lot de ${size}`;
  function add(id, size = 1, price, qty = 1) {
    const p = byId[id]; if (!p) return;
    if (price == null) { const t = p.tiers && p.tiers.find(t => t[0] === size); price = t ? t[1] : p.price; }
    const key = `${id}|${size}`;
    const line = cart.find(l => l.key === key);
    line ? line.qty += qty : cart.push({ key, id, size, price, qty });
    save(); renderCart(); toast(`${cleanName(p)} ajouté au panier`);
    const c = $('#cartCount'); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump');
  }
  function renderCart() {
    let total = 0, count = 0;
    const rows = cart.map((l, i) => {
      const p = byId[l.id]; total += l.price * l.qty; count += l.qty;
      return `<div class="citem"><a href="${prodUrl(p.id)}"><img src="${p.img}" alt=""></a><div><p class="citem__name">${cleanName(p)}</p>
        ${l.size > 1 || p.tiers ? `<p class="citem__opt">${sizeLabel(p, l.size)}</p>` : ''}
        <div class="qty"><button data-q="${i}" data-d="-1" aria-label="Retirer un">−</button><span>${l.qty}</span><button data-q="${i}" data-d="1" aria-label="Ajouter un">+</button></div></div>
        <span class="citem__price">${eur(l.price * l.qty)}</span></div>`;
    });
    $('#cartItems').innerHTML = rows.length ? rows.join('') : `<div class="drawer__empty"><strong>Ton weed bag est vide</strong>Ajoute tes produits préférés pour commencer.<br><br><a class="link-arrow" href="${catUrl('all')}">Voir le catalogue ${ARROW}</a></div>`;
    $('#cartCount').textContent = count;
    $('#cartTotal').textContent = eur(total);
    $('#shipBar').style.width = Math.min(100, total / 79 * 100) + '%';
    $('#shipText').innerHTML = total >= 79 ? '<b>Livraison offerte</b> à domicile ✓'
      : total >= 49 ? `Relais offert ✓ · plus que <b>${eur(79 - total)}</b> pour le domicile`
      : `Plus que <b>${eur(49 - total)}</b> pour la livraison offerte en relais`;
    document.dispatchEvent(new CustomEvent('gz:cart', { detail: { total, count } }));
  }
  $('#cartItems').addEventListener('click', e => {
    const b = e.target.closest('[data-q]'); if (!b) return;
    const l = cart[+b.dataset.q]; l.qty += +b.dataset.d;
    if (l.qty <= 0) cart.splice(+b.dataset.q, 1);
    save(); renderCart();
  });
  addEventListener('storage', e => { if (e.key === 'gz-cart') { try { cart = JSON.parse(e.newValue || '[]'); } catch {} renderCart(); } });
  renderCart();

  /* ---------- Favoris ---------- */
  let favs; try { favs = new Set(JSON.parse(localStorage.getItem('gz-favs') || '[]')); } catch { favs = new Set(); }
  const toggleFav = id => {
    favs.has(id) ? favs.delete(id) : favs.add(id);
    try { localStorage.setItem('gz-favs', JSON.stringify([...favs])); } catch {}
    toast(favs.has(id) ? 'Ajouté à tes favoris' : 'Retiré de tes favoris');
    return favs.has(id);
  };

  /* ---------- Carte produit ---------- */
  const BADGES = { new: ['badge--new', 'Nouveau'], top: ['badge--top', 'Top vente'], destock: ['badge--promo', 'Déstock'] };
  const card = p => {
    const b = BADGES[p.tag];
    const deal = p.tiers && p.tiers.length > 1 && p.unit === 'u' ? `<span class="badge badge--promo">Dès ${p.tiers[1][0]} : −${Math.round((1 - p.tiers[1][1] / (p.tiers[1][0] * p.tiers[0][1])) * 100)} %</span>` : '';
    const unit = p.tiers && p.unit === 'g' ? '<small class="per">/g</small>' : '';
    return `<article class="pcard">
      <div class="pcard__wrap">
      <a class="pcard__media" href="${prodUrl(p.id)}" aria-label="${cleanName(p)}">
        <img src="${p.img}" alt="${cleanName(p)}" loading="lazy">
        ${p.gallery && p.gallery[1] ? `<img class="pcard__alt" src="${p.gallery[1]}" alt="" loading="lazy">` : ''}
        <span class="pcard__badges">${b ? `<span class="badge ${b[0]}">${b[1]}</span>` : ''}${deal}</span>
      </a>
      <button class="pcard__fav ${favs.has(p.id) ? 'is-on' : ''}" data-fav="${p.id}" aria-label="Ajouter ${cleanName(p)} aux favoris"><svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg></button>
      <button class="pcard__add" data-add="${p.id}"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg><span>Ajouter au panier</span></button>
      </div>
      <a class="pcard__info" href="${prodUrl(p.id)}">
        <span class="pcard__brand">${brandOf(p)}</span>
        <h3 class="pcard__name">${cleanName(p)}</h3>
        <span class="pcard__row"><span class="pcard__price">${p.unit === 'g' ? '<small>dès</small>' : ''}${eur(fromPrice(p))}${unit}</span>
        ${p.aromas && p.aromas.length ? `<span class="pcard__aroma">${p.aromas.slice(0, 2).join(' · ')}</span>` : ''}</span>
      </a>
    </article>`;
  };
  // délégation globale : ajout rapide / favoris
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-add]');
    if (a) { e.preventDefault(); const p = byId[a.dataset.add]; return add(p.id, p.tiers ? p.tiers[0][0] : 1); }
    const f = e.target.closest('[data-fav]');
    if (f) { e.preventDefault(); f.classList.toggle('is-on', toggleFav(f.dataset.fav)); }
  });

  /* ---------- Reveal ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: .12 });
  const reveal = (root = document) => $$('.reveal:not(.is-in)', root).forEach((el, i) => { el.style.transitionDelay = (i % 4) * 80 + 'ms'; io.observe(el); });
  reveal();

  const getCart = () => cart.map(l => ({ ...l, p: byId[l.id] }));
  const clearCart = () => { cart = []; save(); renderCart(); };
  window.GZ = { PAY, getCart, clearCart, sizeLabel, P, byId, CATS, inCat, catUrl, prodUrl, brandOf, cleanName, fromPrice, eur, card, add, toast, reveal, $, $$, ARROW };
})();
