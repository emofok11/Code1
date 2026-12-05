"""Stamp the browser build and produce the self-contained offline game."""
import base64
import hashlib
import json
import re
from pathlib import Path


DIST = Path(__file__).resolve().parents[1] / "dist"
OFFLINE = DIST.parent.parent / "赛博山海经-雷泽废墟.html"
CSS_URL = re.compile(r"url\(([\w.-]+\.(?:png|webp))(?:\?rev=[a-f0-9]+)?\)")
STYLE = re.compile(r'<link rel="stylesheet" href="([\w.-]+\.css)(?:\?rev=[a-f0-9]+)?">')
SCRIPT = re.compile(r'<script src="([\w.-]+\.js)(?:\?rev=[a-f0-9]+)?"></script>')
META = re.compile(r'<meta name="game-build" content="[a-f0-9]+">')


def publish(path, content):
    pending = path.with_suffix(path.suffix + ".pending")
    pending.write_text(content, encoding="utf-8", newline="\n")
    pending.replace(path)


def package():
    images = {p.name: p.read_bytes() for p in sorted(DIST.iterdir()) if p.suffix in (".png", ".webp", ".bank")}
    image_ids = {name: hashlib.sha256(data).hexdigest()[:12] for name, data in images.items()}
    html_path = DIST / "index.html"
    template = META.sub("", html_path.read_text(encoding="utf-8"))
    # Normalize the entry page before hashing, so reruns produce the same URLs.
    template = STYLE.sub(r'<link rel="stylesheet" href="\1">', template)
    template = SCRIPT.sub(r'<script src="\1"></script>', template)
    digest = hashlib.sha256(template.encode())
    styles = {}
    for path in sorted(DIST.iterdir()):
        if path.suffix == ".css":
            source = path.read_text(encoding="utf-8")
            css = CSS_URL.sub(lambda m: f"url({m[1]}?rev={image_ids[m[1]]})", source)
            if css != source:
                publish(path, css)
            styles[path.name] = css
        if path.suffix in (".js", ".css", ".webp", ".png", ".bank"):
            digest.update(path.name.encode() + b"\0" + hashlib.sha256(path.read_bytes()).digest())
    rev = digest.hexdigest()[:12]
    template = template.replace("</title>", f'</title><meta name="game-build" content="{rev}">', 1)
    online = STYLE.sub(lambda m: f'<link rel="stylesheet" href="{m[1]}?rev={rev}">', template)
    online = SCRIPT.sub(lambda m: f'<script src="{m[1]}?rev={rev}"></script>', online)
    variables = {}

    def embed_image(match):
        name = match[1]
        key = "--local-" + Path(name).stem
        variables[key] = name
        return f"var({key})"

    offline = STYLE.sub(lambda m: "<style>" + CSS_URL.sub(embed_image, styles[m[1]]) + "</style>", template)
    art = {name: "data:" + ("application/octet-stream" if name.endswith(".bank") else "image/" + Path(name).suffix[1:]) +
                 ";base64," + base64.b64encode(data).decode()
           for name, data in images.items()}
    setup = ("<script>const offlineArt=" + json.dumps(art, separators=(",", ":")) +
             ";for(const [v,n] of Object.entries(" + json.dumps(variables) +
             "))document.documentElement.style.setProperty(v,'url('+offlineArt[n]+')');</script>")
    def embed_script(match):
        code = (DIST / match[1]).read_text(encoding="utf-8")
        if "</script" in code.lower():
            raise ValueError(f"Cannot embed {match[1]} directly")
        return "<script>" + code + "</script>"

    offline = SCRIPT.sub(embed_script, offline)
    publish(OFFLINE, offline.replace("</title>", "</title>" + setup, 1))
    publish(html_path, online)
    print(f"Build {rev} with {len(art)} assets")


if __name__ == "__main__":
    package()
