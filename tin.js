// The tin at the top of the page. It follows the game's real rules: each piece merges with the match beside or
// below it, and this layout is arranged so that one crumb sets off all ten merges and ends in a teapot.
{
  const START = { 1: [10, 4, 5, 6], 2: [7, 3, 2, 1], 3: [8, 9] };
  const box = document.getElementById('pieces'), button = document.getElementById('drop'), caption = document.getElementById('caption');
  const ask = caption.textContent, calm = matchMedia('(prefers-reduced-motion: reduce)');
  const wait = ms => new Promise(done => setTimeout(done, ms));
  let cols, busy = false, finished = false;

  const picture = (piece, t) => { piece.t = t; piece.el.querySelector('img').src = `art/biscuit-${t}.svg`; };
  const place = () => cols.forEach((col, c) => col.forEach((p, r) => { p.el.style.setProperty('--c', c); p.el.style.setProperty('--r', r); }));
  function make(t) {
    const el = document.createElement('span'), img = new Image(64, 64);
    el.className = 'piece'; img.alt = ''; el.append(img); box.append(el);
    const piece = { el }; picture(piece, t);
    return piece;
  }
  function reset() {
    box.textContent = '';
    cols = [0, 1, 2, 3, 4].map(c => (START[c] || []).map(make));
    place();
    finished = false; button.textContent = 'Drop the crumb'; caption.textContent = ask;
  }
  async function run() {
    const still = calm.matches, crumb = make(1);
    crumb.el.style.setProperty('--c', 2); crumb.el.style.setProperty('--r', 5.6);
    crumb.el.getBoundingClientRect(); // Start above the tin, so the drop is seen.
    cols[2].push(crumb); place();
    if (!still) await wait(320);
    while (crumb.t < 11) {
      const from = cols.find(col => col.some(p => p !== crumb && p.t === crumb.t));
      const eaten = from.find(p => p !== crumb && p.t === crumb.t);
      const home = cols.findIndex(col => col.includes(crumb));
      eaten.el.style.setProperty('--c', home); eaten.el.style.setProperty('--r', cols[home].indexOf(crumb));
      eaten.el.classList.add('gone');
      from.splice(from.indexOf(eaten), 1);
      picture(crumb, crumb.t + 1); place();
      if (!still) { crumb.el.classList.add('pop'); await wait(360); crumb.el.classList.remove('pop'); }
      eaten.el.remove();
    }
    crumb.el.classList.add('finale');
    finished = true; button.textContent = 'Fill the tin again'; caption.textContent = 'Ten merges later, your crumb is a teapot. Time for a proper brew!';
  }
  button.addEventListener('click', async () => {
    if (busy) return;
    if (finished) return reset();
    busy = true; button.setAttribute('aria-disabled', 'true');
    await run();
    busy = false; button.removeAttribute('aria-disabled');
  });
  for (let t = 1; t <= 11; t++) new Image().src = `art/biscuit-${t}.svg`;
  reset(); button.hidden = false;
}
