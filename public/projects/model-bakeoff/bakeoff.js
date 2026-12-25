// The site's content security policy blocks inline style attributes, so the page keeps them as data-style and applies them here.
  document.querySelectorAll('[data-style]').forEach(e => { e.style.cssText = e.dataset.style; });

{
  // Left and right walk through one entry; up and down keep the view and change the entry.
  const viewer = document.getElementById('viewer');
  const stage = viewer.querySelector('.stage');
  const caption = viewer.querySelector('p');
  const peers = viewer.querySelector('.peers');
  const all = [...document.querySelectorAll('.pic')];
  let now = null;

  const inEntry = p => all.filter(o => o.dataset.group === p.dataset.group && o.dataset.letter === p.dataset.letter);
  const sameView = p => all.filter(o => o.dataset.group === p.dataset.group && o.dataset.view === p.dataset.view);

  const fit = () => {
    const frame = stage.firstElementChild;
    if (!frame) return;
    const ratio = +now.dataset.ratio;
    const width = Math.min(stage.clientWidth, stage.clientHeight * ratio);
    frame.style.width = width + 'px';
    frame.style.height = width / ratio + 'px';
  };

  const show = p => {
    now = p;
    const [across, x, y] = (p.dataset.cell || '1,0,0').split(',').map(Number);
    const frame = document.createElement('div');
    const img = new Image();
    frame.className = 'frame';
    img.src = p.dataset.src;
    img.alt = p.dataset.cap;
    img.style.cssText = `width:${across * 100}%;left:${-x * 100}%;top:${-y * 100}%`;
    frame.append(img);
    stage.replaceChildren(frame);
    caption.textContent = p.dataset.cap;
    peers.replaceChildren(...sameView(p).map(o => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = o.dataset.name || o.dataset.letter;
      if (o === p) b.setAttribute('aria-current', 'true');
      b.onclick = () => show(o);
      return b;
    }));
    if (!viewer.open) viewer.showModal();
    fit();
  };

  const step = (list, by) => show(list[(list.indexOf(now) + by + list.length) % list.length]);
  const go = {
    left: () => step(inEntry(now), -1),
    right: () => step(inEntry(now), 1),
    up: () => step(sameView(now), -1),
    down: () => step(sameView(now), 1),
    close: () => viewer.close(),
  };

  document.addEventListener('click', e => {
    const pic = e.target.closest('.pic');
    const see = e.target.closest('.see');
    const button = e.target.closest('[data-go]');
    if (pic) show(pic);
    if (see) {
      const [group, letter, view] = see.dataset.open.split('|');
      const found = all.find(o => o.dataset.group === group && o.dataset.letter === letter && o.dataset.view === view);
      if (found) show(found);
    }
    if (button) go[button.dataset.go]();
    if (e.target === stage) viewer.close();
  });
  viewer.addEventListener('keydown', e => {
    const move = go[{ ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }[e.key]];
    if (move) { e.preventDefault(); move(); }
  });
  viewer.addEventListener('close', () => { stage.replaceChildren(); now.focus(); });
  addEventListener('resize', () => viewer.open && fit());

  let from = null;
  stage.addEventListener('touchstart', e => { from = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  stage.addEventListener('touchend', e => {
    const moved = from === null ? 0 : e.changedTouches[0].clientX - from;
    if (Math.abs(moved) > 50) go[moved > 0 ? 'left' : 'right']();
  });
}
