"""Writes the Alpha Multi brand assets: splash markup, logo pieces for the app, and the Android launcher icon.
Run once after changing the logo:  python3 tools/brand.py"""
import pathlib
root = pathlib.Path(__file__).parent.parent
MARK = "M174 50 H134 L100 100 L62 150 H34 L8 124 V76 L34 50 H62 L100 100 L138 150 H174"
G = {'A': 'M0 34 L12 0 L24 34 M5 22 H19', 'L': 'M2 0 V34 H22', 'P': 'M2 34 V0 H18 L24 6 V14 L18 20 H2', 'H': 'M2 0 V34 M22 0 V34 M2 17 H22',
     'M': 'M0 34 V0 L12 18 L24 0 V34', 'U': 'M2 0 V28 L8 34 H16 L22 28 V0', 'T': 'M0 2 H24 M12 2 V34', 'I': 'M12 0 V34'}
def word(text, adv=34, space=22):
    x, out, i = 0, [], 0
    for ch in text:
        if ch == ' ': x += space; continue
        out.append(f'<path style="--i:{i}" transform="translate({x} 0)" d="{G[ch]}"/>'); x += adv; i += 1
    return ''.join(out), x - (adv - 24)
letters, width = word('ALPHA MULTI')
defs = ('<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'
        '<linearGradient id="am-g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2de2ff"/><stop offset="1" stop-color="#8f6bff"/></linearGradient>'
        '<linearGradient id="am-gw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#eef1ff"/><stop offset="1" stop-color="#c9b8ff"/></linearGradient></defs></svg>')
# the mark: an alpha drawn as two crossing strokes, with a second player's echo behind it
mark_inner = (f'<path class="sp-left" transform="translate(12 10)" d="{MARK}" fill="none" stroke="#ff4fa3" stroke-width="20" stroke-linejoin="miter"/>'
              f'<path class="sp-right" d="{MARK}" fill="none" stroke="url(#am-g1)" stroke-width="20" stroke-linejoin="miter"/>')
splash = (defs + f'<svg id="am-mark" style="display:none">{mark_inner}</svg>'
  '<div id="splash" role="status" aria-label="Alpha Multi is opening"><div class="sp-stage"><i class="sp-ring" aria-hidden="true"></i>'
  f'<svg class="sp-logo" viewBox="-20 -14 236 228" aria-hidden="true">{mark_inner}</svg><i class="sp-sweep" aria-hidden="true"></i></div>'
  f'<svg class="sp-word" viewBox="-4 -4 {width+8} 42" aria-label="Alpha Multi">{letters}</svg>'
  '<div class="sp-bar" aria-hidden="true"><i></i></div><small class="sp-step">Starting</small></div><script>window.amStart=performance.now()</script>\n')
(root / 'src/splash.html').write_text(splash)
(root / 'src/brand.js').write_text(
  "const AM_LOGO=`<svg class=\"am-logo\" viewBox=\"-20 -14 236 228\" aria-hidden=\"true\">" + mark_inner.replace('class="sp-left" ', '').replace('class="sp-right" ', '').replace('`', '') + "</svg>`;\n"
  f"const AM_WORD=`<svg class=\"am-word\" viewBox=\"-4 -4 {width+8} 42\" role=\"img\" aria-label=\"Alpha Multi\">" + ''.join(f'<path transform="translate({0})" d=""/>' for _ in [] ) + letters.replace(' style="--i:0"','') + "</svg>`;\n")
# Android launcher icon: the mark centred in the adaptive-icon safe zone (scaled 0.36), two flat colours
S, OX, OY = 0.36, 54 - 91 * 0.36, 54 - 100 * 0.36
vec = f'''<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108">
    <group android:translateX="{OX+12*S:.2f}" android:translateY="{OY+10*S+0:.2f}" android:scaleX="{S}" android:scaleY="{S}">
        <path android:strokeColor="#FF4FA3" android:strokeWidth="20" android:strokeLineJoin="miter" android:fillColor="#00000000" android:pathData="{MARK.replace('H',' H').replace('V',' V')}" />
    </group>
    <group android:translateX="{OX:.2f}" android:translateY="{OY:.2f}" android:scaleX="{S}" android:scaleY="{S}">
        <path android:strokeColor="#2DE2FF" android:strokeWidth="20" android:strokeLineJoin="miter" android:fillColor="#00000000" android:pathData="{MARK.replace('H',' H').replace('V',' V')}" />
    </group>
</vector>
'''
(root / 'android/app/src/main/res/drawable/ic_mark.xml').write_text(vec)
(root / 'android/app/src/main/res/mipmap/ic_launcher.xml').write_text(vec.replace('<vector ', '<vector ').replace('</vector>', '</vector>'))
st = root / 'android/app/src/main/res/values/styles.xml'
st.write_text(st.read_text().replace('#07080D', '#070914'))
print('brand written; wordmark width', width)
