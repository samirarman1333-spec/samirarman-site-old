# Where the product logos live

`assets/logos/<slug>.webp` — the files the page actually uses. 226 × 226 px, square, cut from
Samir's own phone screenshots of his MQL5 seller page on 21 Dec 2026. They are soft: they came
from small on-screen tiles, so they are used at 88 px (featured cards) and 30 px (the full list),
never larger.

`assets/logos/original/` — the drop-in place for the original logo files, once Samir sends them.

## Swapping in an original

1. Save his file as `assets/logos/original/<slug>.png` (or `.jpg` / `.webp`, keep the slug).
2. Convert it to a square 400 × 400 WebP, cropped, not stretched:
   `magick original/<slug>.png -resize 400x400^ -gravity center -extent 400x400 -quality 90 ../<slug>.webp`
3. Nothing in the HTML changes: the page reads `assets/logos/<slug>.webp`.

The eight featured products are the ones worth replacing first: Hedging Forex EA1, Forex Safety,
Golden Gap Zone Recovery, Golden Gap Hunter, Gold Smart EA X2, Smart Pending Breakout EA,
Arman Gold Sniper, Arman Flying Martingale.

## Slugs

| slug | product | product ID |
| --- | --- | --- |
| hedging-forex-ea1 | Hedging Forex EA1 | 37433 |
| hedging-forex-ea4 | Hedging Forex EA4 | 38336 |
| the-king-hedging-forex | The king Hedging Forex | 58170 |
| ninja-forex-ea | Ninja Forex EA | 92363 |
| arman-flying-ea-x3 | Arman Flying EA X3 | 92625 |
| forex-safety | Forex Safety | 77914 |
| mosalah-ea | MoSalah EA | 73528 |
| forex-safety-ea2 | Forex Safety EA2 | 78655 |
| golden-gap-zone-recovery | Golden Gap Zone Recovery | 160963 |
| gold-gap-trading-ea | Gold Gap Trading EA | 160392 |
| smart-hedging-armor-mt5 | Smart Hedging Armor MT5 | 186707 |
| hedging-forex-ea1-mt5-ar | Hedging Forex EA1 MT5 AR | 169576 |
| golden-gap-hunter | Golden Gap Hunter | 160732 |
| recovery-zone-ea5 | Recovery Zone EA5 | 138526 |
| the-king-hedging-forex-2r-mt5 | The king Hedging Forex 2R MT5 | 175501 |
| the-top-king-hedging-forex | The Top king Hedging Forex | 139972 |
| arman-gold-sniper-mt5 | Arman Gold Sniper MT5 | 203003 |
| arman-flying-different | Arman Flying Different | 115993 |
| the-king-hedging-forex-2r | The king Hedging Forex 2R | 139034 |
| gold-hedging-ea | Gold Hedging EA | 174088 |
| forex-dream-x | Forex Dream X | 164397 |
| smart-pending-breakout-ea | Smart Pending Breakout EA | 147896 |
| currency-strength-master-ea | Currency Strength Master EA | 152409 |
| gold-smart-ea-x2 | Gold Smart EA X2 | 168758 |
| arman-flying-martingale | Arman Flying Martingale | 164736 |
| smart-hedging-armor | Smart Hedging Armor | 186397 |
| xau-smart-grid-pro | XAU Smart Grid Pro | 194659 |
| gold-synergy-pro | Gold Synergy Pro | 174309 |
| smart-counter-grid-pro | Smart Counter Grid Pro | 143392 |
| market-pressure-sensor-pro | Market Pressure Sensor Pro | 163936 |
| hedge-gold-smart-arman | Hedge Gold Smart Arman | 201949 |
| arman-gold-sniper | Arman Gold Sniper | 202416 |
| xau-smart-trend-ea-x1 | XAU Smart Trend EA X1 | 186046 |
| gold-martingale-smart-ea | Gold Martingale Smart EA | 191070 |
| btc-usd-smart-ea-x1 | Btc Usd Smart EA X1 | 215405 |

Three products have no logo yet, because the screenshots did not show them: Btc Usd Smart EA
(146906), Gold Smart EA X1 (185853), Gold Smart EA AR X (166027). Their rows in the full list
carry a dashed placeholder square until a logo arrives.
