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

## 5. Extension points (wrappers)

Newer features extend older screens by wrapping a function. The pattern is:

```js
const _renderGoals = renderGoals;
renderGoals = function () { const r = _renderGoals.apply(this, arguments); /* add to the page */ return r; };
```

Current wrappers. Read these before you change the wrapped function:

| Wrapped function | Where | Adds |
|---|---|---|
| `renderReport` | `25-money.js` | "monthly report" button |
| `renderGoals` | `25-money.js` | challenges card |
| `renderBudget` | `25-money.js` | envelopes / bills sub-tabs |
| `renderToday`, `bindToday` | `25-money.js` | month-report banner, "ask" card |
| `renderAccounts` (×2) | `26-assets.js` | Assets/Khums sub-tabs; assets card on an account page |
| `explain` | `26-assets.js` | assets in the net-worth explanation |
| `buildReminders` | `27-khums.js` | khums reminders (30 / 7 / 0 days) |
| `acctForm` | `27-khums.js` | "owner (for khums)" field |

Rule: a wrapper must call the original, return its result, and add content only by inserting into the page.
Add new wrappers to this table.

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
