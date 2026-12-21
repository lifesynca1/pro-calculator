# Pro Calculator — build & publish guide

One project builds everything:

| Output | Tool | Where it ends up |
|---|---|---|
| Website (5 tool pages + privacy/terms, SEO-ready, installable) | plain HTML in `web/` | GitHub Pages (free) |
| Android **APK** | Capacitor | `downloads/ProCalculator.apk` on your website |
| Android **AAB** (Google Play) | Capacitor | GitHub → Actions → run → Artifacts → `google-play-aab` |
| Windows **EXE** installer | Electron | `downloads/ProCalculator-Setup.exe` on your website |

On the **website** the **Download** button sits in the header next to ⓘ About. Inside the **Android/Windows apps** that header button is hidden; the same download window opens from ⓘ About → *Download for other devices*, and About also has *Use online (website)*.
The download window that
detects their device, recommends the right file, and also offers the other device's file
(plus *Copy link* / *Share*) so they can download on one device and move the file to another.

## One-time setup — everything happens in your web browser (nothing to install)

GitHub's free cloud computers do all the building. Your laptop only needs a browser.

1. **Account + repository.** Sign up at github.com, then **New repository** → name `pro-calculator` → **Public** → Create.
2. **Upload the project.** Unzip this zip (about 1.4 MB, you can delete it afterwards), open your repository → **Add file → Upload files**, and drag in
   *everything inside the unzipped folder* (including the `.github`, `web`, `electron`, `scripts`, `assets`, `build` folders and the loose files). Press **Commit changes**.
3. **Turn on the website.** Repository → **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. **Create the Android signing key (once).**
   * GitHub profile picture → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
     Name it `procalc`, Repository access: **Only select repositories → pro-calculator**, Permissions → **Repository permissions → Secrets: Read and write**. Generate and copy the token.
   * Repository → **Settings → Secrets and variables → Actions → New repository secret**. Add two secrets:
     `GH_PAT` = the token you just copied, and `ANDROID_KEYSTORE_PASSWORD` = a strong password you choose (letters and numbers only). **Write this password down.**
   * Repository → **Actions → "Create Android signing key (run once)" → Run workflow.** When it is green, open the run and **download the artifact `keystore-backup-KEEP-SAFE`**; keep that file and your password somewhere safe (e.g. Google Drive + a password manager).
     You can now delete the `GH_PAT` secret and the token.
   * Do this **before** the first build. Without a fixed key, every build would be signed differently and users could not update the app.
5. **Build everything.** Repository → **Actions → "Build apps and deploy website" → Run workflow.** Takes about 10–15 minutes.
   * Your website appears at `https://<your-username>.github.io/pro-calculator/` (shown in the *deploy* step).
   * The **Android APK and Windows EXE are on that website** (Download button). 
   * The **AAB for Google Play** is in the run page → *Artifacts* → `google-play-aab` (download it from there).

Every later change you upload to `main` rebuilds and republishes everything. Raise `"version"` in `package.json` for each release.

## Your own domain
Repo → Settings → Pages → Custom domain. Then add a repository **variable** (Settings → Secrets and variables → Actions → Variables) named `SITE_URL` with your address, e.g. `https://calc.example.com/`.
The apps use this address for the ⓘ About → *Use online (website)* and *Download for other devices* buttons. Without the variable it defaults to `https://<username>.github.io/<repo>/`.

## Google Play
Create a Play Console account (one-time fee), create an app, upload `ProCalculator.aab` from the workflow artifacts,
and fill in the store listing and privacy policy. The first review usually takes a few days.

## Windows warning
Without a paid code-signing certificate, Windows SmartScreen shows "Unknown publisher". Users choose **More info → Run anyway**.
(The download window tells them this.) A code-signing certificate removes the warning.

## Notes
* GitHub Pages limits each file to 100 MB; the installer is about 80 MB. If it grows beyond that, host the EXE on
  Cloudflare R2 / your own server and change `file:` in `web/index.html` (`const DL=`).
* The online currency-rate update works on the website and in the apps (it is blocked only inside Claude's preview).
* iPhone/iPad cannot install APK/EXE; the download window shows "Add to Home Screen" instructions instead.
* Android build uses Capacitor 7 (Node 22, Java 21). Windows build uses Electron + electron-builder.

## Try locally
* Website: `npm install` then `npm run serve`
* Windows desktop app: `npm install` then `npm start`
* Windows installer: `npm run dist:win` (output in `dist/`)

* **Rotate button** (phones and tablets only; never in the Windows app or on a large-screen website). Two modes: **Manual** (the default: tap = flip landscape ↔ portrait) and **Auto** (tap = lock / unlock the sensor). **Press and hold** switches between the two modes. On the Android app it uses the real sensor lock through `@capacitor/screen-orientation`; in a phone browser it falls back to rotating the layout.
* About → **Download** works everywhere; on the website the header also has a Download button; in the apps About also has **Use online (website)**.

## Website pages and SEO
The website is **one page per tool**, each with its own address, title, description, headings, FAQ and structured data:

| Page | Address |
|---|---|
| Scientific calculator (home) | `/` |
| Programmer calculator | `/programmer-calculator.html` |
| Unit and currency converter | `/unit-converter.html` |
| EMI, percentage, BMI and date calculators | `/calculator-tools.html` |
| Scan and solve | `/scan-and-solve.html` |
| Privacy Policy, Terms of Use | `/privacy.html`, `/terms.html` |

`sitemap.xml`, `robots.txt`, canonical links, Open Graph / Twitter cards and `FAQPage` markup are included.
The address placeholders are filled in automatically during the build (see "Your own domain").

**To get search traffic:**
1. Use a **custom domain** (for example `procalculator.com`). On `username.github.io/repo/` the `robots.txt` and `sitemap.xml` are not at the domain root, which search engines expect.
2. Add the site to **Google Search Console** and **Bing Webmaster Tools**, verify it, and submit `https://your-domain/sitemap.xml`.
3. Edit the text on each page (the `pages` section of `scripts/generate-pages.py`) so it matches how people search. Add more pages over time (for example "binary to decimal converter" or "EMI calculator").
4. Get links from other sites, and share the pages (the preview card uses `icons/og-image.png`).
5. Keep the pages fast. They already load one shared CSS and one shared JS file.
6. If you add analytics or ads later, update `privacy.html` first.

## Changing the website text
Pages are generated from `scripts/generate-pages.py` (source layout: `scripts/src_index.html`). Ask Claude to regenerate and re-zip after changes. You never need to run it yourself.

## Search-intent landing pages (71 pages)
Besides the 5 main tool pages, the website has one page for each thing people search for. Each page opens the exact tool, already set up, and shows only what the visitor needs:

* **Currency** – `usd-to-pkr.html`, `eur-to-pkr.html`, `gbp-to-pkr.html`, `aed-to-pkr.html`, `sar-to-pkr.html` ... (16 pages for Pakistan) and 12 world pairs such as `usd-to-eur.html`, `gbp-to-usd.html`. The converter opens on Currency with the right pair selected.
* **Units** – `marla-to-square-feet.html`, `kanal-to-marla.html`, `tola-to-gram.html`, `maund-to-kg.html` and world units such as `cm-to-feet.html`, `kg-to-lbs.html`, `celsius-to-fahrenheit.html` (27 pages). Each has a reference table and the formula.
* **Number bases** – `binary-to-decimal.html`, `hex-to-decimal.html` ... (8 pages). The programmer calculator opens with the right base selected.
* **Everyday calculators** – `age-calculator.html`, `emi-calculator.html`, `percentage-calculator.html`, `bmi-calculator.html`, `discount-calculator.html`, `date-difference-calculator.html`, `date-calculator.html`, `tip-calculator.html` (8 pages). Only that one calculator is shown at the top.

All are listed in `sitemap.xml` and linked from the main pages. The Android/Windows apps do not include them (they are removed during the app build).
Pages are produced by `scripts/generate-pages.py` (the lists of currencies, units and calculators are near the bottom of that file).

**Tips:** add new pages gradually and make each one genuinely useful (the pages already include formulas, tables, examples and FAQs). Check Google Search Console after a few weeks to see which searches bring visitors, then add more of those.

## Currency rates (important)
* When a visitor is online, the converter downloads market rates automatically on every visit, again every 30 minutes while the page is open, when the tab becomes active, and when the connection returns. It tries three free rate services in turn (a free currency API on jsDelivr, the same API on Cloudflare, then ExchangeRate-API). Rates are mid-market rates and are saved on the device for offline use.
* These are **close to, but not identical to, Google's rates**. Google does not offer a public rate service, and copying its pages is not allowed, so exact matching is not possible. Different providers (Google, banks, SBP, the open market) always differ slightly. If you need hourly rates with a service-level guarantee, use a paid provider (for example Open Exchange Rates or Fixer) through a small server so the key stays secret; Claude can set that up.
* A visitor can still correct any single rate with the pencil icon; **Reset** goes back to the live rates.
* Offline, the built-in snapshot is only an estimate and is labelled as such.
* The converter result box is editable too: type in either box and the other updates.

## Credits for exchange rates
Under every currency converter the app shows where the current rates came from, with a link:
* **Live rates:** "Currency API (fawazahmed0)" (github.com/fawazahmed0/exchange-api) or "Rates By Exchange Rate API" (exchangerate-api.com). The free ExchangeRate-API feed requires this credit link, so please keep it.
* **Offline estimate:** "State Bank of Pakistan" (sbp.org.pk).
The same credits are on each currency page, in the FAQ, and in `privacy.html`. If you change the rate service in `scripts/src_index.html` (`RSRC`), update the credit text and link in the same place (`SRCURL` and `srcNote`).

## Official sources per currency
Under the converter, the app now shows credits that match the **pair on screen**:
* **Data:** the live rate service that really supplied the numbers (Currency API or Rates By Exchange Rate API), or the offline estimate.
* **Official central banks:** the central bank of each currency in the pair, with a link (for example Federal Reserve for USD, State Bank of Pakistan for PKR, Saudi Central Bank for SAR, European Central Bank for EUR, Bank of England for GBP, Reserve Bank of India for INR). The State Bank of Pakistan is shown only for pairs that include PKR.
* **Official fixed rates:** currencies the central banks peg to the US dollar (SAR 3.75, AED 3.6725, QAR 3.64, BHD 0.376) always use that official rate, even if a live feed shows a tiny difference.
To add a currency or change a link, edit `AUTH` / `PEG` in `scripts/src_index.html` and `AUTHP` / `PEGP` in `scripts/generate-pages.py`.

**Not yet done:** the live numbers still come from the rate services above, not directly from each central bank, because most central banks (the State Bank of Pakistan, Saudi Central Bank and others) publish PDFs or web pages but no public data feed that a browser can use. A later step can be a scheduled job on GitHub that reads the official publications into a small file on your site; this needs checking against each bank's real page format first.

## Official central-bank rates (new)
The converter now prefers the **official rate of the country's own authority**, and always shows which source it used:

| Pair involves | Source used | Notes |
|---|---|---|
| PKR (with USD, EUR, GBP, SAR, AED, JPY, CNY, CAD, AUD, CHF ... as published) | **State Bank of Pakistan** interbank rates | read from SBP's `IBF_Rates.pdf` |
| EUR (with any currency in the ECB list) | **European Central Bank** reference rates | |
| CAD (with any currency in the Bank of Canada list) | **Bank of Canada** | |
| SAR, AED, QAR, BHD with USD | the central bank's **official fixed rate** | no feed needed |
| anything else (GBP, INR, JPY, AUD ...) | market data, **clearly labelled**, plus links to the currency's central bank for reference | their central banks offer no simple public data feed yet |

A pair that includes PKR is the only one that ever shows the State Bank of Pakistan. Official data older than 8 days is ignored and the app says it is using market data instead.

### How it works
A small scheduled job on GitHub (`.github/workflows/official-rates.yml`, every 6 hours) runs `scripts/fetch-official-rates.py`, which downloads the central-bank publications and saves `official-rates.json` on a branch called `data`.
The website and apps read that file (`https://raw.githubusercontent.com/<you>/<repo>/data/official-rates.json`) when the visitor is online, and keep the last copy for offline use.
It does not rebuild the apps or the website.

### One-time setup (in the browser)
1. Repository -> **Settings -> Actions -> General -> Workflow permissions -> Read and write permissions** -> Save.
2. Repository -> **Actions -> "Refresh official exchange rates" -> Run workflow**. Open the run and check each line: `SBP ok`, `ECB ok`, `BOC ok`. A source that says `FAILED` is simply skipped; send the log to Claude and the parser can be fixed.
3. Run the main build once (so the apps and website know where to read the file). If you use a custom host for the file, add a repository variable `RATES_URL`.

**Honest limits:** the parsers were tested against sample data only; the real central-bank pages could not be opened while this was written, so the first run on GitHub may need a small fix. The Bank of England, Federal Reserve, RBI, Bank of Japan, RBA and others can be added the same way once their formats are checked.
