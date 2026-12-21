# samirarman-site

The one-page site for Samir Arman: his 38 MQL4/MQL5 expert advisors, and the paid work he does
on other people's EAs.

Plain static files. No build step, no framework, no tracking, no cookies.

```
index.html          the page, with the English copy written into it
style.css    all of the styling
app.js       puts the order form in place, and switches language
i18n.js      the translation map (Arabic goes here)
.nojekyll           tells GitHub Pages to serve the files as they are
```

## Editing the words

The English copy is in `index.html`, inside the markup, so the page still reads without
JavaScript. Every translatable node carries a `data-i18n="..."` key. Change the English text in
`index.html`; the keys stay as they are.

## Adding Arabic

1. Open `i18n.js`. The full list of keys, with the current English, is in the comment.
2. Uncomment the `ar` map, keep the keys exactly, write the Arabic values.
3. Keep `__name: 'العربية'` and `__rtl: true`.
4. Nothing else changes: `app.js` sees the second map, shows a language switch in the header,
   and sets `dir="rtl"` on the page. Styles are already direction-agnostic.

Arabic specifics that need a decision, not a translation:

- EA names, MQL5 links and platform names (MT4, MT5) stay in English.
- The Telegram link belongs above the form on the Arabic page.
- The Arabic should be written by hand, not machine translated.

## The order form

The request form is a Google Form embedded in an iframe, with responses collected in a Google
Sheet. The embed URL is on the iframe's `data-form-src` attribute in `index.html`. While it still
reads `FORM_EMBED_URL`, the form is not wired: `app.js` hides the iframe and says so.

To change the form later, replace that one attribute with the new embed URL
(`https://docs.google.com/forms/d/e/<ID>/viewform?embedded=true`).

## Publishing on GitHub Pages

Nothing here is published yet. When Samir approves the page:

1. Repository → Settings → Pages.
2. Source: *Deploy from a branch*. Branch `main`, folder `/ (root)`. Save.
3. The site appears at `https://<owner>.github.io/<repo>/` within a minute or two.
4. A custom domain is added in the same panel, after the DNS record exists at the registrar.

`<meta name="robots" content="noindex">` is in the head so the page does not get indexed before
it is finished. Remove that line when the site goes public on its own domain.

## What is still a placeholder

- `[year]` in the About section: the year Samir started writing MetaTrader code.
- The About photo: a plain-background photo of him, or his MQL5 seller page header instead.
- The published email address: a new address on the domain, forwarded to his Gmail.
- The product links in the gallery: the MQL5 product IDs came from the 20 December seller-page
  audit and each one should be confirmed once against the live page before publishing.
- Product cover images: the 35 logos in `` are crops from Samir's phone screenshots
  of his seller page, so they are soft and used small (88 px on cards, 30 px in the list). The
  originals, when he sends them, go in `original/` and replace the crop file by file;
  see `README.md`.
