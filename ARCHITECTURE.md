# Walletti — how the code is organised

> **بالعربي باختصار:** التطبيق ملف HTML واحد يُبنى من مجلد `src/`. كل ملف في `src/js` مسؤول عن قسم واحد.
> قبل أي تعديل: `npm run lint` (يكشف الأخطاء الحقيقية) ثم `npm test` (يشغّل التطبيق ويجرّبه كما يفعل المستخدم).
> لرفع الإصدار: `python3 tools/bump.py 6.4`.

## 1. The big picture

- One offline web app, plain JavaScript/HTML/CSS, **no framework, no runtime dependencies**.
- `build.py` joins the files listed in `src/ORDER` into **one** `index.html`. The same file is the website,
  the Android app (`apk-source/assets/`) and the iPhone app (`ios-app/`). The native shells only add
  haptics, notifications, widgets and Siri.
- All files in `src/js` run in **one shared global scope**, in the order of `src/ORDER`. A file may use
  anything defined by a file before it. At *run time* (inside functions) it may also use later files.

## 2. Files (in load order)

| File | What lives there |
|---|---|
| `head.html`, `body.html`, `foot.html` | page skeleton; `foot.html` closes the single `<script>` |
| `css/app.css` | all styles (light/dark via CSS variables `--accent`, `--surface`, …) |
| `00-i18n.js` | `I18N.en` / `I18N.ar` strings, `T(key, ...args)` |
| `01-store.js` | the data model `S`, defaults, `save()`, IndexedDB/localStorage, AES-GCM encryption |
| `02-engines.js` | money helpers: balances, currency `conv()`, loans schedule, recurring, budgets |
| `03-ui.js` | UI state `U`, `render()` (the one entry point that redraws a tab), `SUBS`, toasts, haptics, `explain()` |
| `10-transactions.js` | Transactions tab |
| `11-stats.js` | Statistics tab, charts |
| `12-accounts-loans.js` | Accounts and Loans tabs, `acctForm()` |
| `13-budget-txform.js` | Budget tab and the add/edit transaction form |
| `14-more-data.js` | More tab: settings, backup/restore, export |
| `15-lock.js` | passcode / biometric lock |
| `15b-cat-icons.js` | emoji → line-icon map for categories |
| `16-events-icons.js` | modal (`openModal`/`closeModal`), global click handling, `MSECS` (More tiles), icons |
| `17-gestures.js` | swipe actions, long-press menu, multi-select (`SW_SEL`, `GDEF`, `GACT`) |
| `18-a11y.js` | accessibility names and roles |
| `20-scan.js` | receipt OCR (Tesseract, on device) |
| `21-insights-entry.js` | insights, what-if, quick & voice entry, duplicates |
| `22-prices-smart.js` | price tracker, smart lists |
| `23-today-onboard.js` | Today (home) view, onboarding |
| `24-bank-sync-profiles.js` | bank SMS review queue, sync between devices (`SYNC_ARR`), profiles |
| `25-money.js` | net worth, "ask", monthly report, envelopes, bills, challenges |
| `26-assets.js` | Assets sub-tab: records, valuation, rates, breakdowns, group/sort/search/filter |
| `27-khums.js` | Khums sub-tab (Sistani rules by default): Hijri year, per-person calculation, payments, PDF |
| `28-guide.js` | App guide in More (chapters, search) |
| `29b-wealth.js` | Accounts › Overview (`wData(who, E)` at any day, `wx()` details sheets), Cash per family member (`accScope()`), sub-tab editor |
| `29f-iou.js` | Loans between accounts: the transfer switch (`t.iou`), the account-page box and list line. Core in 02: `isIou`, `iouPairs(id, upTo, skip)`, `iouSum`, `accTotal(id, upTo)` = cash + lent − borrowed, used by the Cash list, Overview (`wData`), explain, `accNet*` and khums |
| `29e-tab-order.js` | Settings › Tabs order: bottom tabs (`S.settings.tabOrder`, `tabsOrd()` in 03) and every tab's sub-tabs (`SUBVIEWS` + `subOrder()` in 03, edited with `subTabsEditor`) |
| `29d-asset-files.js` | Asset attachments: `a.att = [{id, k, d}]` photos in the on-device photo store (encrypted like receipts), types `ATK`, `photoIdsUsed()` for backup and the start-up clean-up |
| `29c-compare.js` | Statistics › Compare (`renderCompare`, `cmpOn()`; every other screen gets today's figures from `cmpCtx()`). Compare months / years: periods (`pRange`, `pEnd`, `pList`), `U.cmp` + `cmpCtx()`, the compare bar, `dl()` change badges, the months/years table, asset snapshots `S.wSnap` + `wAssetsAt(E)`, `cashEnd()` |
| `29-card.js` | card account with cash in hand: total · on the card · cash with you (`cardSplit()`) |
| `30-app-icons.js` | the 100 home-screen icon variants |
| `99-boot.js` | `startApp()` — runs last |

## 3. Data

- **`S`** — everything that is saved (one object, saved by `save()`): `settings`, `accounts`, `groups`,
  `categories`, `tx`, `loans`, `recurring`, `templates`, `budgets`, `goals`, `prices`, `assets`,
  `challenges`, `khP` (khums persons), `khY` (closed khums years), `nwHist`, …
- **`U`** — screen state that is **not** saved (current tab, sub-tab, open view, search text, open filters).
- Every array item has a unique `id` (`uid()`); edited items get `mt = Date.now()` so sync can merge.
- A new array that must sync between devices: `SYNC_ARR.push('name')` (see `25-money.js`, `27-khums.js`).
- Dates are strings `YYYY-MM-DD` (`todayS()`, `parseD()`, `ymd()`). Money is stored with its currency; convert
  with `conv(amount, cur)` to the main currency `MAIN()`.

## 4. Drawing the screen

1. Something changes `S` or `U`, then calls `save()` (if `S` changed) and `render()`.
2. `render()` picks the tab function (`renderAccounts`, `renderBudget`, …). Each builds an HTML string with
   template literals, sets `$('main').innerHTML`, then binds `onclick` handlers.
3. Always pass user text through `esc()` before putting it in HTML.
4. Strings: add both `I18N.en` and `I18N.ar` keys (`Object.assign(I18N.en, {...})` at the top of a feature file).
   **Key names must be unique.** The linter catches duplicates inside one object; across files, search first.

## 5. Extension points (hooks)

Newer features add to older screens through **named hooks**. Older code calls each hook at one fixed place.
Functions are never wrapped or replaced: the linter refuses that (`no-func-assign`).

```js
hook('goals:after', () => { $('main').insertAdjacentHTML('beforeend', chCardHTML()); chBind(); });
hook('today:top', d => '<div class="banner">…</div>');            // HTML hooks return a string
addSubView('budget', {id: 'env', label: 'bEnv', render: () => renderEnv()}, 'goals');   // a new sub-tab
```

- `runHooks(name, ...args)` calls every registered function. If one throws, the error is reported
  (the tests see it) and the screen still draws.
- `hookHTML(name, ...args)` joins the HTML the functions return.
- `addSubView(tab, view, beforeId)` adds a sub-tab to `SUBVIEWS[tab]`. The sub-tab bar and the swipe order
  (`SUBS`) are both built from this list.

| Hook | Called in | Arguments | Used by |
|---|---|---|---|
| `report:after` | `renderReport` (11) | — | monthly report button (25) |
| `goals:after` | `renderGoals` (11) | — | challenges card (25) |
| `today:top` *(HTML)* | `renderToday` (23), top | `d` | "last month's report" banner (25) |
| `today:beforeList` *(HTML)* | `renderToday`, before today's list | `d` | "ask" card (25) |
| `today:bind` | `bindToday` (23), end | `d` | ask card, banner taps (25) |
| `accounts:top` *(HTML)* | `renderAccounts` (12), before the hero | — | family-member bar of the Cash tab (29b) |
| `assetForm:fields` *(HTML)* / `assetForm:bind` / `assetForm:save` | `assetForm` (26): before khums, after wiring, before storing | asset / asset / new asset | attachments box (29d) |
| `assetView:body` *(HTML)* / `assetView:bind` | `assetView` (26): after the details table, end | asset | attachments gallery + quick add (29d) |
| `assets:after` | `renderAssets` / `asListUpd` (26), end | — | — (free) |
| `accounts:after` | `renderAccounts` (12), end | — | net worth incl. assets (26); 💳/💵 line under card accounts (29) |
| `account:after` | `renderAccountDetail` (12), end | account | the account's assets card (26); card/cash box (29) |
| `explain:after` | `explain` (03), before the count-up | `kind`, modal | assets in net-worth explanation (26) |
| `reminders` | `buildReminders` (01), before sorting | `out`, today, end | khums reminders (27) |
| `acctForm:fields` *(HTML)* | `acctForm` (12), before "leave out" | account | khums owner select (27); card/cash switch (29) |
| `acctForm:save` | `acctForm` save, before it is stored | account | khums owner (27); `split`, `splitFrom` (29) |
| `txForm:fields` *(HTML)* | `txForm` (13), before the note | `t`, type | card/cash boxes row (29) |
| `txForm:bind` | `txForm`, after its listeners | `t`, type | shows the boxes for the chosen accounts (29) |
| `txForm:keep` | `txForm` `keep()` — before every redraw/save | `t` | remembers the ticks (29) |
| `txForm:build` | `txForm` `build()`, the saved object `o` | `t`, `o`, type | writes `cardDep` / `cash` (29) |

| Sub-views | Tab | Added by |
|---|---|---|
| `overview` (first), `assets`, `khums` | accounts | 29b, 26, 27 |

Users can rename and reorder sub-tabs (`S.settings.subCfg[tab] = {order, names}`); always build bars with `subBarHTML()` and pick the default with `subFirst(tab)`.
| `env`, `bills` | budget (before `goals`) | 25 |

To extend a screen that has no hook yet: add one `runHooks('screen:place', …)` line to the old function,
add a row to this table, then register from your feature file.

## 6. Everyday commands

```bash
npm install            # once: prettier + eslint (development only — nothing is added to the app)
npm run lint           # real mistakes: undefined names, names defined twice, duplicate keys, unreachable code
npm run format         # re-indent code (layout only)
npm test               # lint + format check + every browser test in tests/*.test.js
python3 tools/bump.py 6.4   # set the version everywhere it appears
```

`tools/same-ast.js old/ new/` proves that a reformat changed layout only (it compares program structure).

## 7. Tests

- `tests/*.test.js` each open the app in headless Chromium on their own port, use it like a person
  (tap, swipe, type) with **made-up data**, and print `PASS` / `FAIL`. `tests/run.sh` runs them all.
- A new feature gets a test in the matching file (or a new `*.test.js` on a new port).
- Never put real personal data (receipts, names, phone numbers) in tests or screenshots.

## 8. Release checklist

1. `python3 tools/bump.py X.Y`
2. `npm test` — must end with every suite ✓
3. build the site file (`python3 build.py`), and the APK / iOS project from it
4. commit, push

## Comparing periods (v6.8)

- Balances at a past day are exact: `balance(id, E)` with `E = pEnd(t, k)`; Cash uses `cashEnd()`.
- Asset values have no history in the data, so `wSnapAssets()` saves each asset's value once a month into `S.wSnap[YYYY-MM]` (kept 60 months). Before the first snapshot, `wAssetsAt(E)` uses today's value for assets bought by `E` and marks the result `est` (shown as ≈).
- Account opening balances count from the start: an account added later still shows its opening balance in earlier periods.
