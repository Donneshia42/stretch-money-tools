# Launch checklist — Stretch the Money, Honey tools

Use this the day you take the site live. The site itself is already built as a static folder: no backend, no monthly hosting bill required.

---

## A) Apply to these two affiliate programs first

Do this in the same sitting, even before the first visitor arrives. Approval is what turns the comparison buttons into paid links. Until then, the site automatically sends people to each company’s official page so nothing looks broken.

### 1. Northwest Registered Agent — apply first

- **Application form (start here):** [https://www.northwestregisteredagent.com/affiliate-program/signup](https://www.northwestregisteredagent.com/affiliate-program/signup)
- **Program overview:** [https://www.northwestregisteredagent.com/affiliate-program](https://www.northwestregisteredagent.com/affiliate-program)
- **Typical payouts** (from Northwest’s own affiliate pages, checked November 2026): **$150** per business formation, **$100** per standalone registered agent signup, plus smaller amounts for other add-ons.
- **Network:** Once approved, Northwest onboards affiliates into **AWIN**. Approval is often 1–2 business days (sometimes longer).
- **Questions:** affiliatemarketing@northwestregisteredagent.com
- **Useful to know:** They do not allow bidding on their brand name in paid search. Content about forming an LLC, registered agents, and privacy is a natural fit.

When you are approved, copy your tracking link into `config.js`:

```js
northwest: "https://PASTE-YOUR-AWIN-OR-NORTHWEST-LINK-HERE",
```

### 2. ZenBusiness — apply second

- **Official program page (start here):** [https://www.zenbusiness.com/affiliate-program/](https://www.zenbusiness.com/affiliate-program/)
- **Create an Awin publisher account, then apply inside the network:** [https://ui.awin.com/publisher-signup/en/awin](https://ui.awin.com/publisher-signup/en/awin)
- After Awin approves your publisher account, search for **ZenBusiness (US)** — merchant ID **102801** — and click **Join Programme**. Awin’s public program profile is at [https://ui.awin.com/merchant-profile/102801](https://ui.awin.com/merchant-profile/102801).
- **Typical payouts** (from ZenBusiness’s own affiliate page, checked November 2026): **$75** Starter, **$125** Pro, **$175** Premium, with a 30-day cookie. Higher tiers may open as volume grows.
- **Questions:** affiliates@zenbusiness.com
- **Useful to know:** Coupon/deal sites, cashback, and brand-name paid search are not allowed.

When you are approved, paste your tracking link into `config.js`:

```js
zenbusiness: "https://PASTE-YOUR-AWIN-ZENBUSINESS-LINK-HERE",
```

LegalZoom is already wired as an optional third card in `config.js` (`legalzoom`). You do not need it to launch. Apply later only if you want that button tracked too.

Also paste, when you have them:

```js
newsletter: "https://YOUR-BEACONS-OR-GHL-OR-SKOOL-LINK",
siteUrl: "https://your-real-domain.com",
```

If `newsletter` is still a `YOUR-…` placeholder, the signup box hides itself automatically. Update `siteUrl` and the `YOUR-DOMAIN` placeholders in `sitemap.xml` and `robots.txt` once the site has a real URL.

---

## B) Deploy for free in about two minutes

Pick **one** of these. You can always move later; it is just a folder of HTML, CSS, and JavaScript.

### Option 1 — Netlify Drop (fastest)

1. Open [https://app.netlify.com/drop](https://app.netlify.com/drop) and sign in (free account).
2. Drag the entire `stretch-money-tools` folder onto the page.
3. Netlify gives you a live URL immediately (you can attach a custom domain later).
4. After you edit `config.js` with affiliate links, drag the folder in again, or connect the folder to a GitHub repo for one-click updates.

### Option 2 — GitHub Pages on the `Donneshia42` account

1. Sign into GitHub as **Donneshia42**.
2. Create a new public repository (for example, `stretch-money-tools`).
3. Upload every file and folder inside `stretch-money-tools` (including `config.js`, `css/`, `js/`, `blog/`, `calculators/`, and `img/`).
4. Go to **Settings → Pages**. Under **Build and deployment**, set **Source** to **Deploy from a branch**, branch **main** (or `master`), folder **/ (root)**. Save.
5. Your site will be at `https://donneshia42.github.io/stretch-money-tools/` (or a custom domain if you add one). Relative links already work in a subfolder.

### Option 3 — Drop the tools into GoHighLevel

If you want the calculators and comparison cards inside an existing GHL funnel or website, use the standalone file **`ghl-embed.html`**.

- **Best method:** Upload `ghl-embed.html` as a hosted file (or to GitHub Pages / Netlify) and embed it in GHL with an iframe, for example:

  ```html
  <iframe src="https://YOUR-LIVE-URL/ghl-embed.html" style="width:100%;min-height:2400px;border:0;" title="Stretch the Money tools"></iframe>
  ```

- **Alternate method:** Open `ghl-embed.html`, paste your affiliate links in the clearly marked `SITE_CONFIG` block at the top of the script, then paste the whole file into a GHL custom-HTML / custom-code page. If a funnel step strips `<script>` tags, use the iframe method instead.

The three blog articles in `/blog/` are written as clean, standalone articles so you can also copy and paste them into the GoHighLevel blog.

---

## C) Weekly SEO blog routine (turn this on once the site is live)

Once the site has a public URL, a simple weekly routine will keep it growing:

1. **Pick one real question** a reader would type into Google, tied to the calculators you already have. Examples: “how to pay off Klarna faster,” “Arkansas LLC franchise tax due date,” “is Affirm better than a credit card for inventory,” “how to be your own registered agent in Arkansas.”
2. **Write or approve one 600–900 word article** in the same practical, no-hype voice as the three starter guides. Link to the BNPL calculator, the LLC calculator, or both, only where it genuinely helps.
3. **Publish it** as a new file in `/blog/`, add a card on `blog/index.html` and the home-page guide row, and add the URL to `sitemap.xml`. If you also publish in GoHighLevel, paste the same article there.
4. **Share it once** to the audience you already have (email, Facebook, or a short video pointing at one useful tip — not at “affiliate program”).
5. **Once a quarter**, re-check state LLC fees (they often change on July 1 or October 1) and the service prices in `config.js`. Arkansas’s official fee page is [https://www.sos.arkansas.gov/business-commercial-services-bcs/forms-fees/llc](https://www.sos.arkansas.gov/business-commercial-services-bcs/forms-fees/llc).

This is the autopilot content engine: the calculators do the work 24/7; the weekly article is what brings new searchers to them.

---

## Your first live-day checklist

- [ ] Apply to Northwest at the signup URL above.
- [ ] Apply to ZenBusiness via their program page, then Awin.
- [ ] Deploy the folder with Netlify Drop or GitHub Pages (or iframe `ghl-embed.html` in GoHighLevel).
- [ ] When affiliate links arrive, paste them into `config.js` (and into the `SITE_CONFIG` block in `ghl-embed.html` if you use that file). Redeploy.
- [ ] Paste your Beacons / GHL / Skool link into `newsletter` so the signup box appears.
- [x] Live URL is already set to `https://donneshia42.github.io/stretch-money-tools/` in `config.js`, `sitemap.xml`, and `robots.txt`. Update these if you later attach a custom domain.
- [ ] Open the live site on your phone and run both calculators once (add a sample BNPL plan, pick Arkansas in the LLC tool).
- [ ] Submit the sitemap in Google Search Console after the domain is live.

The one-step version if you only have ten minutes today: **deploy the folder to Netlify Drop, then submit the two affiliate applications.** Everything else can follow this week.
