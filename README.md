# Najd Tech · Bilingual shopping cart

**Arabic & RTL engineering　/　01**　 ·　 React · Vite

[Open interactive demo](https://ethanchen7vm.github.io/rtl-shopping-cart/?lang=en) · [العربية](https://ethanchen7vm.github.io/rtl-shopping-cart/) · [Reproduce the issue](https://ethanchen7vm.github.io/rtl-shopping-cart/?lang=en&baseline=1) · [Verification](#verification)

## Keep the cart when the language changes

The first two items in the bag cost SAR 1,588.00 together. A shopper adds a watch, closes the drawer and switches to Arabic. A language-dependent React key used to recreate the catalog and silently undo that purchase decision.

The comparison link opts into a reconstructed fault. The normal entry opens the repaired view.

**English / العربية**　Add to bag / أضف إلى السلة · Subtotal / المجموع

## Try it

1. Start in English. Mark **Titanium Watch** as a favorite and choose **Add to bag**. The watch adds SAR 1,849.00.
2. Press Escape. Switch to **العربية** and reopen the bag. Check for three units, the favorite and a subtotal of **SAR 3,437.00**.
3. Remove the watch. The two initial units should total **SAR 1,588.00** again. Close with Escape and try the unavailable item. The warning should leave the bag unchanged.

| Arabic bag after losing the watch | Arabic bag with all three units |
| --- | --- |
| ![Arabic bag after losing the watch](evidence/before.png) | ![Arabic bag with all three units](evidence/after.png) |

[Full preview](evidence/overview.png) · [Mobile capture](evidence/mobile.png)

## How it works

[shared.jsx](shared.jsx) controls the document language and direction. The default component key depends only on the reset counter. The comparison includes the language in that key, which destroys child state on every switch. The native dialog stores the opener before it moves focus.

[main.jsx](main.jsx) keeps quantities and favorites independent of translated names. Totals derive from numeric unit prices and counts. Quantities stay between zero and nine. A left-to-right `bdi` isolates each formatted amount inside the Arabic reading order.

## Verification

Use Node.js 24 with npm. The tests use an installed Chrome or Chromium browser, or an executable selected by `CHROME_PATH`. With no suitable system browser, run `npx playwright-core install chromium` after installing dependencies. The lockfile pins the dependency tree.

```sh
git clone https://github.com/ethanchen7vm/rtl-shopping-cart.git
cd rtl-shopping-cart
npm ci
npm run build
npm test
npm start
```

Open [the local demo](http://127.0.0.1:7101/) after starting the server. Stop it with Ctrl+C. The test suite launches a separate temporary server automatically.

The [browser test](test.mjs) records **10 named checks** in [the local run](evidence/checks.json) with Chromium 159.0.8154.113 on Windows and Node.js v24.22.3. The page-width check covers 320, 360, 390, 430, 768, 1024 and 1440 CSS pixels. See the log for the exact states checked at each size.

- `node test.mjs --capture` refreshes the local browser evidence after a build.
- `node test.mjs --online` exercises the hosted demo in a fresh browser context.

## Scope

The inventory and vector product illustrations are fixtures. Reset or reload starts a new cart. Checkout only shows a preview. No inventory holds, account sync or payment requests are involved.

An independent [VerisMetric](https://verismetric.com/) engineering example with synthetic data. [Browse all twelve projects](https://github.com/ethanchen7vm).
