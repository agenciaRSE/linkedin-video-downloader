// Se ejecuta en el contexto de la página: es el único sitio desde el que se ven
// los datos del reproductor. Responde a content.js con las URL de los MP4.
(() => {
  const isMp4 = (s) =>
    s && typeof s.src === 'string' && s.src.startsWith('https://') && (!s.type || s.type.startsWith('video/mp4'));

  // Reproductor actual (React + video.js): las fuentes están en las props,
  // incluso antes de darle al play.
  function fromReact(video) {
    for (const el of [video, video.closest('[data-vjs-player]')]) {
      const key = el && Object.keys(el).find((k) => k.startsWith('__reactFiber'));
      let fiber = key && el[key];
      for (let i = 0; fiber && i < 40; i++, fiber = fiber.return) {
        const playlist = fiber.memoizedProps?.playerParams?.playlist;
        if (playlist) return playlist[0]?.sources ?? [];
      }
    }
    return [];
  }

  function fromPlayer(video) {
    const player = video.player ?? video.closest('[data-vjs-player]')?.player;
    return player?.currentSources?.() ?? [];
  }

  // Páginas públicas (sin sesión): las fuentes van en un atributo.
  function fromAttribute(video) {
    const raw = video.closest('[data-sources]')?.getAttribute('data-sources');
    return raw ? JSON.parse(raw) : [];
  }

  const fromElement = (video) => [{ src: video.currentSrc || video.src }];

  document.addEventListener('lvd-request', (event) => {
    const video = event.target;
    let urls = [];
    for (const read of [fromReact, fromPlayer, fromAttribute, fromElement]) {
      try {
        urls = read(video).filter(isMp4).map((s) => s.src);
      } catch {
        urls = [];
      }
      if (urls.length) break;
    }
    video.dispatchEvent(new CustomEvent('lvd-response', { detail: JSON.stringify([...new Set(urls)]) }));
  }, true);
})();
