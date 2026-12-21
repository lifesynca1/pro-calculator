#!/usr/bin/env python3
"""Generates the multi-page website (one SEO page per tool) from one template.
Run by the maintainer only (not needed to build the apps). Source: scripts/src_index.html"""
import re, json, os, base64, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WEB = os.path.join(ROOT, 'web')
SRC = open(os.path.join(ROOT, 'scripts', 'src_index.html'), encoding='utf-8').read()
EMAIL = 'support.lifesync@gmail.com'
TODAY = '2026-12-11'

def cut(s, a, b, inc=True):
    i = s.index(a); j = s.index(b, i) + (len(b) if inc else 0); return s[i:j]

css = SRC[SRC.index('<style>') + 7:SRC.index('</style>')]
js = SRC[SRC.index('<script>') + 8:SRC.rindex('</script>')]
header = cut(SRC, '<header>', '</header>')
main = cut(SRC, '<main>', '</main>')
sheets = SRC[SRC.index('<div class="sheet" id="about">'):SRC.index('<nav class="tabs">')]
nav_old = cut(SRC, '<nav class="tabs">', '</nav>')
svgs = dict(re.findall(r'data-t="(\w+)">(<svg.*?</svg>)', nav_old))

# ---------------------------------------------------------------- CSS
css = css.replace('html,body{height:100%;margin:0}', 'html,body{margin:0}')
css = css.replace('display:flex;flex-direction:column;overflow:hidden;-webkit-font-smoothing', '-webkit-font-smoothing')
css = css.replace('.tabs button', '.tabs a')
css = css.replace('html.land body{', 'html.land .app{')
css += '''
.app{display:flex;flex-direction:column;overflow:hidden;height:100vh;height:calc(100dvh - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px))}
.tabs a{text-decoration:none}a.brand{color:inherit;text-decoration:none}
.sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);border:0;white-space:nowrap}
html.native body,html.rot body{overflow:hidden}html.native .seo,html.rot .seo{display:none}html.rot .app{height:100%}
/* content below the app (SEO) */
.seo{background:var(--bg);border-top:1px solid var(--bd);padding:44px 20px 28px}
.seo-in{max-width:900px;margin:0 auto;line-height:1.7;font-size:16px}
.seo h2{font-size:26px;letter-spacing:-.4px;margin:38px 0 12px;text-transform:none;color:var(--tx)}
.seo h2:first-child{margin-top:0}.seo h3{font-size:17px;margin:0 0 6px}
.seo p,.seo li{color:var(--mut)}.seo a{color:var(--acc);font-weight:600}
.seo-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:14px;margin:18px 0}
.seo-card{background:var(--card);border:1px solid var(--bd);border-radius:18px;padding:18px;box-shadow:var(--sh)}
.seo-card p{margin:0;font-size:15px;line-height:1.6}
.seo ol{padding-left:22px}.seo li{margin:6px 0}
.seo details{background:var(--card);border:1px solid var(--bd);border-radius:14px;padding:14px 16px;margin:10px 0}
.seo summary{cursor:pointer;font-weight:600;color:var(--tx)}.seo details p{margin:10px 0 0}
.seo-links{list-style:none;padding:0;display:flex;flex-wrap:wrap;gap:10px}
.seo-links a{display:inline-block;padding:10px 16px;border-radius:999px;background:var(--op);color:var(--opt);text-decoration:none}
.seo-foot{margin-top:44px;padding-top:20px;border-top:1px solid var(--bd);display:flex;flex-wrap:wrap;gap:8px 22px;justify-content:space-between;font-size:14px;color:var(--mut)}
.seo-foot a{font-weight:500;color:var(--mut)}
@media (min-height:620px){html.land header{padding-top:16px}}
html.land .pane.on{margin-top:auto;margin-bottom:auto}
html.land #p-prog>#pk{grid-row:1/span 5;align-self:stretch;margin-bottom:0;max-height:none;grid-auto-rows:minmax(40px,1fr)}
html.land #p-prog #pall{margin-bottom:0}
html.land #p-prog #pk button{height:100%}
.mut a{color:var(--acc);font-weight:600}
/* ---- navigation: floating top pills on wide screens, floating dock on narrow landscape ---- */
@media (min-width:1000px){
 html.land .app{grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr)}
 html.land header{padding-top:20px;padding-bottom:8px}
 html.land .tabs{grid-column:1;grid-row:1;justify-self:center;align-self:start;margin-top:16px;flex-direction:row;justify-content:center;gap:2px;border:1px solid var(--bd);border-radius:999px;padding:4px;box-shadow:var(--sh);z-index:3;width:auto}
 html.land .tabs a{flex-direction:row;gap:6px;font-size:13px;padding:8px 13px;border-radius:999px}
 html.land .tabs a svg{width:18px;height:18px}
}
@media (max-width:999px){
 html.land .app{grid-template-columns:minmax(0,1fr) 60px}
 html.land .tabs{grid-row:1/3;align-self:center;justify-content:center;border:1px solid var(--bd);border-radius:22px;margin:0 8px 0 0;padding:6px 4px;box-shadow:var(--sh);height:auto;gap:2px}
 html.land .tabs a{padding:10px 8px;border-radius:14px}
}
html.land .tabs a.on{background:var(--op)}
/* ---- programmer page: compact so it fits without scrolling ---- */
html.land #p-prog .disp{min-height:72px;padding:8px 18px;border-radius:18px}
html.land #p-prog .rs{font-size:34px}
html.land #p-prog .row{margin-top:8px}
html.land #p-prog #ws{padding:8px 12px;margin-bottom:0}
html.land #p-prog .seg{margin:8px 0;padding:3px}html.land #p-prog .seg button{padding:7px 2px}
html.land #p-prog .bits{margin:0 0 8px;gap:2px}html.land #p-prog .bits button{height:23px;font-size:11px}
html.land #p-prog #pall{padding:10px 14px;font-size:12.5px;line-height:1.45}
html.land #p-prog>#pk{gap:6px;grid-auto-rows:minmax(32px,1fr)}
html.land #p-prog #pk button{font-size:16px;border-radius:14px}
@media (max-height:760px) and (max-width:999px){html.land header{padding-top:8px}}
html.land #p-conv.on,html.land #p-tools.on,html.land #p-scan.on{margin:auto}
body.doc .seo{border:0;min-height:100vh}.doc-top{max-width:900px;margin:0 auto 26px;display:flex;align-items:center;gap:12px}
.doc-top img{width:34px;height:34px;border-radius:10px}.doc-top a{color:var(--tx);font-weight:700;font-size:18px;text-decoration:none}
.seo-in h1{font-size:32px;letter-spacing:-.6px;margin:0 0 6px}.updated{font-size:13px;color:var(--mut);margin-bottom:20px}
'''
open(os.path.join(WEB, 'assets', 'app.css'), 'w', encoding='utf-8').write(css) if os.path.isdir(os.path.join(WEB, 'assets')) else (os.makedirs(os.path.join(WEB, 'assets')), open(os.path.join(WEB, 'assets', 'app.css'), 'w', encoding='utf-8').write(css))

# ---------------------------------------------------------------- JS
def rep(a, b):
    global js
    assert a in js, a[:80]
    js = js.replace(a, b, 1)
rep("$$('.tabs button').forEach(b=>b.onclick=()=>{$$('.tabs button').forEach(x=>x.classList.toggle('on',x===b));$$('.pane').forEach(p=>p.classList.toggle('on',p.id==='p-'+b.dataset.t))});",
    "const PAGE=document.body.dataset.page||'calc';\nif(/Electron\\//.test(navigator.userAgent)||(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform()))document.documentElement.classList.add('native');")
rep("t.onclick=()=>{setExpr(r.expr.replace(/\\*/g,'×').replace(/\\//g,'÷').replace(/-/g,'−'));$$('.tabs button')[0].click()};",
    "t.onclick=()=>{const v=r.expr.replace(/\\*/g,'×').replace(/\\//g,'÷').replace(/-/g,'−');if(PAGE==='calc')setExpr(v);else{try{sessionStorage.setItem('pc_expr',v)}catch(e){}location.href='index.html'}};")
rep("pipKids=[...document.body.children].filter(n=>n.tagName!=='SCRIPT');", "pipKids=[...document.body.children].filter(n=>n.tagName!=='SCRIPT'&&!n.classList.contains('seo'));")
rep("document.body.insertBefore(ph,document.body.querySelector('script'));", "document.body.insertBefore(ph,document.body.querySelector('.seo,script'));")
rep("const sc=document.body.querySelector('script');pipKids", "const sc=document.body.querySelector('.seo,script');pipKids")
rep("tola:.0116638}","tola:.0116638,maund:37.3242,seer:.933105}")
rep("'km/h':.277778,","'km/h':5/18,")
rep("knot:.514444,","knot:1852/3600,")
js += """
/* ---- landing pages: open the exact tool the visitor searched for ---- */
function applyPreset(P){if(!P)return;try{
 if(P.cat){$('#cat').value=P.cat;fillU();if(P.from)$('#cf').value=P.from;if(P.to)$('#ct').value=P.to;if(P.val!=null)$('#cv').value=P.val;conv()}
 if(P.base){const b=$$('#bases button').find(x=>x.textContent===P.base);if(b)b.click()}
 if(P.fill)Object.entries(P.fill).forEach(([id,v])=>{const e=$('#'+id);if(e){e.value=v;e.dispatchEvent(new Event('input'))}})
}catch(e){}}
function fillRateWidgets(){
 document.querySelectorAll('.rate-line').forEach(el=>{try{const a=el.dataset.a,b=el.dataset.b,r=pairRate(a,b).r;el.textContent='1 '+a+' = '+(r>=1?r.toFixed(2):r.toPrecision(4))+' '+b}catch(e){}});
 document.querySelectorAll('table.rtab').forEach(t=>{try{const a=t.dataset.a,b=t.dataset.b,r=pairRate(a,b).r,tb=t.querySelector('tbody');tb.replaceChildren();
  (t.dataset.amts||'1,10,100').split(',').forEach(x=>{const n=+x,tr=document.createElement('tr'),c1=document.createElement('td'),c2=document.createElement('td'),v=n*r;c1.textContent=n.toLocaleString()+' '+a;c2.textContent=v.toLocaleString(undefined,{maximumFractionDigits:v>=100?2:4})+' '+b;tr.append(c1,c2);tb.append(tr)})}catch(e){}})}
try{const ps=document.body.dataset.preset;if(ps)applyPreset(JSON.parse(ps));fillRateWidgets()}catch(e){}
"""
k = js.rindex('\nshow();')
js = js[:k] + "\ntry{const x=sessionStorage.getItem('pc_expr');if(x&&PAGE==='calc'){sessionStorage.removeItem('pc_expr');setExpr(x)}}catch(e){}" + js[k:]
os.makedirs(os.path.join(WEB, 'assets'), exist_ok=True)
open(os.path.join(WEB, 'assets', 'app.js'), 'w', encoding='utf-8').write(js)

# ---------------------------------------------------------------- pages
PAGES = {
'calc': dict(file='index.html', path='', title='Scientific Calculator Online – Free Pro Calculator',
  desc='Free online scientific calculator with history, memory, DEG/RAD, percentages and keyboard input. Works on phone and desktop, with Android and Windows apps.',
  h1='Free Online Scientific Calculator', label='Calculator',
  intro=['Pro Calculator is a fast, free calculator that works right in your browser. Use it as a simple calculator for everyday sums, or switch on scientific mode for trigonometry, logarithms, powers, roots and factorials. It runs on your phone, tablet and computer, and you can also install it as an Android or Windows app.',
         'Everything is calculated on your device. Your history stays with you, and the layout adapts to portrait and landscape.'],
  cards=[('Standard and scientific modes','Switch to scientific mode for sin, cos, tan and their inverses, hyperbolic functions, log, ln, powers, roots, factorial, π and e.'),
         ('Edit anywhere in the expression','Tap any character to move the cursor, then insert or delete in the middle. No need to clear the whole line when you spot a typo.'),
         ('History with date and time','Every result is saved with the date and time. Tap an old result to use it again, or clear the list in one tap.'),
         ('Memory keys','MC, MR, M+, M− and MS store and recall a number while you work through longer calculations.'),
         ('Degrees or radians','One tap switches the angle unit for sin, cos and tan between degrees (DEG) and radians (RAD).'),
         ('Percent that behaves as expected','100 + 10% gives 110 and 100 − 10% gives 90, like the calculator on your phone.'),
         ('Themes and dark mode','Choose from nine colour themes in light or dark mode. Copy any result with one tap.'),
         ('Apps for every device','Download the Android app or the Windows installer from the Download button at the top of the page.')],
  howto=['Type your numbers and operators with the keypad or your keyboard.','Tap = to see the result. Tap the result in History to reuse it.','Turn on Scientific for functions such as sin, log and √. Check whether DEG or RAD is selected before using trigonometry.','Use Copy to put the expression and result on your clipboard.'],
  faq=[('What do DEG and RAD mean?','They set the angle unit used by sin, cos, tan and their inverses. DEG means degrees (a full circle is 360) and RAD means radians (a full circle is 2π). For example sin(30) is 0.5 in DEG mode.'),
       ('How does the percent key work?','A percentage after + or − is taken from the number before it, so 200 + 10% is 220. On its own, 50% is 0.5.'),
       ('What do MC, MR, M+, M− and MS do?','MS stores the current result in memory, M+ adds it to memory and M− subtracts it. MR puts the memory value into your expression and MC clears memory.'),
       ('Is my history sent anywhere?','No. History and settings are stored only in your browser on your device. You can clear the history at any time.'),
       ('Can I use it without internet?','The calculations always run on your device. After your first visit you can install the site as an app from your browser menu, or use the Android and Windows apps.')]),
'prog': dict(file='programmer-calculator.html', path='programmer-calculator.html', title='Programmer Calculator – Hex, Binary, Octal & Bitwise',
  desc='Free programmer calculator: convert hex, decimal, octal and binary, toggle bits, and use AND, OR, XOR, NOT, shifts and rotates in 8 to 64-bit sizes.',
  h1='Programmer Calculator: Hex, Binary, Octal and Bitwise Operations', label='Programmer calculator',
  intro=['This programmer calculator converts numbers between hexadecimal, decimal, octal and binary instantly and shows all four at once. Pick a word size from 8 to 64 bits, tap individual bits, and run bitwise operations the way you would in code.',
         'It is built for developers, students and anyone working with low-level data, flags, colours or network values.'],
  cards=[('Four number bases at once','Type in HEX, DEC, OCT or BIN and see the same value in every base, grouped in nibbles for easy reading.'),
         ('Tap-to-toggle bits','A grid of bit buttons lets you flip single bits and watch every representation update.'),
         ('Word sizes','Work with BYTE (8-bit), WORD (16-bit), DWORD (32-bit) or QWORD (64-bit) values with correct wrap-around.'),
         ('Bitwise operators','AND, OR, XOR, NOT, left and right shifts, rotate left (ROL), rotate right (ROR) and MOD.'),
         ('Signed and unsigned','See the signed (two’s complement) and unsigned decimal values side by side.'),
         ('Byte, ASCII and float views','Check the little-endian byte order, the ASCII character, and the float32 or float64 interpretation of the same bits.')],
  howto=['Choose a word size such as QWORD (64-bit).','Select the base you want to type in: HEX, DEC, OCT or BIN.','Enter a value, press an operator such as AND or XOR, enter the second value and press =.','Tap bits in the grid to set or clear them, and read the result in every base below.'],
  faq=[('How do I convert decimal to binary?','Select DEC, type your number, then read the BIN line in the results box or switch the base to BIN. The binary value is grouped in four-bit blocks.'),
       ('What is two’s complement?','It is the standard way computers store negative integers. The calculator shows both the signed value and the unsigned value for the chosen word size, so you can see how a negative number is stored.'),
       ('What do ROL and ROR do?','They rotate the bits left or right within the chosen word size. Bits that fall off one end re-enter on the other end, unlike a normal shift.'),
       ('What is a QWORD, DWORD and WORD?','They are common sizes of data: QWORD is 64 bits, DWORD is 32 bits, WORD is 16 bits and BYTE is 8 bits.')]),
'conv': dict(file='unit-converter.html', path='unit-converter.html', title='Unit & Currency Converter – Free Online Converter',
  desc='Free online converter for length, weight, temperature, area, volume, speed, data, currency and more, including marla and kanal. Swap and copy results.',
  h1='Unit and Currency Converter', label='Unit and currency converter',
  intro=['Convert between units in a tap. This converter covers everyday measurements such as length, weight, temperature, area, volume and speed, as well as data sizes, time, pressure, energy, power, angle, fuel economy, frequency and force.',
         'It also includes a currency converter with exchange rates you can check and edit, plus local land units such as marla and kanal.'],
  cards=[('16 categories','Length, weight and mass, temperature, area, volume, speed, time, data, pressure, energy, power, angle, fuel economy, frequency, force and currency.'),
         ('Currency converter','Convert between 20 currencies including USD, EUR, GBP, PKR, INR, AED and SAR. The site tries to refresh rates when you are online.'),
         ('Edit any exchange rate','Use the pencil next to a currency to enter your own rate. Reset brings back the last online update.'),
         ('Swap and copy','Swap the two units with one tap and copy the full result such as “1 mile = 1.609344 km”.'),
         ('Local units','Area units include acre, hectare, marla and kanal alongside square metres, square feet and more.')],
  howto=['Choose a category, for example Length or Currency.','Enter the amount and pick the “from” and “to” units.','Read the result instantly. Use Swap to reverse the conversion and Copy to share it.'],
  faq=[('How accurate are the exchange rates?','Rates are indicative. The site uses a built-in recent snapshot and tries to refresh it when you are online. For payments or trading, always confirm the rate with your bank or exchange.'),
       ('Can I enter my own exchange rate?','Yes. In the Currency category, tap the pencil next to a currency, type the rate per 1 US dollar and save. Your edit is kept until you reset it.'),
       ('How do I convert Celsius to Fahrenheit?','Multiply by 9, divide by 5 and add 32. For example 100 °C is 212 °F. The converter does it for you, including Kelvin and Rankine.'),
       ('How many marla are in a kanal?','In this converter 1 kanal equals 20 marla, using 505.857 m² for a kanal and 25.2929 m² for a marla.')]),
'tools': dict(file='calculator-tools.html', path='calculator-tools.html', title='Free EMI, Percentage, BMI & Date Calculators Online',
  desc='Free online calculators for loan EMI, percentage, discount and tax, tip split, BMI, age and date difference. Fast, private and easy to use.',
  h1='Free EMI, Percentage, Age, BMI and Date Calculators', label='Everyday calculators',
  intro=['A set of quick calculators for everyday decisions: loan instalments, discounts, percentages, dates, age, body mass index and splitting a bill. Enter your numbers and the answer appears immediately.',
         'Nothing is uploaded. All calculations run in your browser.'],
  cards=[('Loan EMI calculator','Enter the amount, yearly interest rate and years to see the monthly instalment, total payment and total interest.'),
         ('Percentage calculator','Find X% of Y, what percent one number is of another, and the percentage change from A to B.'),
         ('Discount and tax','Enter a price, discount and tax rate to see the final price and how much you save.'),
         ('Date difference','Get the number of days, weeks, months and years between two dates.'),
         ('Add or subtract days','Add or remove any number of days from a date to find a deadline or a past date.'),
         ('Age calculator','Enter a birth date to see age in years, months and days, and the total days lived.'),
         ('BMI calculator','Enter height and weight to see your body mass index and the healthy weight range for your height.'),
         ('Tip split','Add a tip percentage to a bill and divide the total between people.')],
  howto=['Pick the calculator you need and fill in the fields.','The result updates as you type.','Use the percentage tool for quick comparisons, such as the change between two prices.'],
  faq=[('How is a loan EMI calculated?','EMI = P × r × (1 + r)^n ÷ ((1 + r)^n − 1), where P is the loan amount, r is the monthly interest rate (yearly rate ÷ 12 ÷ 100) and n is the number of monthly payments.'),
       ('How do I calculate percentage change?','Subtract the old value from the new value, divide by the old value and multiply by 100. For example from 50 to 60 is a 20% increase.'),
       ('What do the BMI categories mean?','Under 18.5 is underweight, 18.5 to 24.9 is a normal range, 25 to 29.9 is overweight and 30 or more is obese. BMI is only a general guide and not medical advice.'),
       ('Does the date difference count months and years?','Yes. It shows total days and weeks, and also a breakdown in years, months and days.')]),
'scan': dict(file='scan-and-solve.html', path='scan-and-solve.html', title='Scan & Solve Math Problems from a Photo – Pro Calculator',
  desc='Take a photo of a printed math problem and get the answer with steps. Solves arithmetic, equations and percentages on your device and checks answers.',
  h1='Scan and Solve Math Problems from a Photo', label='Scan and solve',
  intro=['Point your camera at a printed math question, or choose a photo from your gallery. The calculator reads the numbers and symbols, lets you correct anything it misread, and then solves each line with clear steps.',
         'The photo is processed in your browser on your own device, and is not uploaded.'],
  cards=[('Reads printed math','Recognises digits and common symbols such as + − × ÷ = ( ) / % ^ and √ from a clear photo.'),
         ('Step-by-step answers','Shows the order of operations, or the working for linear and quadratic equations in one unknown.'),
         ('Check a solved problem','If a line already contains an answer, for example 7 × 6 = 40, it says False and shows the correct answer, 42.'),
         ('Several problems at once','Each line is solved separately. Copy one solution, or copy all of them with one tap.'),
         ('Edit before solving','Fix any misread character in the text box and press Solve. You can also just type a question.')],
  howto=['Open this page on a phone or computer and choose Camera or Gallery.','Check the detected text and correct it if needed.','Press Solve and read the steps. Use Copy solution or Copy all to save the results.'],
  faq=[('Is my photo uploaded?','No. In the standard mode the image is processed in your browser and does not leave your device.'),
       ('Can it read handwriting?','Not reliably. It is designed for clear printed text. For handwritten work, type the question into the text box instead.'),
       ('What kinds of problems can it solve?','Arithmetic with brackets and powers, roots and trigonometry, percentages, lists of numbers (sum and average), true or false checks, and equations in one unknown. Two linear equations in x and y also work.'),
       ('How do I get the best result?','Use good light, hold the camera straight above the page, keep each problem on its own line, and avoid shadows and blur.')]),
}
ORDER = ['calc', 'prog', 'conv', 'tools', 'scan']
NAVLBL = {'calc': 'Calculator', 'prog': 'Programmer', 'conv': 'Converter', 'tools': 'Tools', 'scan': 'Scan'}
SITE = '__SITE_URL__'
LOGO_B64 = base64.b64encode(open(os.path.join(WEB, 'icons', 'logo.svg'), 'rb').read()).decode()

def esc(t): return t.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace('"', '&quot;')

def nav(active):
    out = '<nav class="tabs" aria-label="Calculator pages">\n'
    for k in ORDER:
        p = PAGES[k]
        out += f' <a href="{p["file"]}" data-t="{k}" title="{esc(p["label"])}"{" class=\"on\" aria-current=\"page\"" if k == active else ""}>{svgs[k]}{NAVLBL[k]}</a>\n'
    return out + '</nav>'

def footer():
    return f'''<div class="seo-foot"><span>© 2026 Pro Calculator</span><span><a href="privacy.html">Privacy Policy</a> · <a href="terms.html">Terms of Use</a> · <a href="mailto:{EMAIL}">{EMAIL}</a></span></div>'''

def seo_block(p):
    h = f'<section class="seo" id="seo"><div class="seo-in">\n<h2>{esc(p.get("seo_h2") or p["label"] + " – free and online")}</h2>\n'
    for t in p['intro']: h += f'<p>{esc(t)}</p>\n'
    h += p.get('extra', '')
    if p.get('cards'):
        h += '<h2>Features</h2><div class="seo-grid">\n' + ''.join(f'<div class="seo-card"><h3>{esc(a)}</h3><p>{esc(b)}</p></div>\n' for a, b in p['cards']) + '</div>\n'
    h += '<h2>How to use it</h2><ol>' + ''.join(f'<li>{esc(x)}</li>' for x in p['howto']) + '</ol>\n'
    h += '<h2>Frequently asked questions</h2>\n' + ''.join(f'<details><summary>{esc(q)}</summary><p>{esc(a)}</p></details>\n' for q, a in p['faq'])
    for title, links in p.get('link_groups', []):
        h += f'<h2>{esc(title)}</h2><ul class="seo-links">' + ''.join(f'<li><a href="{f}">{esc(l)}</a></li>' for f, l in links) + '</ul>\n'
    h += '<h2>More free tools</h2><ul class="seo-links">' + ''.join(f'<li><a href="{PAGES[o]["file"]}">{esc(PAGES[o]["label"])}</a></li>' for o in ORDER if PAGES[o]['file'] != p['file']) + '</ul>\n'
    h += '<h2>Get the app</h2><p>Use Pro Calculator online, or press the Download button at the top of the page to install the Android app or the Windows version.</p>\n'
    return h + footer() + '</div></section>'

def jsonld(p, crumbs):
    url = SITE + p['path']
    g = [{"@type": "WebApplication", "name": "Pro Calculator", "url": url, "description": p['desc'], "applicationCategory": "UtilitiesApplication",
          "operatingSystem": "Web, Android, Windows", "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"}, "inLanguage": "en"},
         {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in p['faq']]}]
    if crumbs:
        g.append({"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": n + 1, "name": nm, "item": SITE + pa} for n, (nm, pa) in enumerate(crumbs)]})
    return json.dumps({"@context": "https://schema.org", "@graph": g}, ensure_ascii=False)

def head(title, desc, path, extra=''):
    url = SITE + path
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#2f6bff">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Pro Calculator"><meta property="og:title" content="{esc(title)}"><meta property="og:description" content="{esc(desc)}"><meta property="og:url" content="{url}"><meta property="og:image" content="{SITE}icons/og-image.png">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{esc(title)}"><meta name="twitter:description" content="{esc(desc)}"><meta name="twitter:image" content="{SITE}icons/og-image.png">
<link rel="manifest" href="manifest.webmanifest"><link rel="icon" type="image/svg+xml" href="icons/logo.svg"><link rel="icon" type="image/png" href="icons/icon-192.png"><link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<link rel="stylesheet" href="assets/app.css">
{extra}</head>
'''

THEME_JS = "<script>try{var r=document.documentElement,a=localStorage.getItem('acc'),m=localStorage.getItem('mode');if(a)r.dataset.accent=a;if(m&&m!=='auto')r.dataset.mode=m}catch(e){}</script>"

for _t, _k in [('Date difference', 'diff'), ('Add / subtract days', 'adddays'), ('Age', 'age'), ('Percentage', 'percent'), ('Discount &amp; tax', 'discount'), ('Loan / EMI', 'emi'), ('BMI', 'bmi'), ('Tip split', 'tip')]:
    _a = f'<div class="card"><h2>{_t}</h2>'
    assert _a in main, _t
    main = main.replace(_a, f'<div class="card" data-k="{_k}"><h2>{_t}</h2>', 1)
_m = re.search(r'(<section class="pane" id="p-tools">.*?)(</section>)', main, re.S)
main = main[:_m.end(1)] + '<div class="more-tools"><a href="calculator-tools.html" id="moretools"><svg class="i" viewBox="0 0 24 24"><rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/></svg><span>Explore more tools</span></a></div>\n' + main[_m.end(1):]
TOOL_KEYS = ['diff', 'adddays', 'age', 'percent', 'discount', 'emi', 'bmi', 'tip']
_c = open(os.path.join(WEB, 'assets', 'app.css'), encoding='utf-8').read()
_c += '.more-tools{display:none}body[data-tool] .more-tools{display:block}.more-tools a{display:flex;align-items:center;justify-content:center;gap:9px;max-width:380px;margin:16px auto 6px;padding:14px;border-radius:14px;background:linear-gradient(135deg,var(--acc),var(--acc2));color:var(--onacc);font-weight:600;font-size:16px;text-decoration:none;box-shadow:0 6px 14px rgba(var(--accrgb),.3)}.more-tools a svg{width:19px;height:19px}\n@media (max-width:380px){.tabs a{font-size:10px}}\n'
_c += 'body[data-tool] #p-tools .card{display:none}\n' + ''.join(f'body[data-tool="{t}"] #p-tools .card[data-k="{t}"]{{display:block}}\n' for t in TOOL_KEYS)
_c += '.rate-box{background:var(--card);border:1px solid var(--bd);border-radius:18px;padding:16px 18px;margin:16px 0;box-shadow:var(--sh)}.rate-line{font-size:22px;font-weight:700;color:var(--tx);margin-bottom:10px}\n'
_c += 'table.rtab,table.ctab{width:100%;border-collapse:collapse;font-size:15px}table.rtab td,table.rtab th,table.ctab td,table.ctab th{padding:9px 10px;border-top:1px solid var(--bd);text-align:left;color:var(--mut)}table.rtab th,table.ctab th{color:var(--tx);border-top:0}.formula{background:var(--op);color:var(--opt);border-radius:14px;padding:12px 16px;font-weight:600;margin:14px 0}\n'
open(os.path.join(WEB, 'assets', 'app.css'), 'w', encoding='utf-8').write(_c)
ALL_PAGES = []   # (file, path) for the sitemap
LANDING_FILES = []

def emit(p, key, crumbs=None, preset=None, tool=None):
    mk = main.replace('<section class="pane on" id="p-calc">', '<section class="pane" id="p-calc">')
    mk = mk.replace(f'<section class="pane" id="p-{key}">', f'<section class="pane on" id="p-{key}">')
    hd = re.sub(r'<div class="brand">(.*?)</div>', r'<a class="brand" href="index.html">\1</a>', header, count=1, flags=re.S)
    attrs = f'data-page="{key}"' + (f" data-preset='{json.dumps(preset, ensure_ascii=False)}'" if preset else '') + (f' data-tool="{tool}"' if tool else '')
    html = head(p['title'], p['desc'], p['path'], f'<script type="application/ld+json">{jsonld(p, crumbs)}</script>\n') + THEME_JS + '\n'
    html += f'<body {attrs}>\n<div class="app">\n<h1 class="sr">{esc(p["h1"])}</h1>\n{hd}\n{mk}\n{nav(key)}\n</div>\n{sheets}\n{seo_block(p)}\n<script src="assets/app.js"></script>\n</body>\n</html>\n'
    open(os.path.join(WEB, p['file']), 'w', encoding='utf-8').write(html)
    ALL_PAGES.append(p['path'])

def doc_page(file, title, desc, h1, body, path):
    html = head(title, desc, path) + THEME_JS + f'''
<body class="doc"><section class="seo"><div class="doc-top"><img src="data:image/svg+xml;base64,{LOGO_B64}" alt=""><a href="index.html">Pro Calculator</a></div>
<div class="seo-in"><h1>{esc(h1)}</h1><div class="updated">Last updated: 11 December 2026</div>
{body}{footer()}</div></section></body></html>
'''
    open(os.path.join(WEB, file), 'w', encoding='utf-8').write(html)

doc_page('privacy.html', 'Privacy Policy – Pro Calculator', 'How Pro Calculator handles your data: calculations, history and photos stay on your device.', 'Privacy Policy', f'''
<p>Pro Calculator is designed to keep your information on your own device. This page explains what is stored, what is not, and how to reach us.</p>
<h2>What stays on your device</h2>
<ul><li><strong>Calculations and history.</strong> Your calculation history (with date and time), memory value and settings such as theme, sound and screen layout are stored in your browser or app on your device only.</li>
<li><strong>Photos you scan.</strong> A photo you choose in Scan and Solve is read inside your browser or app. It is not uploaded to our servers.</li>
<li><strong>Exchange rate edits.</strong> Rates you edit are saved on your device.</li></ul>
<h2>What may use the internet</h2>
<ul><li><strong>Exchange rates.</strong> When you are online, the converter may request current exchange rates: official rates that we collect from central banks (State Bank of Pakistan, European Central Bank, Bank of Canada) and publish as a small file on GitHub, and market rates from public services (<a href="https://github.com/fawazahmed0/exchange-api">Currency API by fawazahmed0</a> and <a href="https://www.exchangerate-api.com">Rates By Exchange Rate API</a>). Like any web request, this lets those services see your IP address. No personal information from the calculator is sent. Offline estimates are built into the app, and the central bank of each currency is linked next to the converter. Currencies pegged to the dollar (such as the Saudi riyal and UAE dirham) use their official fixed rate.</li>
<li><strong>Downloads and web hosting.</strong> The website and the app downloads are served by our hosting provider, which may keep standard technical logs such as IP address and browser type.</li></ul>
<h2>What we do not do</h2>
<ul><li>We do not require an account and do not collect your name, email or phone number through the calculator.</li>
<li>We do not sell your data.</li></ul>
<h2>Changes</h2>
<p>If we add analytics or advertising in future, we will update this policy before doing so and describe what is collected.</p>
<h2>Contact</h2>
<p>Questions or requests: <a href="mailto:{EMAIL}">{EMAIL}</a>.</p>''', 'privacy.html')
doc_page('terms.html', 'Terms of Use – Pro Calculator', 'Terms of use for Pro Calculator, the free online calculator and converter.', 'Terms of Use', f'''
<p>By using Pro Calculator you agree to these terms. If you do not agree, please do not use the service.</p>
<h2>Use of the service</h2>
<p>Pro Calculator is provided free of charge for personal and professional everyday calculations. You may use it as long as you follow the law.</p>
<h2>No guarantee of results</h2>
<p>We work hard to keep the calculators accurate, but they are provided “as is”, without warranties of any kind. Please double-check important results before relying on them.</p>
<ul><li><strong>Exchange rates</strong> are indicative only and may be out of date. Confirm rates with your bank or exchange before any payment or trade.</li>
<li><strong>Health tools</strong> such as BMI are general information and not medical advice.</li>
<li><strong>Loan and finance tools</strong> give estimates. Actual offers from a lender can differ.</li>
<li><strong>Scan and Solve</strong> may misread a photo. Always review the detected text before using an answer.</li></ul>
<h2>Limitation of liability</h2>
<p>To the extent allowed by law, we are not liable for any loss or damage arising from the use of, or inability to use, the service.</p>
<h2>Changes</h2>
<p>We may update these terms from time to time. The date at the top shows the latest version.</p>
<h2>Contact</h2>
<p><a href="mailto:{EMAIL}">{EMAIL}</a></p>''', 'terms.html')

open(os.path.join(WEB, '404.html'), 'w', encoding='utf-8').write(head('Page not found – Pro Calculator', 'This page could not be found.', '404.html', '<meta name="robots" content="noindex">\n') + THEME_JS + '''
<body class="doc"><section class="seo"><div class="seo-in"><h1>Page not found</h1><p>Sorry, we could not find that page.</p>
<ul class="seo-links"><li><a href="index.html">Calculator</a></li><li><a href="programmer-calculator.html">Programmer calculator</a></li><li><a href="unit-converter.html">Converter</a></li><li><a href="calculator-tools.html">Everyday calculators</a></li><li><a href="scan-and-solve.html">Scan and solve</a></li></ul></div></section></body></html>
''')

# ======================================================================= landing pages (one per search intent)
import math
CN = {'USD': 'US Dollar', 'EUR': 'Euro', 'GBP': 'British Pound', 'PKR': 'Pakistani Rupee', 'INR': 'Indian Rupee', 'AED': 'UAE Dirham', 'SAR': 'Saudi Riyal',
      'JPY': 'Japanese Yen', 'CNY': 'Chinese Yuan', 'CAD': 'Canadian Dollar', 'AUD': 'Australian Dollar', 'QAR': 'Qatari Riyal', 'KWD': 'Kuwaiti Dinar',
      'BDT': 'Bangladeshi Taka'}
def num(v):
    s = f'{v:.7g}'
    if 'e' in s:
        s = f'{v:,.0f}' if abs(v) >= 1 else f'{v:.10f}'.rstrip('0').rstrip('.')
    elif abs(v) >= 1000 and '.' not in s:
        s = f'{int(round(v)):,}'
    return s

LAND = []   # list of dicts: p, key, preset, tool, group
def add_land(p, key, group, preset=None, tool=None):
    LAND.append(dict(p=p, key=key, group=group, preset=preset, tool=tool))

AUTHP = {'USD': ('Federal Reserve', 'https://www.federalreserve.gov/releases/h10/'), 'EUR': ('European Central Bank', 'https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html'),
         'GBP': ('Bank of England', 'https://www.bankofengland.co.uk/boeapps/database/Rates.asp'), 'PKR': ('State Bank of Pakistan', 'https://www.sbp.org.pk'), 'INR': ('Reserve Bank of India', 'https://www.rbi.org.in'),
         'AED': ('Central Bank of the UAE', 'https://www.centralbank.ae'), 'SAR': ('Saudi Central Bank (SAMA)', 'https://www.sama.gov.sa'), 'JPY': ('Bank of Japan', 'https://www.boj.or.jp/en/'),
         'CNY': ('People’s Bank of China', 'http://www.pbc.gov.cn/en/'), 'CAD': ('Bank of Canada', 'https://www.bankofcanada.ca/rates/exchange/'), 'AUD': ('Reserve Bank of Australia', 'https://www.rba.gov.au/statistics/frequency/exchange-rates.html'),
         'QAR': ('Qatar Central Bank', 'https://www.qcb.gov.qa'), 'KWD': ('Central Bank of Kuwait', 'https://www.cbk.gov.kw'), 'BDT': ('Bangladesh Bank', 'https://www.bb.org.bd')}
PEGP = {'AED': 3.6725, 'SAR': 3.75, 'QAR': 3.64, 'BHD': .376}
# ------------------------------------------------------------ currency pages
PK_FROM = ['USD', 'EUR', 'GBP', 'AED', 'SAR', 'CAD', 'AUD', 'CNY', 'INR', 'QAR', 'KWD', 'JPY']
PK_PAIRS = [(a, 'PKR') for a in PK_FROM] + [('PKR', 'USD'), ('PKR', 'AED'), ('PKR', 'SAR'), ('PKR', 'GBP')]
WORLD_PAIRS = [('USD', 'EUR'), ('EUR', 'USD'), ('USD', 'GBP'), ('GBP', 'USD'), ('USD', 'INR'), ('USD', 'CAD'), ('USD', 'AUD'), ('USD', 'JPY'), ('USD', 'AED'), ('USD', 'SAR'), ('USD', 'BDT'), ('USD', 'CNY')]
def cur_file(a, b): return f'{a.lower()}-to-{b.lower()}.html'
for pairs, grp in [(PK_PAIRS, 'Currency converters for Pakistan'), (WORLD_PAIRS, 'World currency converters')]:
    for a, b in pairs:
        A, B = CN[a], CN[b]; pk = 'PKR' in (a, b)
        file = cur_file(a, b)
        intro = [f'Use this free converter to change {A} ({a}) into {B} ({b}). Type an amount and the result updates instantly. The rate refreshes automatically when you are online, and you can enter your own rate with the pencil icon if your bank or exchange gives a different one.',
                 ('In Pakistan the interbank, open-market and bank rates can differ and they move during the day. Treat the converted amount as a close estimate and confirm the exact rate before sending money, paying a bill or exchanging cash.' if pk else
                  'Exchange rates move constantly and different providers use slightly different rates. Treat the converted amount as an estimate and confirm the exact rate with your bank or provider before you pay, send money or exchange cash.')]
        rel = [(cur_file(b, a), f'{b} to {a}')] if (b, a) in PK_PAIRS + WORLD_PAIRS else []
        rel += [(cur_file(x, y), f'{x} to {y}') for x, y in (PK_PAIRS if pk else WORLD_PAIRS) if (x, y) != (a, b) and (x, y) != (b, a)][:7]
        official = ' · '.join(f'<a href="{AUTHP[k][1]}" target="_blank" rel="noopener">{AUTHP[k][0]} ({k})</a>' for k in dict.fromkeys([a, b]) if k in AUTHP)
        pegnote = ''.join(f' {k} is fixed at {PEGP[k]} per US dollar by its central bank, so that rate does not move.' for k in dict.fromkeys([a, b]) if k in PEGP)
        extra = (f'<div class="rate-box"><div class="rate-line" data-a="{a}" data-b="{b}"></div>'
                 f'<table class="rtab" data-a="{a}" data-b="{b}" data-amts="1,5,10,50,100,500,1000,5000"><thead><tr><th>{a}</th><th>{b}</th></tr></thead><tbody></tbody></table>'
                 f'<p class="mut credit" style="margin:12px 0 0">Where an official feed exists, the rate comes from the central bank itself: the State Bank of Pakistan for PKR pairs, the European Central Bank for EUR pairs, the Bank of Canada for CAD pairs, and the fixed official rate for the Saudi riyal, UAE dirham, Qatari riyal and Bahraini dinar. Other pairs use market data from '
                 f'<a href="https://github.com/fawazahmed0/exchange-api" target="_blank" rel="noopener">Currency API (fawazahmed0)</a> and <a href="https://www.exchangerate-api.com" target="_blank" rel="noopener">Rates By Exchange Rate API</a>. The source actually used is shown under the converter. Central banks for this pair: {official}.{pegnote}</p></div>')
        p = dict(file=file, path=file, title=f'{a} to {b} Converter – {A} to {B}',
                 desc=f'Convert {A} ({a}) to {B} ({b}) with a free converter. Latest rate when online, editable rate and a quick table.',
                 h1=f'{a} to {b}: {A} to {B} Converter', label=f'{a} to {b} converter', seo_h2=f'{a} to {b} – quick conversion table', intro=intro, extra=extra,
                 howto=[f'Enter the amount in {a}.', f'Check that the first currency is {a} and the second is {b}. Tap Swap to reverse the direction.', 'Read the result. Use Copy result to share it, or the pencil next to a currency to use your own rate.'],
                 faq=[(f'What is the {a} to {b} rate?', 'The converter above shows the rate it is using right now and refreshes it automatically when you are online. Bank and open-market rates can be slightly different, so use it as a guide.'),
                      (f'How do I convert {A} to {B} by hand?', f'Multiply the amount in {a} by the {a} to {b} rate. For example, 100 {a} equals 100 × the rate, in {b}.'),
                      ('Can I use my own exchange rate?', 'Yes. In the rates list below the converter, tap the pencil next to a currency, type the rate per 1 US dollar and save. Your edit is kept until you reset it.'),
                      ('Where do the exchange rates come from?', 'Where possible the converter uses the official rate published by the central bank (the State Bank of Pakistan for PKR pairs, the European Central Bank for EUR pairs, the Bank of Canada for CAD pairs, and fixed official rates for pegged currencies). For other pairs it downloads market rates from public rate services (Currency API by fawazahmed0 and Rates By Exchange Rate API). When you are offline it uses the last saved rates or a built-in estimate. Under the converter we show exactly which source was used. Currencies pegged to the dollar, such as the Saudi riyal and UAE dirham, use their official fixed rate.'),
                      ('Is this an official rate?', 'No. It is an indicative rate for quick conversions, not an official or guaranteed rate. Always confirm with your bank or exchange before a transaction.')],
                 link_groups=[(f'Related currency converters', rel)])
        add_land(p, 'conv', grp, preset=dict(cat='Currency', **{'from': a, 'to': b}, val=100), tool=None)

# ------------------------------------------------------------ unit pages
UF = {'Length': {'m': 1, 'km': 1000, 'cm': .01, 'mm': .001, 'mile': 1609.344, 'yard': .9144, 'ft': .3048, 'inch': .0254},
      'Weight / Mass': {'kg': 1, 'g': .001, 'lb': .45359237, 'oz': .028349523, 'tola': .0116638, 'maund': 37.3242, 'seer': .933105},
      'Area': {'m²': 1, 'ft²': .09290304, 'acre': 4046.8564, 'marla': 25.2929, 'kanal': 505.857, 'yd²': .83612736},
      'Volume': {'L': 1, 'US gal': 3.785411784},
      'Speed': {'m/s': 1, 'km/h': 5 / 18, 'mph': .44704},
      'Data': {'B': 1, 'KB': 1024, 'MB': 1048576, 'GB': 1073741824}}
UN = {'cm': ('centimeter', 'centimeters'), 'ft': ('foot', 'feet'), 'inch': ('inch', 'inches'), 'm': ('meter', 'meters'), 'km': ('kilometer', 'kilometers'), 'mile': ('mile', 'miles'),
      'kg': ('kilogram', 'kilograms'), 'lb': ('pound', 'pounds'), 'oz': ('ounce', 'ounces'), 'g': ('gram', 'grams'), 'tola': ('tola', 'tola'), 'maund': ('maund', 'maunds'),
      'marla': ('marla', 'marla'), 'ft²': ('square foot', 'square feet'), 'kanal': ('kanal', 'kanal'), 'acre': ('acre', 'acres'), '°C': ('degree Celsius', 'degrees Celsius'),
      '°F': ('degree Fahrenheit', 'degrees Fahrenheit'), 'L': ('liter', 'liters'), 'US gal': ('US gallon', 'US gallons'), 'mph': ('mile per hour', 'miles per hour'),
      'km/h': ('kilometer per hour', 'kilometers per hour'), 'MB': ('megabyte', 'megabytes'), 'GB': ('gigabyte', 'gigabytes')}
UNIT_PAGES = [('cm-to-feet', 'Length', 'cm', 'ft'), ('feet-to-cm', 'Length', 'ft', 'cm'), ('inches-to-cm', 'Length', 'inch', 'cm'), ('cm-to-inches', 'Length', 'cm', 'inch'),
              ('meters-to-feet', 'Length', 'm', 'ft'), ('km-to-miles', 'Length', 'km', 'mile'), ('miles-to-km', 'Length', 'mile', 'km'),
              ('kg-to-lbs', 'Weight / Mass', 'kg', 'lb'), ('lbs-to-kg', 'Weight / Mass', 'lb', 'kg'), ('ounces-to-grams', 'Weight / Mass', 'oz', 'g'),
              ('tola-to-gram', 'Weight / Mass', 'tola', 'g'), ('gram-to-tola', 'Weight / Mass', 'g', 'tola'), ('maund-to-kg', 'Weight / Mass', 'maund', 'kg'),
              ('marla-to-square-feet', 'Area', 'marla', 'ft²'), ('square-feet-to-marla', 'Area', 'ft²', 'marla'), ('kanal-to-marla', 'Area', 'kanal', 'marla'),
              ('kanal-to-square-feet', 'Area', 'kanal', 'ft²'), ('acre-to-kanal', 'Area', 'acre', 'kanal'), ('acre-to-square-feet', 'Area', 'acre', 'ft²'),
              ('celsius-to-fahrenheit', 'Temperature', '°C', '°F'), ('fahrenheit-to-celsius', 'Temperature', '°F', '°C'),
              ('liters-to-gallons', 'Volume', 'L', 'US gal'), ('gallons-to-liters', 'Volume', 'US gal', 'L'),
              ('mph-to-kmh', 'Speed', 'mph', 'km/h'), ('kmh-to-mph', 'Speed', 'km/h', 'mph'), ('mb-to-gb', 'Data', 'MB', 'GB'), ('gb-to-mb', 'Data', 'GB', 'MB')]
PK_UNITS = {'tola', 'maund', 'marla', 'kanal'}
SLUG = {(c, f, t): sl for sl, c, f, t in UNIT_PAGES}
def conv_val(cat, f, t, v):
    if cat == 'Temperature':
        c = v if f == '°C' else (v - 32) * 5 / 9
        return c if t == '°C' else c * 9 / 5 + 32
    return v * UF[cat][f] / UF[cat][t]
for sl, cat, f, t in UNIT_PAGES:
    fs, fp = UN[f]; ts, tp = UN[t]
    fac = None if cat == 'Temperature' else conv_val(cat, f, t, 1); rev = None if cat == 'Temperature' else conv_val(cat, t, f, 1)
    pk = bool({f, t} & PK_UNITS)
    title = f'{fp.title()} to {tp.title()} Converter ({f} to {t})'
    if cat == 'Temperature': amts = [-40, 0, 10, 20, 25, 30, 37, 100] if f == '°C' else [-40, 32, 50, 68, 77, 86, 98.6, 212]
    else: amts = [1, 2, 5, 10, 20, 50, 100, 500, 1000]
    rows = ''.join(f'<tr><td>{num(a)} {f}</td><td>{num(conv_val(cat, f, t, a))} {t}</td></tr>' for a in amts)
    if cat == 'Temperature':
        formula = f'°F = °C × 9 ÷ 5 + 32' if f == '°C' else '°C = (°F − 32) × 5 ÷ 9'
        example = (f'Example: 25 °C = 25 × 9 ÷ 5 + 32 = {num(conv_val(cat, f, t, 25))} °F.' if f == '°C' else f'Example: 77 °F = (77 − 32) × 5 ÷ 9 = {num(conv_val(cat, f, t, 77))} °C.')
        lead = f'Convert {fp} to {tp} instantly.'
        faq = [(f'How do I convert {fp} to {tp}?', f'Use the formula {formula}. {example}'),
               ('What is the freezing and boiling point of water?', 'Water freezes at 0 °C (32 °F) and boils at 100 °C (212 °F) at sea level.'),
               ('At what temperature are Celsius and Fahrenheit equal?', 'They are equal at −40: −40 °C is the same as −40 °F.')]
        f1 = f2 = None
    else:
        formula = f'{t} = {f} × {num(fac)}'
        example = f'Example: 50 {f} = 50 × {num(fac)} = {num(conv_val(cat, f, t, 50))} {t}.'
        lead = f'Convert {fp} to {tp} instantly. 1 {f} equals {num(fac)} {t}.'
        faq = [(f'How many {tp} are in one {fs}?', f'One {fs} equals {num(fac)} {tp}.'),
               (f'How do I convert {fp} to {tp}?', f'Multiply the number of {fp} by {num(fac)}. {example}'),
               (f'How do I convert {tp} back to {fp}?', f'Multiply the number of {tp} by {num(rev)}, or use the {tp} to {fp} converter.')]
    notes = []
    if 'marla' in (f, t) or 'kanal' in (f, t):
        faq.append(('Is a marla always 272.25 square feet?', 'This converter uses the common standard of 272.25 square feet per marla, so 1 kanal = 20 marla = 5,445 square feet. Some areas and housing societies use a different marla size, so check your local land record or society rules.'))
    if 'tola' in (f, t):
        faq.append(('How many grams is one tola?', 'This converter uses 1 tola = 11.6638 grams, the commonly used South Asian standard. Some jewellers round it to 11.66 g or use 11.664 g, so small differences in price can appear.'))
    if 'maund' in (f, t):
        faq.append(('How many kilograms are in a maund?', 'This converter uses the Pakistan standard: 1 maund = 40 seer = 37.3242 kg. Older regional maunds were different.'))
    extra = f'<div class="formula">{esc(formula)}</div><p>{esc(example)}</p><table class="ctab"><thead><tr><th>{esc(f)}</th><th>{esc(t)}</th></tr></thead><tbody>{rows}</tbody></table>'
    rel = []
    rv = SLUG.get((cat, t, f))
    if rv: rel.append((rv + '.html', f'{tp.title()} to {fp.title()}'))
    rel += [(sl2 + '.html', f'{UN[f2][1].title()} to {UN[t2][1].title()}') for sl2, c2, f2, t2 in UNIT_PAGES if c2 == cat and sl2 != sl and sl2 != SLUG.get((cat, t, f))][:6]
    pre = 25 if (cat == 'Temperature' and f == '°C') else 77 if cat == 'Temperature' else 1
    p = dict(file=sl + '.html', path=sl + '.html', title=title if len(title) <= 62 else f'{fp.title()} to {tp.title()} Converter',
             desc=f'Free {fp} to {tp} converter ({f} to {t}). {"Exact formula, " if cat == "Temperature" else "1 " + f + " = " + num(fac) + " " + t + ", "}quick table and instant results.'[:158],
             h1=f'{fp.title()} to {tp.title()} Converter ({f} to {t})', label=f'{fp} to {tp} converter', seo_h2=f'How to convert {fp} to {tp}',
             intro=[lead + ' Type a value in the converter above and the answer appears immediately. You can swap the direction or pick other units at any time.',
                    ('This page includes Pakistani units, so it is useful for property, jewellery and market measurements as well as everyday conversions.' if pk else 'The table below shows common values so you can check a number at a glance.')],
             extra=extra, howto=[f'Enter the value in {f}.', f'The converted value in {t} appears instantly. Use Swap to reverse the conversion.', 'Tap Copy result to copy the conversion to your clipboard.'],
             faq=faq, link_groups=[('Related converters', rel)])
    add_land(p, 'conv', 'Pakistani units (marla, kanal, tola, maund)' if pk else 'Length, weight, temperature, area and more', preset=dict(cat=cat, **{'from': f, 'to': t}, val=pre))

# ------------------------------------------------------------ programmer pages
BASES = {'BIN': ('Binary', 2), 'OCT': ('Octal', 8), 'DEC': ('Decimal', 10), 'HEX': ('Hexadecimal', 16)}
def dig(n, b): return format(n, {2: 'b', 8: 'o', 10: 'd', 16: 'X'}[b])
def ref_table():
    rows = ''.join(f'<tr><td>{n}</td><td>{dig(n, 2).zfill(4)}</td><td>{dig(n, 8)}</td><td>{dig(n, 16)}</td></tr>' for n in range(16))
    return f'<table class="ctab"><thead><tr><th>Decimal</th><th>Binary</th><th>Octal</th><th>Hex</th></tr></thead><tbody>{rows}</tbody></table>'
def to_decimal_example(b, text):
    n = int(text, b); parts = []
    for i, ch in enumerate(reversed(text)): parts.append((int(ch, 16), i))
    expr = ' + '.join(f'{d} × {b}^{i}' if i else f'{d}' for d, i in reversed(parts))
    return f'Example: {text} in base {b} = {expr} = {n} in decimal.'
def from_decimal_example(n, b):
    steps = []; x = n
    while x > 0:
        steps.append(f'{x} ÷ {b} = {x // b} remainder {dig(x % b, 16) if b==16 else x % b}'); x //= b
    return f'Example: convert {n} to base {b}. ' + '; '.join(steps) + f'. Read the remainders from bottom to top: {dig(n, b)}.'
PROG = [('binary-to-decimal', 'BIN', 'DEC', '1101', 2), ('decimal-to-binary', 'DEC', 'BIN', '45', 10), ('hex-to-decimal', 'HEX', 'DEC', '3F', 16), ('decimal-to-hex', 'DEC', 'HEX', '255', 10),
        ('binary-to-hex', 'BIN', 'HEX', '11010110', 2), ('hex-to-binary', 'HEX', 'BIN', '2F', 16), ('octal-to-decimal', 'OCT', 'DEC', '157', 8), ('decimal-to-octal', 'DEC', 'OCT', '64', 10)]
PSLUG = {(f, t): sl for sl, f, t, _, _ in PROG}
for sl, f, t, ex, eb in PROG:
    FN, fb = BASES[f]; TN, tb = BASES[t]; val = int(ex, eb)
    if t == 'DEC': example = to_decimal_example(fb, ex)
    elif f == 'DEC': example = from_decimal_example(val, tb)
    elif (f, t) == ('BIN', 'HEX'):
        grp = ex.zfill((len(ex) + 3) // 4 * 4); parts = [grp[i:i + 4] for i in range(0, len(grp), 4)]
        example = f'Example: group {ex} in fours from the right: {" ".join(parts)}. Each group is one hex digit: {" ".join(dig(int(x, 2), 16) for x in parts)}. So {ex} = {dig(val, 16)} in hex.'
    else:
        example = f'Example: each hex digit is four bits. {ex}: ' + ', '.join(f'{c} = {dig(int(c, 16), 2).zfill(4)}' for c in ex) + f'. So {ex} in hex = {dig(val, 2)} in binary.'
    rel = [(PSLUG[(t, f)] + '.html', f'{BASES[t][0]} to {BASES[f][0]}')] if (t, f) in PSLUG else []
    rel += [(s2 + '.html', f'{BASES[a2][0]} to {BASES[b2][0]}') for s2, a2, b2, _, _ in PROG if s2 != sl and (a2, b2) != (t, f)][:6]
    how = {'BIN': 'each position is a power of 2 (1, 2, 4, 8, 16 ...)', 'OCT': 'each position is a power of 8', 'HEX': 'each position is a power of 16 and the digits A to F stand for 10 to 15', 'DEC': 'each position is a power of 10'}[f]
    p = dict(file=sl + '.html', path=sl + '.html', title=f'{FN} to {TN} Converter – Free Online Calculator',
             desc=f'Free {FN.lower()} to {TN.lower()} converter with steps and examples. Type a number and see it in binary, octal, decimal and hex at once.'[:158],
             h1=f'{FN} to {TN} Converter', label=f'{FN} to {TN} converter', seo_h2=f'How to convert {FN.lower()} to {TN.lower()}',
             intro=[f'Type a {FN.lower()} number into the calculator above and it is converted to {TN.lower()} instantly. The same value is also shown in every other base, and you can flip individual bits with the bit grid.',
                    f'In {FN.lower()}, {how}. {example}'],
             extra=f'<h2>Number base reference (0 to 15)</h2>{ref_table()}',
             howto=[f'Select {f} as the input base (it is already selected on this page).', f'Type your {FN.lower()} number.', f'Read the {TN.lower()} value in the results box below the bit grid.'],
             faq=[(f'How do I convert {FN.lower()} to {TN.lower()}?', example),
                  ('What is a number base?', 'The base is how many different digits a system uses: binary uses 2 (0 and 1), octal uses 8, decimal uses 10, and hexadecimal uses 16 (0 to 9 and A to F).'),
                  ('Why do programmers use hexadecimal?', 'One hex digit stands for exactly four binary digits, so hex is a short, readable way to write binary values such as memory addresses, colours and byte values.')],
             link_groups=[('Related converters', rel)])
    add_land(p, 'prog', 'Binary, hexadecimal and octal converters', preset=dict(base=f))

# ------------------------------------------------------------ everyday calculator pages
def emi(P, r, n): r = r / 1200; return P * r * (1 + r) ** n / ((1 + r) ** n - 1)
E1 = emi(1000000, 12, 36)
TOOLS = [
 dict(sl='age-calculator', tool='age', title='Age Calculator – Calculate Your Exact Age Online', label='Age calculator', h1='Age Calculator: Years, Months and Days',
      desc='Free age calculator: enter a birth date to see your exact age in years, months and days, plus total days lived.', fill={},
      intro=['Enter a date of birth and the calculator shows your exact age in years, months and days, and the total number of days you have lived.', 'It is handy for forms, school admissions, job applications and eligibility checks.'],
      extra='<div class="formula">Age = today’s date − date of birth</div><p>Example: someone born on 15 March 2000 is, on 15 March 2026, exactly 26 years, 0 months and 0 days old.</p>',
      howto=['Pick your date of birth.', 'Read your age in years, months and days, and the total days lived.'],
      faq=[('How is age calculated?', 'The calculator counts full years from the birth date to today, then the remaining full months and days.'), ('Does it count leap years?', 'Yes. It uses real calendar dates, so leap years are handled correctly.'), ('Is my date of birth stored?', 'No. The calculation runs in your browser and nothing is sent anywhere.')]),
 dict(sl='emi-calculator', tool='emi', title='EMI Calculator – Loan Instalment & Interest Calculator', label='EMI calculator', h1='EMI Calculator: Monthly Loan Instalment',
      desc='Free EMI calculator: enter the loan amount, yearly interest rate and years to get the monthly instalment, total interest and total payment.', fill=dict(lp=1000000, lr=12, ly=3),
      intro=['Enter the loan amount, the yearly interest rate and the number of years. The calculator shows the monthly instalment (EMI), the total interest and the total amount you will repay.', 'Use it to compare loan offers for a car, house, business or personal loan before you apply.'],
      extra=f'<div class="formula">EMI = P × r × (1 + r)^n ÷ ((1 + r)^n − 1)</div><p>P is the loan amount, r is the monthly interest rate (yearly rate ÷ 12 ÷ 100) and n is the number of monthly payments. Example: a loan of 1,000,000 at 12% a year for 3 years has an EMI of about {emi(1000000, 12, 36):,.0f} and total interest of about {emi(1000000, 12, 36) * 36 - 1000000:,.0f}.</p>',
      howto=['Enter the loan amount.', 'Enter the yearly interest rate and the number of years.', 'Read the monthly EMI, total payment and total interest.'],
      faq=[('How is EMI calculated?', 'EMI = P × r × (1 + r)^n ÷ ((1 + r)^n − 1), where P is the loan amount, r the monthly interest rate and n the number of monthly payments.'), ('Does this include fees or insurance?', 'No. It only covers principal and interest. Processing fees, insurance or other charges from a lender are extra.'), ('Does the EMI change with a longer term?', 'A longer term lowers each instalment but increases the total interest you pay.')]),
 dict(sl='percentage-calculator', tool='percent', title='Percentage Calculator – % of a Number, Change & Ratio', label='Percentage calculator', h1='Percentage Calculator',
      desc='Free percentage calculator: find X% of a number, what percent one number is of another, and the percentage increase or decrease.', fill=dict(pa=20, pb=150),
      intro=['Enter two numbers and the calculator gives three answers at once: A percent of B, A as a percent of B, and the percentage change from A to B.', 'It works for discounts, marks, tax, tips, growth rates and price changes.'],
      extra='<div class="formula">X% of Y = X ÷ 100 × Y</div><p>Examples: 20% of 150 = 20 ÷ 100 × 150 = 30. Percentage change from 50 to 60 = (60 − 50) ÷ 50 × 100 = 20%.</p>',
      howto=['Enter A and B in the two boxes.', 'Read “A% of B”, “A is what % of B” and the percentage change from A to B.'],
      faq=[('How do I find a percentage of a number?', 'Divide the percentage by 100 and multiply by the number. For example 20% of 150 is 0.20 × 150 = 30.'), ('How do I calculate percentage change?', 'Subtract the old value from the new value, divide by the old value and multiply by 100.'), ('How do I find what percent one number is of another?', 'Divide the first number by the second and multiply by 100. For example 30 is 20% of 150.')]),
 dict(sl='bmi-calculator', tool='bmi', title='BMI Calculator – Body Mass Index & Healthy Weight', label='BMI calculator', h1='BMI Calculator: Body Mass Index',
      desc='Free BMI calculator: enter height in cm and weight in kg to see your body mass index, category and healthy weight range.', fill=dict(bh=170, bw=70),
      intro=['Enter your height in centimetres and your weight in kilograms. The calculator shows your body mass index (BMI), the category and the healthy weight range for your height.', 'BMI is a general screening number for adults. It does not measure body fat or health on its own.'],
      extra=f'<div class="formula">BMI = weight (kg) ÷ height (m)²</div><p>Example: 70 kg at 170 cm gives 70 ÷ (1.70 × 1.70) = {70/1.7**2:.1f}.</p><table class="ctab"><thead><tr><th>BMI</th><th>Category (adults)</th></tr></thead><tbody><tr><td>Below 18.5</td><td>Underweight</td></tr><tr><td>18.5 to 24.9</td><td>Normal range</td></tr><tr><td>25 to 29.9</td><td>Overweight</td></tr><tr><td>30 or more</td><td>Obese</td></tr></tbody></table>',
      howto=['Enter your height in cm.', 'Enter your weight in kg.', 'Read your BMI, category and healthy weight range.'],
      faq=[('How is BMI calculated?', 'Divide your weight in kilograms by your height in metres squared.'), ('Is BMI accurate?', 'It is only a rough guide. It does not account for muscle, age, sex or body shape, so talk to a doctor for health advice.'), ('What is a healthy BMI?', 'For most adults 18.5 to 24.9 is considered the normal range.')]),
 dict(sl='discount-calculator', tool='discount', title='Discount Calculator – Sale Price, Savings & Tax', label='Discount calculator', h1='Discount and Sales Tax Calculator',
      desc='Free discount calculator: enter the price, discount percent and tax percent to see the sale price, how much you save and the final price.', fill=dict(xp=1000, xd=20, xt=10),
      intro=['Enter the original price, the discount percentage and, if needed, a tax percentage. The calculator shows the price after discount, how much you save, the tax and the final price you pay.', 'It also works as a quick sales tax or GST calculator: leave the discount empty and enter only the tax rate.'],
      extra='<div class="formula">Final price = price × (1 − discount ÷ 100) × (1 + tax ÷ 100)</div><p>Example: a price of 1,000 with a 20% discount is 800. Adding 10% tax gives a final price of 880.</p>',
      howto=['Enter the original price.', 'Enter the discount % and the tax %.', 'Read the sale price, tax, savings and final price.'],
      faq=[('How do I calculate a discount?', 'Multiply the price by the discount percentage divided by 100 to get the saving, then subtract it from the price.'), ('Is the tax applied before or after the discount?', 'This calculator applies the discount first and then adds tax to the discounted price, which is how most shops and invoices work.'), ('Can I use it for GST or VAT?', 'Yes. Enter your tax rate as the tax percentage. Check your local rules for the exact rate and rounding.')]),
 dict(sl='date-difference-calculator', tool='diff', title='Date Difference Calculator – Days Between Two Dates', label='Date difference calculator', h1='Days Between Two Dates Calculator',
      desc='Free date calculator: find the number of days, weeks, months and years between two dates.', fill={},
      intro=['Pick a start date and an end date. The calculator shows the total number of days and weeks between them, and also a breakdown in years, months and days.', 'Use it for deadlines, notice periods, pregnancy and project timelines, or to count down to an event.'],
      extra='<div class="formula">Days = end date − start date</div><p>Example: from 1 January 2026 to 1 March 2026 is 59 days (8 weeks and 3 days), or 2 months.</p>',
      howto=['Choose the first date.', 'Choose the second date.', 'Read the days, weeks and the years-months-days breakdown.'],
      faq=[('Does it include the end date?', 'It counts the days between the two dates, so it does not include the start day. Add one day if you want to count both.'), ('Can the second date be earlier?', 'Yes. The calculator shows the difference as a positive number of days either way.'), ('Does it handle leap years?', 'Yes. It uses real calendar dates.')]),
 dict(sl='date-calculator', tool='adddays', title='Date Calculator – Add or Subtract Days from a Date', label='Date calculator', h1='Add or Subtract Days from a Date',
      desc='Free date calculator: add or subtract any number of days from a date to find a deadline, due date or past date.', fill={},
      intro=['Choose a date and type the number of days to add. Use a negative number to subtract days. The result date, with its day of the week, appears at once.', 'It is useful for due dates, delivery dates, notice periods and deadlines.'],
      extra='<div class="formula">Result date = start date + number of days</div><p>Example: 30 days after 1 January 2026 is 31 January 2026. 90 days after 1 January 2026 is 1 April 2026.</p>',
      howto=['Pick the start date.', 'Enter the number of days (use − to go back in time).', 'Read the resulting date.'],
      faq=[('How do I subtract days?', 'Enter a negative number such as −30 to go back 30 days.'), ('Does it skip weekends?', 'No. It counts every calendar day, including weekends and holidays.'), ('How many days are in a year?', 'A normal year has 365 days and a leap year has 366.')]),
 dict(sl='tip-calculator', tool='tip', title='Tip Calculator – Split the Bill Between Friends', label='Tip calculator', h1='Tip Calculator and Bill Splitter',
      desc='Free tip calculator: enter the bill, tip percentage and number of people to see the tip, the total and how much each person pays.', fill=dict(tb=100, tp=10, tn=2),
      intro=['Enter the bill amount, choose a tip percentage and the number of people. The calculator shows the tip, the total and the amount each person pays.', 'It makes splitting a restaurant bill fast and fair.'],
      extra='<div class="formula">Each pays = (bill + bill × tip ÷ 100) ÷ people</div><p>Example: a bill of 100 with a 10% tip is 110. Split between 2 people, each pays 55.</p>',
      howto=['Enter the bill amount.', 'Enter the tip % and the number of people.', 'Read the tip, total and amount per person.'],
      faq=[('How much should I tip?', 'It depends on local custom. Many places use 10% to 20% where tipping is expected. Check what is usual where you are.'), ('Can I split unevenly?', 'This tool splits equally. For uneven splits, calculate each share with the percentage calculator.'), ('Does it round?', 'Results are shown to two decimal places.')]),
]
for t in TOOLS:
    p = dict(file=t['sl'] + '.html', path=t['sl'] + '.html', title=t['title'], desc=t['desc'], h1=t['h1'], label=t['label'], seo_h2=f'How the {t["label"].lower()} works',
             intro=t['intro'], extra=t['extra'], howto=t['howto'], faq=t['faq'],
             link_groups=[('Related calculators', [(o['sl'] + '.html', o['label']) for o in TOOLS if o['sl'] != t['sl']])])
    add_land(p, 'tools', 'Everyday calculators', preset=dict(fill=t['fill']) if t['fill'] else None, tool=t['tool'])

# ------------------------------------------------------------ hub link groups, emit everything
def links_of(group, limit=None):
    out = [(d['p']['file'], d['p']['label'][0].upper() + d['p']['label'][1:]) for d in LAND if d['group'] == group]
    return out[:limit] if limit else out
PAGES['conv']['link_groups'] = [(g, links_of(g)) for g in ['Currency converters for Pakistan', 'World currency converters', 'Pakistani units (marla, kanal, tola, maund)', 'Length, weight, temperature, area and more']]
PAGES['prog']['link_groups'] = [('Binary, hexadecimal and octal converters', links_of('Binary, hexadecimal and octal converters'))]
PAGES['tools']['link_groups'] = [('Everyday calculators', links_of('Everyday calculators'))]
popular = [cur_file('USD', 'PKR'), cur_file('GBP', 'PKR'), cur_file('AED', 'PKR'), 'marla-to-square-feet.html', 'kanal-to-marla.html', 'tola-to-gram.html', 'cm-to-feet.html', 'kg-to-lbs.html',
           'celsius-to-fahrenheit.html', 'binary-to-decimal.html', 'emi-calculator.html', 'age-calculator.html', 'percentage-calculator.html', 'bmi-calculator.html']
_lab = {d['p']['file']: d['p']['label'][0].upper() + d['p']['label'][1:] for d in LAND}
PAGES['calc']['link_groups'] = [('Popular converters and calculators', [(f, _lab[f]) for f in popular])]
for k in ORDER:
    pk_ = PAGES[k]; emit(pk_, k, crumbs=([('Pro Calculator', '')] + ([(pk_['label'], pk_['path'])] if k != 'calc' else [])) if k != 'calc' else None)
HUBFILE = {'conv': 'unit-converter.html', 'prog': 'programmer-calculator.html', 'tools': 'calculator-tools.html'}
for d in LAND:
    pk_ = d['p']; emit(pk_, d['key'], crumbs=[('Pro Calculator', ''), (PAGES[d['key']]['label'].capitalize(), HUBFILE[d['key']]), (pk_['label'][0].upper() + pk_['label'][1:], pk_['path'])], preset=d['preset'], tool=d['tool'])
    LANDING_FILES.append(pk_['file'])
open(os.path.join(ROOT, 'scripts', 'landing-files.txt'), 'w').write('\n'.join(LANDING_FILES) + '\n')
print('landing pages:', len(LAND))
for d in LAND:
    q = d['p']
    if len(q['title']) > 62 or len(q['desc']) > 160: print('LONG', q['file'], len(q['title']), len(q['desc']))

open(os.path.join(WEB, 'sitemap.xml'), 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'  <url><loc>{SITE}{u}</loc><lastmod>{TODAY}</lastmod></url>\n' for u in ALL_PAGES + ['privacy.html', 'terms.html']) + '</urlset>\n')
open(os.path.join(WEB, 'robots.txt'), 'w').write(f'User-agent: *\nAllow: /\n\nSitemap: {SITE}sitemap.xml\n')
open(os.path.join(WEB, 'sw.js'), 'w').write('''// Network-first service worker: always fresh when online, works offline from cache.
const C='procalc-v2';
const ASSETS=['./','index.html','programmer-calculator.html','unit-converter.html','calculator-tools.html','scan-and-solve.html','assets/app.css','assets/app.js','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(ASSETS)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.includes('/downloads/'))return;
 e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request).then(m=>m||caches.match('index.html'))));
});
''')
for k in ORDER:
    p = PAGES[k]; print(f"{p['file']:30} title {len(p['title'])} desc {len(p['desc'])}")
