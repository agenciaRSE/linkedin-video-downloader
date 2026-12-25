# Descargar vídeos de LinkedIn

Extensión de Chrome (Manifest V3, sin dependencias) que pone un botón de descarga sobre cada vídeo de LinkedIn.
Baja el MP4 original, con el audio incluido: no graba ni recodifica, así que no hay desfase.

## Instalar

1. `chrome://extensions` → activar **Modo de desarrollador**.
2. **Cargar descomprimida** → carpeta `extension/`.
3. Recargar las pestañas de LinkedIn abiertas.

Tras cambiar el código: botón de recargar de la extensión y recargar LinkedIn.

## Cómo funciona

- `page.js` (contexto de la página): lee las URL de los MP4 en los datos del reproductor. Con sesión, en las props de
  React (`playerParams.playlist[0].sources`); en páginas públicas, en el atributo `data-sources`.
- `content.js`: pone el botón y compone el nombre del archivo (autor y primera frase).
- `background.js`: elige el MP4 que más pesa (la mejor calidad) y lo descarga.

Si deja de funcionar, lo más probable es que LinkedIn haya cambiado el reproductor: mirar `page.js`.
