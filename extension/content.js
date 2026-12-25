// Pone el botón sobre cada vídeo y pide la descarga a background.js.
(() => {
  const ICONS = {
    idle: 'M12 4v11m0 0 4.5-4.5M12 15l-4.5-4.5M5 20h14',
    busy: 'M12 4a8 8 0 1 0 8 8',
    done: 'm5 12.5 4.5 4.5L19 7.5',
    error: 'M12 6v7m0 4v.5',
  };
  const LABEL = 'Descargar vídeo';

  function getUrls(video) {
    let urls = [];
    video.addEventListener('lvd-response', (e) => { urls = JSON.parse(e.detail); }, { once: true });
    video.dispatchEvent(new CustomEvent('lvd-request'));
    return urls;
  }

  const firstLine = (el) => (el?.innerText ?? '').split('\n').map((s) => s.trim()).find(Boolean) ?? '';

  // El autor es el primer perfil enlazado dos veces (foto y nombre); así no se
  // confunde con el «A Fulano le gusta esto» de encima.
  function getAuthor(card) {
    const profiles = new Map();
    for (const a of card.querySelectorAll('a[href]')) {
      const id = new URL(a.href, location.href).pathname.match(/^\/(?:in|company|showcase|school)\/[^/]+/)?.[0];
      if (!id) continue;
      const p = profiles.get(id) ?? { links: 0, name: '' };
      p.links++;
      p.name ||= firstLine(a).split('•')[0].trim();
      profiles.set(id, p);
    }
    const named = [...profiles.values()].filter((p) => p.name);
    return (named.find((p) => p.links > 1) ?? named[0])?.name ?? '';
  }

  function getName(video) {
    const card = video.closest('[role="listitem"], [role="article"], article, .feed-shared-update-v2') ?? document.querySelector('main');
    if (!card) return '';
    const text = card.querySelector(
      '[data-testid="expandable-text-box"], [data-test-id="main-feed-activity-card__commentary"], .update-components-text'
    );
    return [getAuthor(card), firstLine(text)].filter(Boolean).join(' - ');
  }

  function setState(button, state, label = LABEL) {
    button.dataset.state = state;
    button.title = label;
    button.setAttribute('aria-label', label);
    button.querySelector('path').setAttribute('d', ICONS[state]);
    button.querySelector('span').textContent = state === 'error' ? label : '';
  }

  async function download(video, button) {
    if (button.dataset.state === 'busy') return;
    clearTimeout(button.resetTimer);
    setState(button, 'busy', 'Preparando la descarga…');
    let error;
    try {
      const urls = getUrls(video);
      if (urls.length) {
        ({ error } = await chrome.runtime.sendMessage({ urls, name: getName(video) }));
      } else {
        error = 'Este vídeo no tiene MP4 para descargar';
      }
    } catch {
      // Pasa al actualizar la extensión con la pestaña abierta.
      error = 'Recarga la página y vuelve a probar';
    }
    setState(button, error ? 'error' : 'done', error || 'Descarga iniciada');
    button.resetTimer = setTimeout(() => setState(button, 'idle'), error ? 6000 : 2500);
  }

  function place(button, host) {
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    host.append(button);
  }

  const buttons = new WeakMap();

  function addButton(video) {
    const parent = video.parentElement;
    const host = parent?.closest('[data-vjs-player], .video-js') ?? parent;
    if (!host) return;
    // El reproductor envuelve el vídeo después de cargarlo: el botón se muda con él.
    const existing = buttons.get(video);
    if (existing) {
      if (existing.parentElement !== host) place(existing, host);
      return;
    }
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'lvd-button';
    button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path/></svg><span role="status"></span>';
    setState(button, 'idle');
    // Que el clic no llegue al reproductor (pausaría el vídeo o abriría la publicación).
    for (const type of ['click', 'dblclick', 'mousedown', 'mouseup', 'pointerdown', 'pointerup', 'touchstart', 'touchend', 'keydown', 'keyup']) {
      button.addEventListener(type, (e) => e.stopPropagation(), { passive: true });
    }
    button.addEventListener('click', (e) => {
      e.preventDefault();
      download(video, button);
    });
    buttons.set(video, button);
    place(button, host);
  }

  const scan = () => document.querySelectorAll('video').forEach(addButton);

  // LinkedIn carga y recicla publicaciones al hacer scroll.
  let pending = false;
  new MutationObserver(() => {
    if (pending) return;
    pending = true;
    setTimeout(() => { pending = false; scan(); }, 300);
  }).observe(document.documentElement, { childList: true, subtree: true });
  scan();
})();
