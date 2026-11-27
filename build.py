"""Builds index.html, a single self-contained file, from src/ and vendor/."""
import pathlib

root = pathlib.Path(__file__).parent
read = lambda p: (root / p).read_text(encoding="utf-8")

page = read("src/base.html")
three = read("vendor/three.min.js")
assert "</script" not in three and page.count("<script>") == 1
page = page.replace("<script>", "<script>" + three + '</script>\n<script id="main">')
end = page.rindex("</script>")
page = page[:end] + read("src/chess3d.js") + read("src/ludo3d.js") + read("src/shell.js") + page[end:]
page = page.replace("</style>", read("src/style.css") + "</style>", 1)
head = '<!doctype html>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
(root / "index.html").write_text(head + page, encoding="utf-8")
