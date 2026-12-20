"""Builds index.html, a single self-contained file, and the copy the Android app ships."""
import pathlib
import re

root = pathlib.Path(__file__).parent
read = lambda p: (root / p).read_text(encoding="utf-8")
PARTS = ["tune", "chess3d", "ludo3d", "mafia3d", "arena", "arena-art", "arena-ui", "net", "voice", "pool", "pool-ui", "art", "brand", "shell", "blaze-data", "sfx-data", "blaze", "character", "heroes", "account", "social", "wallet", "update", "notify", "home", "city"]

page = read("src/base.html")
three = read("vendor/three.min.js")
assert "</script" not in three and page.count("<script>") == 1
page = page.replace("<script>", "<script>" + three + '</script>\n<script id="main">')
# the opening screen goes in front of the scripts so it can be drawn while they load
assert page.count("<!--splash-->") == 1
splash = read("src/splash.html")
page = page.replace("<!--splash-->", "")
first = page.index("<script>")
page = page[:first] + splash + page[first:]
end = page.rindex("</script>")
page = page[:end] + "".join(read(f"src/{name}.js") for name in PARTS) + page[end:]
page = page.replace("</style>", read("src/fonts.css") + read("src/style.css") + read("src/theme.css") + "</style>", 1)
head = '<!doctype html>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
(root / "index.html").write_text(head + page, encoding="utf-8")

# The app starts without waiting on any web request, so it drops the web fonts.
assets = root / "android/app/src/main/assets"
assets.mkdir(parents=True, exist_ok=True)
offline = re.sub(r'<link rel="stylesheet" href="https://fonts\.googleapis\.com[^>]*>\n?', "", head + page)
(assets / "index.html").write_text(offline, encoding="utf-8")
print("built", len(offline))
