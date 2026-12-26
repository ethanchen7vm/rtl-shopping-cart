[![Najd Tech · Bilingual shopping cart · 3 items · SAR 3,437](docs/cover.svg)](https://ethanchen7vm.github.io/rtl-shopping-cart/?lang=en)

# Keep the cart when the language changes

**Najd Tech**　 /　 Arabic & RTL engineering　 /　 01 of 12　 ·　 React · Vite

**[Open demo](https://ethanchen7vm.github.io/rtl-shopping-cart/?lang=en)** · [التجربة بالعربية](https://ethanchen7vm.github.io/rtl-shopping-cart/) · [Reproduce the issue](https://ethanchen7vm.github.io/rtl-shopping-cart/?lang=en&baseline=1) · [Visual walkthrough](https://ethanchen7vm.github.io/ethanchen7vm/rtl-shopping-cart/) · [شرح بالعربية](https://ethanchen7vm.github.io/ethanchen7vm/ar/rtl-shopping-cart/) · [Run tests](#verification)

The first two items in the bag cost SAR 1,588.00 together. A shopper adds a watch, closes the drawer and switches to Arabic. A language-dependent React key used to recreate the catalog and silently undo that purchase decision.

The comparison opens a deliberately reconstructed fault. The regular demo starts in the repaired state.

**Control labels**　Add to bag / أضف إلى السلة · Subtotal / المجموع

![Start · 2 items → Add watch · + SAR 1,849 → Switch to AR · SAR 3,437](docs/sequence.svg)

## Try it

1. Start in English. Mark **Titanium Watch** as a favorite and choose **Add to bag**. The watch adds SAR 1,849.00.
2. Press Escape. Switch to **العربية** and reopen the bag. Check for three units, the favorite and a subtotal of **SAR 3,437.00**.
3. Remove the watch. The two initial units should total **SAR 1,588.00** again. Close with Escape and try the unavailable item. The warning should leave the bag unchanged.

<table>
<tr>
<td width="50%" valign="top"><a href="evidence/before.png"><img src="evidence/before.png" width="100%" alt="In the comparison, the Arabic drawer drops the watch. The total goes back to SAR 1,588.00."></a><br><b>Reset reproduced</b><br>In the comparison, the Arabic drawer drops the watch. The total goes back to SAR 1,588.00.</td>
<td width="50%" valign="top"><a href="evidence/after.png"><img src="evidence/after.png" width="100%" alt="The drawer now opens from the other side and still shows three units and SAR 3,437.00."></a><br><b>Cart retained</b><br>The drawer now opens from the other side and still shows three units and SAR 3,437.00.</td>
</tr>
</table>

[Compare these states in the interactive viewer](https://ethanchen7vm.github.io/ethanchen7vm/rtl-shopping-cart/#frame-before) · [View all 7 screenshots](#screens)

## How it works

[shared.jsx](shared.jsx) controls the document language and direction. The default component key depends only on the reset counter. The comparison includes the language in that key, which destroys child state on every switch. The native dialog stores the opener before it moves focus.

[main.jsx](main.jsx) keeps quantities and favorites independent of translated names. Totals derive from numeric unit prices and counts. Quantities stay between zero and nine. A left-to-right `bdi` isolates each formatted amount inside the Arabic reading order.

### The key decision

React treats a different key as a different shop. Only Reset increments rev. Both language buttons now lead to the same mounted component, so the basket and favorites share one lifetime.

```jsx
<App key={baseline ? lang + rev : rev} ar={ar} t={t} />
```

[Read this block in shared.jsx](shared.jsx#L37) · [Follow the test](test.mjs)

## What can go wrong

| Condition | Reproduce | Expected result |
| --- | --- | --- |
| Language change | Two starting items plus the watch | All three items and the favorite remain. |
| Remove the watch | A bag worth SAR 3,437 | The subtotal goes back to SAR 1,588. |
| Quantity cap | Keep increasing the watch quantity | The watch stops at nine. The other products remain. |

## Screens

Headphones and a charger are already in the bag. Select the heart and add the Titanium Watch. Open any image at full size, or [follow the sequence with captions](https://ethanchen7vm.github.io/ethanchen7vm/rtl-shopping-cart/#viewer).

[![Najd Tech at desktop and mobile widths](docs/preview.png)](https://ethanchen7vm.github.io/ethanchen7vm/rtl-shopping-cart/#viewer)

[Original desktop view](evidence/overview.png)　 ·　 [Original mobile view](evidence/mobile.png)　 ·　 At 390 CSS pixels the drawer fills the phone and keeps the total and review control in the same view.

<table>
<tr>
<td width="33%" valign="top"><a href="evidence/added.png"><img src="evidence/added.png" width="100%" alt="The English drawer lists the watch above the two original items. Escape closes it and returns focus to the opener on desktop."></a><br><b>Third item</b><br>The English drawer lists the watch above the two original items. Escape closes it and returns focus to the opener on desktop.</td>
<td width="33%" valign="top"><a href="evidence/review.png"><img src="evidence/review.png" width="100%" alt="The review shows the same total and explicitly states that no order will be sent."></a><br><b>Order review</b><br>The review shows the same total and explicitly states that no order will be sent.</td>
<td width="33%" valign="top"><a href="evidence/arabic.png"><img src="evidence/arabic.png" width="100%" alt="The Arabic grid starts on the right. Discount text stays separate from the favorite button."></a><br><b>Arabic layout</b><br>The Arabic grid starts on the right. Discount text stays separate from the favorite button.</td>
</tr>
</table>

## Verification

Use Node.js 24 with npm. The [lockfile](package-lock.json) pins the dependency tree. Tests look for Chrome or Chromium, including an executable specified by `CHROME_PATH`. If needed, run `npx playwright-core install chromium` after installing dependencies.

```sh
git clone https://github.com/ethanchen7vm/rtl-shopping-cart.git
cd rtl-shopping-cart
npm ci
npm run build
npm test
npm start
```

Open [the local demo](http://127.0.0.1:7101/). Stop the server with Ctrl+C. Tests run their own temporary server.

The [browser test](test.mjs) recorded **11 named checks** in [the local run](evidence/checks.json) with Chromium 159.0.8154.113 and Node.js v24.22.3 on Windows. The page-width check covers 320, 360, 390, 430, 768, 1024 and 1440 CSS pixels. The log gives the exact states covered.

- `npm run capture` refreshes the local browser evidence after a build and copies the listed images to the static output.
- `node test.mjs --online` exercises the hosted demo in a fresh browser context.

## Scope

The inventory and vector product illustrations are fixtures. Reset or reload starts a new cart. Checkout only shows a preview. No inventory holds, account sync or payment requests are involved.

This is an independent VerisMetric example with synthetic data. Please use sample inputs.

## Test the cart across layouts

After adding the watch, close the drawer with Escape and check where focus returns. Switch languages, reopen the cart and compare the item count and total. The [bilingual UI test cases](https://verismetric.com/case-studies/rtl-validation/) show how to repeat these checks at different screen widths and which parts of a layout should stay in place.

---

**Keep exploring**　[Invoice Desk · Find the fifth invoice in either language](https://ethanchen7vm.github.io/ethanchen7vm/rtl-invoice-desk/)　 ·　 [PulseBoard · Recover a save after the connection drops](https://ethanchen7vm.github.io/ethanchen7vm/resilient-workspace/)

[All 12 case studies](https://ethanchen7vm.github.io/ethanchen7vm/)　 ·　 [Ethan on GitHub](https://github.com/ethanchen7vm)　 ·　 [Contact VerisMetric](mailto:ethan@verismetric.com)
