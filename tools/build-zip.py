"""Empaqueta extension/ en dist/linkedin-video-downloader-<version>.zip y comprueba manifest e idiomas."""
import json
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "extension"
NAME = "linkedin-video-downloader"

manifest = json.loads((SRC / "manifest.json").read_text("utf-8"))
used = list(manifest["icons"].values()) + [manifest["background"]["service_worker"]]
for script in manifest["content_scripts"]:
    used += script.get("js", []) + script.get("css", [])
missing = [f for f in used if not (SRC / f).is_file()]
assert not missing, f"Faltan archivos del manifest: {missing}"

locales = {p.parent.name: set(json.loads(p.read_text("utf-8"))) for p in SRC.glob("_locales/*/messages.json")}
assert len({frozenset(keys) for keys in locales.values()}) == 1, "Los idiomas no tienen las mismas claves"

out = ROOT / "dist" / f"{NAME}-{manifest['version']}.zip"
out.parent.mkdir(exist_ok=True)
with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
    for path in sorted(SRC.rglob("*")):
        if path.is_file():
            z.write(path, f"{NAME}/{path.relative_to(SRC).as_posix()}")
print(out)
