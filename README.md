<div align="center">

<img src="docs/banner.png" width="100%" alt="Video Downloader for LinkedIn. One click, the original video. A LinkedIn-style post with a round download button on the video">

<br><br>

[![Download](https://img.shields.io/badge/Download-latest_version-0A66C2?style=for-the-badge&logo=googlechrome&logoColor=white)](https://github.com/agenciaRSE/linkedin-video-downloader/releases/latest)
[![Manifest V3](https://img.shields.io/badge/Manifest-V3-34A853?style=for-the-badge)](extension/manifest.json)
[![No dependencies](https://img.shields.io/badge/dependencies-0-f0527a?style=for-the-badge)](extension)
[![License: MIT](https://img.shields.io/badge/license-MIT-a855f7?style=for-the-badge)](LICENSE)

**Save any LinkedIn video as MP4, with the audio in sync.**<br>
No daily limit, no account, no watermark, nothing uploaded.

[Install](#-install) · [How it works](#-how-it-works) · [FAQ](#-faq) · [Español](#-en-español) · [Website](https://agenciarse.com/en/browser-extensions/linkedin-video-downloader/)

<br>

<img src="docs/demo.gif" width="640" alt="Demo: click the round button on the video, it spins, turns into a green tick and the MP4 is saved with the author's name and the first line of the post">

</div>

## 🎯 Why another downloader?

We were using one that allowed a couple of videos a day and saved them with the audio out of step. Its files turned out to be **recordings of the player**, re-encoded in the browser and renamed to `.mp4`.

LinkedIn already serves a complete MP4 of its videos, picture and sound together. This extension simply downloads that file.

| | Recording the player | **This extension** |
|---|:---:|:---:|
| Audio and video in sync | Can drift | ✅ Same as the original |
| Quality | Re-encoded | ✅ Best MP4 LinkedIn offers |
| Time needed | As long as the video | ✅ As long as the download |
| Daily limit | Depends | ✅ None |

## ✨ Features

- 🖱️ **One button on each video**, in the feed, search, company pages and single posts.
- 🏆 **Best quality, chosen for you.** It compares the MP4 versions LinkedIn offers and takes the best one.
- 🏷️ **Files you can find later:** `Author - First line of the post.mp4`.
- 🔓 **Public posts too**, without signing in.
- 🪶 **Tiny.** Three short scripts, no dependencies, no build step.
- 🔒 **Private.** No analytics, no server. See [PRIVACY.md](PRIVACY.md).
- 🌍 English and Spanish.

## 🚀 Install

1. Download the ZIP from the [latest release](https://github.com/agenciaRSE/linkedin-video-downloader/releases/latest) and unzip it somewhere permanent.
2. Open `chrome://extensions` and turn on **Developer mode** (top right).
3. Click **Load unpacked** and pick the `linkedin-video-downloader` folder.
4. Reload any LinkedIn tab you had open.

It needs Chrome 111 or later. To update, replace the folder with the new version and click the reload icon in `chrome://extensions`.

## 🧩 How it works

```mermaid
flowchart LR
    A["🖱️ Button<br><b>content.js</b>"] -->|which video?| B["🔎 Player data<br><b>page.js</b>"]
    B -->|MP4 addresses| A
    A --> C["🏆 Picks the best<br><b>background.js</b>"]
    C --> D["💾 Chrome<br>downloads"]
```

- [`page.js`](extension/page.js) runs in the page and reads the MP4 addresses from LinkedIn's own player.
- [`content.js`](extension/content.js) adds the button and builds the file name.
- [`background.js`](extension/background.js) picks the largest file and hands it to Chrome.

| Permission | What for |
|---|---|
| `linkedin.com` | Show the button and find the video |
| `licdn.com` | Check the size of each version on LinkedIn's media servers |
| `downloads` | Save the file |

## ❓ FAQ

**The button says there is no MP4.** LinkedIn does not offer a complete file for that video. It may happen with some live streams.

**It stopped working.** LinkedIn has probably changed its player. [Open an issue](https://github.com/agenciaRSE/linkedin-video-downloader/issues) with the link to a public post.

**Can I download any video?** Technically, those you can already watch. Legally, the video still belongs to its author: download your own, or those you have permission to use, and check LinkedIn's terms.

## 🛠️ Development

```sh
python tools/build-zip.py       # checks the manifest and languages, and builds dist/*.zip
node docs/src/render.cjs        # redraws the images (needs playwright-core and ffmpeg)
```

Issues and pull requests are welcome.

## 🇪🇸 En español

**Guarda los vídeos de LinkedIn en MP4, con el audio en su sitio.** Sin límite diario, sin cuenta y sin subir nada a ningún servidor.

Usábamos una extensión que dejaba bajar un par de vídeos al día y los guardaba con el audio desfasado, porque los grababa mientras se reproducían. LinkedIn ya sirve un MP4 completo, con imagen y sonido juntos: esta extensión descarga ese archivo.

**Instalación:**

1. Baja el ZIP de la [última versión](https://github.com/agenciaRSE/linkedin-video-downloader/releases/latest) y descomprímelo en una carpeta que no vayas a borrar.
2. Abre `chrome://extensions` y activa el **Modo de desarrollador**, arriba a la derecha.
3. Pulsa **Cargar descomprimida** y elige la carpeta `linkedin-video-downloader`.
4. Recarga las pestañas de LinkedIn que tengas abiertas.

Los vídeos son de sus autores: descarga los tuyos o los que tengas permiso para usar. Más información en [agenciarse.com](https://agenciarse.com/extensiones-navegador/linkedin-video-downloader/).

## 📄 License

[MIT](LICENSE). Made by [AGENCIA RSE](https://agenciarse.com).

<sub>Independent project, not affiliated with or endorsed by LinkedIn. LinkedIn is a trademark of LinkedIn Corporation.</sub>
