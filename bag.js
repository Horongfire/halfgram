/* Halfgram: the bag. It weighs what is in it. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const P = { kite: ['Kite', 180, 62], husk: ['Husk', 290, 138], sail: ['Sail', 160, 164], moth: ['Moth', 240, 148] };
  let bag = [];
  try { bag = JSON.parse(localStorage.getItem('halfgram-bag') || '[]').filter((x) => P[x.id]); } catch (e) { bag = []; }
  const el = $('#bag'), btn = $('#bagBtn');
  const sum = (f) => bag.reduce((a, x) => a + f(P[x.id]) * x.q, 0);
  function render() {
    $('#bagCount').textContent = sum(() => 1);
    $('#bagEmpty').hidden = bag.length > 0;
    $('#bagList').innerHTML = bag.map((x, i) => `<li><img src="assets/${x.id}-s.webp" alt=""><span><span>${P[x.id][0]}, ${x.size}</span><br><span class="bag-meta num">${P[x.id][2]} g</span><span class="bag-qty"><button type="button" data-q="${i}" data-d="-1" aria-label="One fewer ${P[x.id][0]}">−</button><span class="num">${x.q}</span><button type="button" data-q="${i}" data-d="1" aria-label="One more ${P[x.id][0]}">+</button></span></span><span class="num">$${P[x.id][1] * x.q}</span></li>`).join('');
    $('#bagTotal').textContent = `$${sum((p) => p[1]).toLocaleString('en-US')}`; $('#bagGrams').textContent = `${sum((p) => p[2])} g`;
    try { localStorage.setItem('halfgram-bag', JSON.stringify(bag)); } catch (e) { /* private mode */ }
  }
  function open(show) {
    btn.setAttribute('aria-expanded', show);
    if (show) { el.hidden = false; requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('open'))); $('#bagClose').focus({ preventScroll: true }); }
    else { el.classList.remove('open'); setTimeout(() => { if (!el.classList.contains('open')) el.hidden = true; }, 440); btn.focus({ preventScroll: true }); }
  }
  let t; function toast(m) { const n = $('#toast'); n.textContent = m; n.classList.add('show'); clearTimeout(t); t = setTimeout(() => n.classList.remove('show'), 2200); }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-add]'), q = e.target.closest('[data-q]');
    if (a) {
      const id = a.dataset.add, size = $(`input[name="size-${id}"]:checked`)?.value || 'M', f = bag.find((x) => x.id === id && x.size === size);
      if (f) f.q++; else bag.push({ id, size, q: 1 }); render(); toast(`${P[id][0]}, size ${size}. ${P[id][2]} grams added.`);
    }
    if (q) { const x = bag[+q.dataset.q]; x.q += +q.dataset.d; if (x.q <= 0) bag.splice(+q.dataset.q, 1); render(); }
  });
  btn.addEventListener('click', () => open(!el.classList.contains('open'))); $('#bagClose').addEventListener('click', () => open(false));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && el.classList.contains('open')) open(false); });
  render();
  // once the shop arrives the bar stands on solid ground
  new IntersectionObserver(([e]) => document.documentElement.classList.toggle('past', !e.isIntersecting && e.boundingClientRect.top < 0), { rootMargin: '-72px 0px 0px 0px' }).observe($('.space'));
})();
