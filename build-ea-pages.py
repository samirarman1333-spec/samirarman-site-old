#!/usr/bin/env python3
"""Build one page per EA, the /ea/ index, sitemap.xml and robots.txt.

Everything comes from data/eas.json, so adding an EA later is one entry there.
Run from the repository root:  python3 tools/build-ea-pages.py
No dependencies, no build service: it writes plain HTML that gets committed.
"""
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'https://samirarman1333-spec.github.io/samirarman-site'
SITE_NAME = 'Samir Arman'
BUY = 99
RENT = 30

DATA = json.load(open(os.path.join(ROOT, 'eas-data.json'), encoding='utf-8'))

HEAD = '''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{canonical}">
<meta property="og:type" content="product">
<meta property="og:site_name" content="{site_name}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{canonical}">
<meta property="og:image" content="{site}/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{title}">
<meta name="twitter:description" content="{desc}">
<meta name="twitter:image" content="{site}/og.jpg">
<style>
:root{{--ink:#15201d;--faint:#5d6b66;--line:#e3e3de;--teal:#0f5c46;--bg:#faf9f5}}
*{{box-sizing:border-box}}
body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.65 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif}}
a{{color:var(--teal)}}
.wrap{{max-width:820px;margin:0 auto;padding:0 20px}}
header.site{{border-bottom:1px solid var(--line);background:#fff}}
header.site .wrap{{display:flex;align-items:center;justify-content:space-between;gap:16px;padding-top:14px;padding-bottom:14px}}
.brand{{font-weight:800;text-decoration:none;color:var(--ink);font-size:17px}}
.brand span{{display:block;font-weight:400;font-size:12px;color:var(--faint)}}
main{{padding:34px 0 60px}}
h1{{font-size:clamp(26px,4vw,38px);line-height:1.15;margin:0 0 10px}}
.meta{{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:0 0 18px;color:var(--faint);font-size:14px}}
.chip{{border:1px solid var(--line);border-radius:999px;padding:2px 10px;font-size:12px;font-weight:700;color:var(--teal);background:#fff}}
.price{{font-weight:800;color:var(--teal)}}
.btn{{display:inline-block;background:var(--teal);color:#fff;text-decoration:none;font-weight:700;padding:12px 20px;border-radius:10px}}
.btn.ghost{{background:#fff;color:var(--teal);border:1px solid var(--teal)}}
.note{{font-size:14px;color:var(--faint);margin:14px 0 0}}
.content h2{{font-size:22px;margin:30px 0 10px}}
.content h3{{font-size:18px;margin:24px 0 8px}}
.content p{{margin:0 0 12px}}
.content ul,.content ol{{margin:0 0 14px;padding-inline-start:22px}}
.content li{{margin:0 0 6px}}
.card{{background:#fff;border:1px solid var(--line);border-radius:14px;padding:20px 22px;margin:22px 0}}
.family ul{{list-style:none;padding:0;margin:10px 0 0;display:grid;gap:8px}}
.family li a{{text-decoration:none;font-weight:600}}
.family li span{{color:var(--faint);font-size:13px;margin-inline-start:8px}}
footer.site{{border-top:1px solid var(--line);padding:22px 0;color:var(--faint);font-size:14px}}
.consent{{position:fixed;inset-inline:0;bottom:0;background:#fff;border-top:1px solid var(--line);padding:14px 0}}
.consent .wrap{{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between}}
.consent p{{margin:0;font-size:14px;max-width:620px}}
.consent button{{font:inherit;font-weight:700;border-radius:9px;padding:9px 16px;cursor:pointer;border:1px solid var(--teal);background:var(--teal);color:#fff}}
.consent button.ghost{{background:#fff;color:var(--teal)}}
@media (max-width:620px){{.consent .wrap{{flex-direction:column;align-items:flex-start}}}}
</style>
</head>
<body>
<header class="site">
  <div class="wrap">
    <a class="brand" href="{site}/">Samir Arman<span>MQL4 / MQL5 developer</span></a>
    <a href="{site}/#eas">All my EAs</a>
  </div>
</header>
<main class="wrap">
'''

FOOT = '''</main>
<footer class="site">
  <div class="wrap">
    <p>{name} is my own product. It is sold and licensed on the MQL5 Market, where the licence, the activation limit and the buyer protection are handled. Nothing on this page is financial advice; test on a demo account before trading real money.</p>
    <p><a href="{site}/">Samir Arman - MQL5 developer</a> · <a href="{site}/ea/">All 35 EAs</a></p>
  </div>
</footer>
<div class="consent" id="consent" hidden>
  <div class="wrap">
    <p>I would like to count visits with Google Analytics, so I know which pages are read. Nothing is loaded or sent until you agree, and you can change your mind at any time.</p>
    <div>
      <button type="button" id="consent-accept">Allow analytics</button>
      <button type="button" class="ghost" id="consent-reject">No thanks</button>
    </div>
  </div>
</div>
<script src="{site}/consent.js"></script>
</body>
</html>
'''


def schema(e):
    return json.dumps({
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        "name": e['name'],
        "applicationCategory": "FinanceApplication",
        "operatingSystem": "MetaTrader %s" % ('5' if e['platform'] == 'MT5' else '4'),
        "description": e['meta_description'],
        "url": "%s/ea/%s.html" % (SITE, e['slug']),
        "brand": {"@type": "Brand", "name": SITE_NAME},
        "author": {"@type": "Person", "name": SITE_NAME},
        "offers": {
            "@type": "Offer",
            "price": str(e['price']),
            "priceCurrency": "USD",
            "url": e['url'],
            "availability": "https://schema.org/InStock",
        },
    }, ensure_ascii=False)


def family(e, all_eas, n=4):
    """Same platform, then anything else, never itself."""
    same = [x for x in all_eas if x['slug'] != e['slug'] and x['platform'] == e['platform']]
    other = [x for x in all_eas if x['slug'] != e['slug'] and x['platform'] != e['platform']]
    return (same + other)[:n]


def page(e, all_eas):
    title = "%s - %s expert advisor for MetaTrader %s | %s" % (
        e['name'], e['platform'], '5' if e['platform'] == 'MT5' else '4', SITE_NAME)
    canonical = "%s/ea/%s.html" % (SITE, e['slug'])
    body = e['description_html'] or (
        '<p>The MQL5 listing for this EA does not carry a written description yet. '
        'The product page has the current details and the demo.</p>')
    fam = ''.join(
        '<li><a href="/ea/%s.html">%s</a><span>%s</span></li>' % (x['slug'], x['name'], x['platform'])
        for x in family(e, all_eas))
    return HEAD.format(title=title, desc=e['meta_description'], canonical=canonical,
                       site=SITE, site_name=SITE_NAME) + '''<h1>{name}</h1>
<p class="meta"><span class="chip">{platform}</span> <span class="price">${price} USD to buy</span> <span>or ${rent} USD a month to rent on MQL5</span></p>
<p><a class="btn" href="{url}" rel="noopener" target="_blank">Buy or rent on MQL5</a></p>
<p class="note">This is my own listing as the developer. The MQL5 Market is where it is bought, and the price shown there is the one that counts.</p>
<div class="card content">
{body}
</div>
<div class="card family">
  <h2>Other EAs</h2>
  <ul>{fam}</ul>
</div>
<script type="application/ld+json">{schema}</script>
'''.format(name=e['name'], platform=e['platform'], price=e['price'], rent=RENT,
           url=e['url'], body=body, fam=fam, schema=schema(e)) + FOOT.format(site=SITE, name=e['name'])


def index_page(all_eas):
    title = "All 35 expert advisors - %s" % SITE_NAME
    desc = ("Every expert advisor Samir Arman publishes on the MQL5 Market: 35 EAs for MetaTrader 4 "
            "and MetaTrader 5, each with its own page.")
    rows = ''.join(
        '<li><a href="/ea/%s.html">%s</a><span>%s</span> <span>$%d USD</span> <a class="mql" href="%s" rel="noopener" target="_blank">MQL5</a></li>'
        % (e['slug'], e['name'], e['platform'], e['price'], e['url'])
        for e in all_eas)
    return HEAD.format(title=title, desc=desc, canonical="%s/ea/" % SITE, site=SITE,
                       site_name=SITE_NAME) + '''<h1>All 35 expert advisors</h1>
<p class="meta"><span>MetaTrader 4 and MetaTrader 5</span> <span>${buy} USD to buy or ${rent} USD a month to rent on MQL5</span></p>
<p>These are my own products. Each one is sold and licensed on the MQL5 Market; open a page below for what it does, its settings and the link to MQL5.</p>
<div class="card family"><ul class="ea-index">{rows}</ul></div>
<style>.ea-index{{list-style:none;padding:0;margin:0;display:grid;gap:10px}}
.ea-index li{{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:baseline;border-bottom:1px solid var(--line);padding-bottom:8px}}
.ea-index a{{text-decoration:none;font-weight:600}}
.ea-index span{{color:var(--faint);font-size:13px}}
.ea-index a.mql{{margin-inline-start:auto;font-size:13px}}</style>
'''.format(buy=BUY, rent=RENT, rows=rows) + FOOT.format(site=SITE, name='Every EA here')


def main():
    all_eas = sorted(DATA, key=lambda e: e['name'].lower())
    for e in all_eas:
        out_dir = os.path.join(ROOT, 'ea')
        os.makedirs(out_dir, exist_ok=True)
        open(os.path.join(out_dir, e['slug'] + '.html'), 'w', encoding='utf-8').write(page(e, all_eas))
    os.makedirs(os.path.join(ROOT, 'ea'), exist_ok=True)
    open(os.path.join(ROOT, 'ea', 'index.html'), 'w', encoding='utf-8').write(index_page(all_eas))

    urls = ['%s/' % SITE, '%s/ea/' % SITE] + ['%s/ea/%s.html' % (SITE, e['slug']) for e in all_eas]
    sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    sitemap += ''.join('  <url><loc>%s</loc></url>\n' % u for u in urls)
    sitemap += '</urlset>\n'
    open(os.path.join(ROOT, 'sitemap.xml'), 'w', encoding='utf-8').write(sitemap)
    open(os.path.join(ROOT, 'robots.txt'), 'w', encoding='utf-8').write(
        'User-agent: *\nAllow: /\n\nSitemap: %s/sitemap.xml\n' % SITE)
    print('wrote %d EA pages, the index, sitemap.xml (%d urls) and robots.txt' % (len(all_eas), len(urls)))


if __name__ == '__main__':
    main()
