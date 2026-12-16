/* Gardenz — accueil */
(() => {
  const { P, CATS, inCat, card, catUrl, reveal, $, $$ } = window.GZ;

  /* ---------- Sélection à onglets ---------- */
  const grid = $('#grid'), intro = $('#shopIntro'), seeAll = $('#seeAll');
  let current = 'new';
  const render = (tab, animate = true) => {
    current = tab;
    $$('#tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === tab));
    const draw = () => {
      grid.innerHTML = P.filter(p => inCat(p, tab)).slice(0, 8).map(card).join('');
      intro.textContent = CATS[tab].text;
      seeAll.href = catUrl(tab);
      grid.classList.remove('is-swapping');
    };
    if (!animate) return draw();
    grid.classList.add('is-swapping'); setTimeout(draw, 250);
  };
  render('new', false);
  $('#tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.tab !== current) render(b.dataset.tab); });

  /* ---------- Simulateur fidélité ---------- */
  const range = $('#range');
  const tiers = [[350, 18], [200, 10], [100, 5]];
  const sim = () => {
    const v = +range.value;
    range.style.setProperty('--p', v / 4 + '%');
    $('#spend').textContent = v + ' €';
    $('#pts').textContent = v;
    $('#ptsBar').style.width = Math.min(100, v / 400 * 100) + '%';
    const reached = tiers.find(([p]) => v >= p);
    const next = [...tiers].reverse().find(([p]) => v < p);
    $('#simOut').innerHTML = reached
      ? `Tu débloques <b>${reached[1]} €</b> à déduire.${next ? ` Encore ${next[0] - v} points pour ${next[1]} €.` : ''}`
      : `Encore <b>${100 - v} points</b> avant tes 5 premiers euros.`;
  };
  range.addEventListener('input', sim); sim();

  /* ---------- Compte à rebours calendrier de l'Avent ---------- */
  const end = new Date('2026-12-24T23:59:00+01:00');
  const tick = () => {
    const d = Math.max(0, end - new Date());
    const f = n => String(n).padStart(2, '0');
    $('[data-cd="d"]').textContent = f(Math.floor(d / 864e5));
    $('[data-cd="h"]').textContent = f(Math.floor(d / 36e5) % 24);
    $('[data-cd="m"]').textContent = f(Math.floor(d / 6e4) % 60);
  };
  tick(); setInterval(tick, 30000);

  reveal();
})();
