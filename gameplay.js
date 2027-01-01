(() => {
  const ids = {
    'sudoku-jade': 'Sudoku', 'prism-relay': 'PrismRelay', numberfusion: 'NumberFusion',
    'sayi-bulmaca': 'SayiBulmaca', 'coast-traffic': 'TrafficEscape', 'project-bastion': 'TowerDefense',
    mivora: 'TileMatchThree', pulika: 'Nonogram', purrchime: 'Purrchime', crownora: 'QueensPuzzle',
    pofinest: 'SaveTheHamster', 'ay-rotasi': 'BlockPuzzle', chromareef: 'WaterSort',
    loopwing: 'RopeUntangle', tikkanat: 'ScrewPuzzle', 'veylo-hexflow': 'HexaSort',
    trivo: 'TripleGoodsSort', tivoko: 'SumDuel', atkivo: 'NumberSums', tilkoza: 'SecretGrid',
    kipiko: 'Kipiko', koylino: 'Koylino', tenshore: 'Tenshore'
  };
  const lang = document.documentElement.lang === 'tr' ? 'tr' : 'en';
  const tr = lang === 'tr';
  const label = tr ? 'Oynanışı izle' : 'Watch gameplay';
  const path = /^catalog\/(?:pilot|videos)\/(?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.(mp4|jpg)$/;

  function watch(clip, name) {
    const dialog = document.createElement('dialog');
    dialog.className = 'gameplay-dialog';
    dialog.setAttribute('aria-label', name + ' · ' + label);
    const bar = document.createElement('div');
    const title = document.createElement('b');
    title.textContent = name;
    const close = document.createElement('button');
    close.type = 'button';
    close.textContent = '×';
    close.setAttribute('aria-label', tr ? 'Kapat' : 'Close');
    close.onclick = () => dialog.close();
    bar.append(title, close);
    const video = document.createElement('video');
    video.controls = true;
    video.playsInline = true;
    video.muted = true;
    video.poster = '/' + clip.poster;
    video.setAttribute('aria-label', name + ' · ' + label);
    video.onerror = () => {
      const note = document.createElement('p');
      note.setAttribute('role', 'status');
      note.textContent = tr ? 'Video şu anda oynatılamıyor.' : 'Video is currently unavailable.';
      video.replaceWith(note);
    };
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });
    dialog.onclose = () => {
      video.onerror = null;
      video.pause();
      video.removeAttribute('src');
      video.load();
      dialog.remove();
    };
    dialog.append(bar, video);
    document.body.append(dialog);
    dialog.showModal();
    video.src = '/' + clip.video;
    video.play().catch(() => {}); // Native controls remain available if playback is blocked.
  }

  async function load() {
    if (!window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal) return;
    const response = await fetch('/catalog/videos-v1.json', {cache:'no-cache', redirect:'error'});
    if (!response.ok) return;
    const bytes = await response.arrayBuffer();
    if (bytes.byteLength > 65536) return;
    const data = JSON.parse(new TextDecoder().decode(bytes));
    if (data?.version !== 1 || !Array.isArray(data.videos) || data.videos.length > 64) return;
    for (const slot of document.querySelectorAll('[data-game]')) {
      const id = ids[slot.dataset.game];
      const matches = data.videos.filter(row => row?.gameId === id);
      const clip = matches.length === 1 && matches[0]?.[lang];
      if (!id || !clip || typeof clip.video !== 'string' || typeof clip.poster !== 'string' ||
          path.exec(clip.video)?.[1] !== 'mp4' || path.exec(clip.poster)?.[1] !== 'jpg') continue;
      const card = slot.closest('.game, .copy');
      const name = card?.querySelector('h1,h2')?.textContent.replace('↗','').trim();
      const anchor = card?.querySelector('.actions, .download');
      if (!name || !anchor) continue;
      const button = document.createElement('button');
      button.className = 'watch-gameplay';
      button.type = 'button';
      button.textContent = label;
      button.setAttribute('aria-label', label + ' · ' + name);
      button.setAttribute('aria-haspopup', 'dialog');
      const img = document.createElement('img');
      img.alt = '';
      img.loading = 'lazy';
      img.src = '/' + clip.poster;
      img.onerror = () => button.remove();
      button.append(img);
      button.onclick = () => watch(clip, name);
      anchor.before(button);
    }
  }
  load().catch(() => {}); // Video is optional. Keep the game directory usable offline.
})();
