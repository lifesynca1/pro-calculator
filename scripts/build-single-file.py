#!/usr/bin/env python3
"""Builds ProCalculator.html: the whole app in ONE file (all tools switch inside the page). For previews/offline use."""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); W = os.path.join(ROOT, 'web')
html = open(os.path.join(W, 'index.html'), encoding='utf-8').read()
css = open(os.path.join(W, 'assets', 'app.css'), encoding='utf-8').read()
js = open(os.path.join(W, 'assets', 'app.js'), encoding='utf-8').read()
a = "if(PAGE==='calc')setExpr(v);else{try{sessionStorage.setItem('pc_expr',v)}catch(e){}location.href='index.html'}"
assert a in js
js = js.replace(a, "setExpr(v);document.querySelector('.tabs a[data-t=calc]').click()", 1)
js += """
/* single-file edition: switch tools inside the page */
document.querySelectorAll('.tabs a').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();
 document.querySelectorAll('.tabs a').forEach(x=>{x.classList.toggle('on',x===a);if(x===a)x.setAttribute('aria-current','page');else x.removeAttribute('aria-current')});
 document.querySelectorAll('.pane').forEach(p=>p.classList.toggle('on',p.id==='p-'+a.dataset.t));delete document.body.dataset.tool;
 const m=document.querySelector('main');if(m)m.scrollTop=0;}));
"""

# --- make every link work inside the single file: tool links switch tabs, Privacy/Terms open in a sheet ---
def doc_body(name):
    t = open(os.path.join(W, name), encoding='utf-8').read()
    i = t.index('<div class="seo-in">') + len('<div class="seo-in">')
    j = t.index('<div class="seo-foot">')
    return t[i:j]
sheet = ('<template id="tpl-privacy">' + doc_body('privacy.html') + '</template><template id="tpl-terms">' + doc_body('terms.html') + '</template>'
         '<div class="sheet" id="docsheet"><div class="about" style="text-align:left;max-width:560px"><button class="ib x" id="docclose" aria-label="Close">'
         '<svg class="i" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="docsheet" id="doccontent"></div></div></div>')
html = html.replace('<script src="assets/app.js"></script>', sheet + '\n<script src="assets/app.js"></script>', 1)
css += """
.docsheet h1{font-size:24px;margin:6px 0 4px;letter-spacing:-.4px}.docsheet h2{font-size:17px;text-transform:none;letter-spacing:0;color:var(--tx);margin:20px 0 8px}
.docsheet p,.docsheet li{color:var(--mut);font-size:14.5px;line-height:1.65}.docsheet a{color:var(--acc)}.docsheet .updated{font-size:12.5px;color:var(--mut);margin-bottom:10px}
"""
import json
LANDMAP = {}
for _f in [l.strip() for l in open(os.path.join(ROOT, 'scripts', 'landing-files.txt')) if l.strip()]:
    _h = open(os.path.join(W, _f), encoding='utf-8').read()
    _m = re.search(r'<body data-page="(\w+)"(?: data-preset=\'(.*?)\')?(?: data-tool="(\w+)")?>', _h)
    LANDMAP[_f] = [_m.group(1), json.loads(_m.group(2)) if _m.group(2) else None, _m.group(3) or '']
js += 'const LAND=' + json.dumps(LANDMAP, ensure_ascii=False) + ';\n'
js += """
const LINKS={'index.html':'calc','programmer-calculator.html':'prog','unit-converter.html':'conv','calculator-tools.html':'tools','scan-and-solve.html':'scan'};
document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||a.closest('.tabs'))return;const h=a.getAttribute('href');
 if(LAND[h]){e.preventDefault();const L=LAND[h],t=document.querySelector('.tabs a[data-t='+L[0]+']');if(t)t.click();if(L[2])document.body.dataset.tool=L[2];else delete document.body.dataset.tool;applyPreset(L[1]);window.scrollTo({top:0,behavior:'smooth'})}
 else if(LINKS[h]){e.preventDefault();const t=document.querySelector('.tabs a[data-t='+LINKS[h]+']');if(t)t.click();window.scrollTo({top:0,behavior:'smooth'})}
 else if(h==='privacy.html'||h==='terms.html'){e.preventDefault();const tp=document.getElementById('tpl-'+h.replace('.html',''));document.getElementById('doccontent').replaceChildren(tp.content.cloneNode(true));document.getElementById('docsheet').classList.add('on')}});
document.getElementById('docclose').onclick=()=>document.getElementById('docsheet').classList.remove('on');
document.getElementById('docsheet').onclick=e=>{if(e.target.id==='docsheet')e.target.classList.remove('on')};
"""
html = html.replace('<link rel="stylesheet" href="assets/app.css">', '<style>\n' + css + '\n</style>')
html = html.replace('<script src="assets/app.js"></script>', '<script>\n' + js + '\n</script>')
html = re.sub(r'<link rel="(manifest|apple-touch-icon)"[^>]*>', '', html)
html = html.replace('__SITE_URL__', '')
html = html.replace('<meta name="theme-color"', '<meta name="claude:search" content="Pro Calculator: scientific and standard calculator, programmer mode, unit and currency converter, finance and date tools, and a scan-and-solve camera for printed math problems."><meta name="theme-color"', 1)
open('/mnt/user-data/outputs/ProCalculator.html', 'w', encoding='utf-8').write(html)
print(len(html))
