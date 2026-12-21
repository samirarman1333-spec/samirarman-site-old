# Samir Arman — MetaTrader expert advisors

**Live site: <https://samirarman1333-spec.github.io/samirarman-site/>**

The public site for Samir Arman, an MQL4 and MQL5 developer: his 35 expert advisors on the MQL5
Market, and the paid work he does on other people's EAs — fixes, changes, product descriptions and
listing images. Every buy button goes to MQL5; nothing is sold anywhere else.

![The Arabic site, right to left, on a desktop](screenshot-ar-desktop.jpg)

| Arabic, mobile | English, desktop |
| --- | --- |
| ![Arabic on a phone](screenshot-ar-mobile.jpg) | ![English on a desktop](screenshot-en-desktop.jpg) |

## What it is

One page, plain static files. No build step, no framework, no database, no cart and no accounts.

- Six languages: English, Arabic, Russian, Spanish, Chinese and Portuguese. The first visit follows
  the visitor's browser language, the switch in the header remembers the choice, and `?lang=ar`
  works as a link.
- Arabic is a full right-to-left layout, not a translation bolted on: the header, the cards, the
  35-row list, the price table, the form and the footer all mirror, and the page sets `dir="rtl"`.
- Analytics are consent-gated. The Google tag is not requested until the visitor presses Allow;
  before that there is no request, no cookie and no ping, and a withdrawal clears the cookies.
- The request form is a Google Form in the owner's own account, embedded in an iframe.

## Files

```
index.html    the page, with the English copy written into it
style.css     all of the styling, including the right-to-left rules
app.js        puts the order form in place, and switches language
i18n.js       the five translation maps
consent.js    the analytics consent gate
.nojekyll     tells GitHub Pages to serve the files as they are
screenshot-*.jpg  the screenshots in this README
```

## Editing the words

The English copy lives in `index.html`, inside the markup, so the page still reads without
JavaScript. Every translatable node carries a `data-i18n="..."` key. Change the English text in
`index.html`; the keys stay as they are.

A translation is a map in `i18n.js`: the same keys, the values in that language, `__name` for the
name of the language and `__rtl: true` for a right-to-left one. Add or remove a map and the header
switch follows on its own. Product names, MT4 and MT5 stay in Latin script in every language.

## The order form

The form is a Google Form embedded in an iframe, with the responses collected in a Google Sheet in
the same account. The embed URL is on the iframe's `data-form-src` attribute in `index.html`. While
it still reads `FORM_EMBED_URL`, `app.js` hides the iframe and says the form is not connected.

## Analytics

`consent.js` holds the GA4 measurement ID in one constant. Leave it as the placeholder and nothing
loads at all. With an ID in place the tag is injected only after the visitor allows analytics,
advertising signals stay denied, and the footer link lets them change their mind later.

## Hosting

GitHub Pages, from the `main` branch, repository root. Push to `main` and the site is live a minute
later.
