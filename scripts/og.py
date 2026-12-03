"""Render public/og.png (1200x630) with headless Chrome. Run: python3 scripts/og.py"""
import base64, pathlib, sys
sys.path.insert(0, "src")
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent
font = root / "node_modules/@fontsource-variable/public-sans/files/public-sans-latin-wght-normal.woff2"
heights = [22, 30, 18, 26, 34, 20, 28, 24, 31, 19, 27, 23, 35, 21, 29, 25, 18, 32, 26, 22, 30, 20, 100, 24, 28, 19, 33, 23]
bars = "".join(
    f'<span style="height:{h}%;background:{"#d7263d" if h == 100 else "#c4cbd4"}"></span>' for h in heights
)
html = f"""<html><head><style>
@font-face {{ font-family: P; src: url('data:font/woff2;base64,{base64.b64encode(font.read_bytes()).decode()}') format('woff2'); font-weight: 100 900; }}
body {{ margin:0; width:1200px; height:630px; background:#f7f8fa; color:#1b2430; font-family:P; }}
.wrap {{ padding:80px 90px; }}
.name {{ font-size:34px; font-weight:600; }} .role {{ font-size:30px; color:#5b6675; margin-top:6px; }}
h1 {{ font-size:72px; line-height:1.05; letter-spacing:-0.025em; font-weight:600; margin:56px 0 0; }}
.bars {{ position:absolute; left:90px; right:90px; bottom:70px; height:80px; display:flex; align-items:flex-end; gap:8px; border-bottom:2px solid #c4cbd4; }}
.bars span {{ flex:1; border-radius:2px 2px 0 0; }}
</style></head><body><div class="wrap"><div class="name">Matthew Blake</div><div class="role">Insider threat and threat detection</div>
<h1>Most activity is normal.<br>My job is the rest.</h1></div><div class="bars">{bars}</div></body></html>"""

with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome")
    pg = b.new_page(viewport={"width": 1200, "height": 630})
    pg.set_content(html); pg.wait_for_timeout(300)
    pg.screenshot(path=str(root / "public/og.png"))
    b.close()
print("wrote public/og.png")
