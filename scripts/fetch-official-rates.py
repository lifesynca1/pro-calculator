#!/usr/bin/env python3
"""Collects OFFICIAL exchange rates published by central banks and writes official-rates.json.
Runs on GitHub (see .github/workflows/official-rates.yml). Every source is optional: if one fails it is simply left out,
and the app falls back to market data and says so.

Sources
  SBP  State Bank of Pakistan   - Interbank floating rates PDF (PKR per currency unit)
  ECB  European Central Bank    - Euro foreign exchange reference rates (units per 1 EUR)
  BOC  Bank of Canada           - Valet API daily rates (CAD per currency unit)
Usage:  python3 scripts/fetch-official-rates.py out/official-rates.json      |      python3 scripts/fetch-official-rates.py --selftest
"""
import sys, re, json, subprocess, tempfile, os, urllib.request, datetime

UA = {'User-Agent': 'Mozilla/5.0 (compatible; ProCalculatorRates/1.0; +https://github.com)'}
def get(url, binary=False, timeout=40):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        data = r.read()
    return data if binary else data.decode('utf-8', 'replace')

NAME2ISO = [('u.s. dollar', 'USD'), ('us dollar', 'USD'), ('euro', 'EUR'), ('pound', 'GBP'), ('saudi', 'SAR'), ('u.a.e', 'AED'), ('uae', 'AED'), ('dirham', 'AED'),
            ('yen', 'JPY'), ('yuan', 'CNY'), ('renminbi', 'CNY'), ('canadian', 'CAD'), ('australian', 'AUD'), ('swiss', 'CHF'), ('kuwait', 'KWD'), ('bahrain', 'BHD'),
            ('qatar', 'QAR'), ('indian', 'INR'), ('taka', 'BDT'), ('malaysian', 'MYR'), ('singapore', 'SGD'), ('turk', 'TRY')]
SBP_URL = 'https://www.sbp.org.pk/assets/document/IBF_Rates.pdf'

def parse_sbp(text):
    """Lines look like:  'USA U.S. Dollar 278.579554 1.000000'  (code, name, PKR per unit, USD per unit)."""
    per = {}
    for line in text.splitlines():
        m = re.match(r'^\s*([A-Z]{2,5})\s+(.+?)\s+(\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)\s*$', line)
        if not m: continue
        name = m.group(2).lower(); pkr = float(m.group(3)); usd = float(m.group(4))
        iso = next((c for k, c in NAME2ISO if k in name), None)
        if iso and pkr > 0 and iso not in per: per[iso] = pkr
    if 'USD' not in per or not (100 < per['USD'] < 700): raise ValueError('SBP: USD/PKR missing or implausible')
    d = re.search(r'(\d{1,2})[-\s]([A-Za-z]{3})[a-z]*[-\s,]*(\d{2,4})', text)
    date = datetime.date.today().isoformat()
    if d:
        try:
            y = int(d.group(3)); y += 2000 if y < 100 else 0
            date = datetime.datetime.strptime(f'{d.group(1)} {d.group(2)[:3].title()} {y}', '%d %b %Y').date().isoformat()
        except ValueError: pass
    return {'name': 'State Bank of Pakistan', 'url': 'https://www.sbp.org.pk/ecodata/index2.asp', 'date': date, 'pkrPer': per}

def fetch_sbp():
    raw = get(SBP_URL, binary=True)
    with tempfile.TemporaryDirectory() as t:
        p = os.path.join(t, 'ibf.pdf'); open(p, 'wb').write(raw)
        txt = subprocess.run(['pdftotext', '-layout', p, '-'], capture_output=True, text=True, check=True).stdout
    return parse_sbp(txt)

def parse_ecb(xml):
    per = {m.group(1): float(m.group(2)) for m in re.finditer(r"currency=['\"](\w{3})['\"]\s+rate=['\"]([\d.]+)['\"]", xml)}
    d = re.search(r"time=['\"](\d{4}-\d{2}-\d{2})['\"]", xml)
    if 'USD' not in per or not d: raise ValueError('ECB: unexpected format')
    return {'name': 'European Central Bank', 'url': 'https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html', 'date': d.group(1), 'per': per}

def fetch_ecb(): return parse_ecb(get('https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml'))

def parse_boc(js):
    o = js['observations'][-1]; per = {}
    for k, v in o.items():
        m = re.fullmatch(r'FX([A-Z]{3})CAD', k)
        if m and isinstance(v, dict) and v.get('v'): per[m.group(1)] = float(v['v'])
    if 'USD' not in per: raise ValueError('BoC: USD missing')
    return {'name': 'Bank of Canada', 'url': 'https://www.bankofcanada.ca/rates/exchange/', 'date': o['d'], 'cadPer': per}

def fetch_boc(): return parse_boc(json.loads(get('https://www.bankofcanada.ca/valet/observations/group/FX_RATES_DAILY/json?recent=1')))

def selftest():
    sbp = parse_sbp("Interbank Floating Rates 12-Dec-26\nUSA U.S. Dollar 278.579554 1.000000\nEMU Euro 321.385888 1.153659\nUK U.K. Pound Sterling 372.1 1.3358\nKSA Saudi Riyal 74.2767 0.2667\n")
    assert sbp['pkrPer']['USD'] == 278.579554 and sbp['pkrPer']['EUR'] == 321.385888 and sbp['pkrPer']['GBP'] == 372.1 and sbp['pkrPer']['SAR'] == 74.2767 and sbp['date'] == '2026-12-12', sbp
    ecb = parse_ecb("<Cube><Cube time='2026-12-15'><Cube currency='USD' rate='1.0823'/><Cube currency='GBP' rate='0.8412'/></Cube></Cube>")
    assert ecb['per'] == {'USD': 1.0823, 'GBP': 0.8412} and ecb['date'] == '2026-12-15'
    boc = parse_boc({'observations': [{'d': '2026-12-14', 'FXUSDCAD': {'v': '1.3712'}, 'FXEURCAD': {'v': '1.4845'}}]})
    assert boc['cadPer'] == {'USD': 1.3712, 'EUR': 1.4845} and boc['date'] == '2026-12-14'
    try: parse_sbp('nothing here'); raise SystemExit('should fail')
    except ValueError: pass
    print('selftest ok')

def main(out):
    res = {'generated': datetime.datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%SZ'), 'sources': {}}
    for key, fn in [('SBP', fetch_sbp), ('ECB', fetch_ecb), ('BOC', fetch_boc)]:
        try:
            res['sources'][key] = fn(); print(key, 'ok', res['sources'][key]['date'])
        except Exception as e:
            print(key, 'FAILED:', e)
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    if not res['sources']: print('No official source worked; writing an empty file'); 
    json.dump(res, open(out, 'w'), indent=1)

if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == '--selftest': selftest()
    else: main(sys.argv[1] if len(sys.argv) > 1 else 'official-rates.json')
