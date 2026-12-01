# Plan: "Explore your own data" — own scores in the browser, a file to keep, a trend and a group

Status: plan, 1 December 2026. Nothing implemented. Written to be carried out by a coding agent (Mistral Vibe) on the
branch `feature/own-data`, one milestone at a time. It is a proof of concept in scope, not in quality: the code must
be clean, checked and tested like the rest of the portal.

Everything marked *verified* was checked on 1 December 2026 against the source named in section 10 or against this
repository; everything marked *assumption* was chosen by the maintainers for now and is listed again in section 8.

## 0. Decisions in one paragraph

The hidden "Explore your own data" card on the subjects page comes back as a link to a new page, `web/own_data.html`,
open to every visitor without an account. There a visitor enters scores they already have (HADS, EORTC QLQ-C30,
EORTC QLQ-AYA: the measures of the topic pages) with a date, and optionally a few details about themselves (sex, type
of cancer, three treatments, mental health support). Nothing leaves the browser: the data lives in `sessionStorage`
(this tab only), is removed when the tab closes, on request, or after 30 minutes without activity (with a warning two
minutes before). The visitor can download everything as one HL7 FHIR R4 file (the standard the draft European
electronic health record exchange format, EEHRxF, is built on), upload it again on a later visit (it is merged with
what the tab holds), and print a readable summary. The own-data page shows a trend chart per topic: the visitor's
scores as a line, on coloured bands for the groups of the STRONG AYA data, each with its share "out of 100". The topic
pages say in one sentence which group the visitor's latest score falls in, mark that group in the legend with a "You"
tag, and pre-set the filters to the visitor's details. The wording never diagnoses and never judges a change.

### What the maintainer decided (1 December 2026)

| # | Question | Decision |
|---|---|---|
| 1 | Account | None. The feature is open to every visitor; `web/login.html` stays as it is |
| 2 | Where the data lives | `sessionStorage` (per tab), plus an idle timer: wiped after 30 minutes without activity, a warning dialog 2 minutes before with **Keep my data** and **Download and remove** |
| 3 | What can be entered | The ten questionnaire topics (table in 3.2), and optional details: sex, type of cancer, chemotherapy, radiotherapy, hormone therapy, mental health support. All optional, all saved in the file |
| 4 | How a score gets in | The visitor types a score they already have (a number), or picks one of four answers for the two single-question topics. The portal does **not** show questionnaire questions: they are copyrighted (section 8) |
| 5 | Filters | Sex and type of cancer pre-set the filters on the topic pages. When that combination has too few people, **no** filter is pre-set and a short notice says why |
| 6 | Group on the functioning topics | Latest score against the score before it: 10 or more points lower is "Declined", 20 or more "Declined a lot", 10 or more higher "Improved", otherwise "Stable" (*assumption*). The text names the group and never says whether a change is meaningful, good or bad |
| 7 | Comparison in the trend chart | Coloured bands for the score ranges of the STRONG AYA groups, each labelled with its share out of 100. No average line: the portal only has counts per group |
| 8 | Topic pages | One sentence under the headline statement, a "You" tag on the matching legend entry, a **Hide my score** button. No icon is added to the 100-person figure |
| 9 | "Compare" button on topic pages | Becomes a link to the own-data page for that topic (entry form when there is no score yet, trend when there is) |
| 10 | Download | A plain (not encrypted) HL7 FHIR R4 JSON file. The page tells visitors that this is the standard the EEHRxF is built on, without claiming that the file complies with it |
| 11 | Readable copy | A **Print or save as PDF** button that prints a clean summary through the browser's own print dialog |
| 12 | Codes in the file | The portal's own code on every item, plus SNOMED CT, NCI Thesaurus or LOINC codes where a fitting one exists |
| 13 | Namespace of the own codes | Decided later. Until then one constant holds the GitHub Pages address (3.9) |
| 14 | Upload | Merged with what is in the tab; an item with the same topic and date is kept once |
| 15 | Lock-down | The visitor's own data is kept out of online read-aloud voices and out of browser translation; the own-data page gets a security policy that blocks every request to another website |
| 16 | Before going public | Questionnaire licences and a test with young people are required. A review by a data protection officer and a medical device assessment follow after the proof of concept (section 8) |

## 1. How to work through this plan (for the agent that carries it out)

1. Work on the branch `feature/own-data`, created from `main`. Never commit to `main`, never push, never open a pull
   request: the maintainer does that.
2. Carry out the milestones of section 5 in order. Finish one milestone completely (its checks pass) before the next
   one starts, and make exactly one commit per milestone with the commit message given there.
3. Before writing code, read these files in full: `README.md`, `web/modules.html`, `web/module_c/anxiety.html`,
   `web/js/visualisation.js`, `web/i18n/en.js`, and in `web/js/portal.js` the parts named in section 2.
4. Rules that hold for every change:
   - **No new dependencies.** No package, no CDN, no web font, no analytics. The new scripts are plain JavaScript files
     in `web/js/`, loaded with `<script src="..." defer>`.
   - **Nothing leaves the browser.** No `fetch`, `XMLHttpRequest`, `sendBeacon`, `WebSocket`, image or form request
     may carry the visitor's data. The only requests of the new code are `fetch` calls for the portal's own CSV files
     in `web/data/`.
   - **Storage.** The visitor's data goes in `sessionStorage` only. Never `localStorage`, `IndexedDB`, cookies, the
     address (`?score=...`) or the page title.
   - **One global per file.** The page scripts are classic scripts that share one global scope: two top-level `const`
     with the same name in different files break the page. Wrap every new file in
     `(function () { 'use strict'; ... })();` and expose one object on `window` (names in 3.1).
   - **No HTML from data.** Text that comes from the visitor or from an uploaded file is inserted with `textContent`,
     or through `escapeHtml()` (defined in `web/js/portal.js`) when it is part of an HTML string. Never insert a string
     from an uploaded file as HTML, and never read the `text.div` of an uploaded FHIR file.
   - **Text.** English is the only hand-written language. Text in the HTML of a page is written in the page; text that
     a script creates goes in `web/i18n/en.js` and is read with `t('ownData.key', { name: value })`. `en.js` must stay
     strict JSON after the `=` (double quotes, no comments, no trailing commas). Use the texts of section 4 exactly as
     they are written there.
   - **Plain language.** CEFR level B1 for a reader of 15 to 39 years without medical training: short sentences,
     "you", active verbs, one idea per sentence, British spelling, no jargon that is not in the Glossary. Never write
     "normal", "abnormal", "healthy", "ill", "risk", "diagnosis of", "you should".
   - **Style.** Use the tokens of `web/css/portal.css` (`--brand-orange-text`, `--text-dark`, `--text-grey`,
     `--border-grey`, `--border-control`, `--bg-cream`, `--on-orange`), sizes in `rem`, and the colours of
     `FIGURE_COLORS` in `web/js/visualisation.js` for anything that stands for a group. Do not add new colours.
   - **Generated files.** Do not edit `web/i18n/languages.js`, anything under `web/<language>/` or
     `translations/<language>.json` by hand.
   - **Do not change** what the existing pages do for a visitor without own data, apart from the changes this plan
     names.
5. After every milestone run all checks of section 6.4 and fix what fails before committing.
6. Stop and write down the problem (in the commit message of a commit that changes nothing else, or as a question to
   the maintainer) instead of guessing, when: a check of section 6.4 cannot be made to pass; a step would need a rule
   of point 4 to be broken; a file named in this plan does not look the way section 2 describes it.

Local preview (GitHub Pages only deploys `main`, so the branch is tested locally):

```shell
python3 -m http.server 8000 --directory web      # then open http://localhost:8000/own_data.html
```

`localhost` counts as a secure address, so `crypto.randomUUID()` works there as on the published site.

## 2. What exists today (verified in this repository, 1 December 2026)

- **The hidden card.** `web/modules.html` lines 138–146: `<div class="own-data-card" data-tooltip="Coming soon"
  hidden>` with an image, the heading "Explore your own data" and a text about becoming a member. Commit `c0b6e2e`
  hid it and added `.own-data-card[hidden]` to `web/css/portal.css` (the `.own-data-card` rules are at lines 802–839).
- **Pages.** 18 English pages: `web/index.html`, `modules.html`, `login.html`, `accessibility.html` and 14 topic
  pages in `web/module_a` to `web/module_d`. Every page has the same header, accessibility strip and footer. Root
  pages have `<html lang="en-GB" data-site-root="./">`, topic pages `data-site-root="../"`.
- **Scripts on a topic page**, in this order: `i18n/languages.js` and `js/i18n.js` in the head without `defer` (they
  define `window.t` and `window.AYA_I18N`), then with `defer`: `i18n/en.js`, `js/visualisation.js`, `js/portal.js`,
  `js/read_aloud.js`; `js/plotly-2.28.0.min.js` is loaded for the pie and bar views. Root pages load the same without
  Plotly and `visualisation.js`.
- **Data.** One CSV per topic in `web/data/` with `category,count` rows named after the ids of the detailed
  ("complex") legend, e.g. `hads_anx.csv`: `severe`, `moderate`, `mild`, `none`. The portal has **counts per group
  only**: no averages, no spread. The numbers are test data.
- **Legends and groups** (`web/js/visualisation.js`): `VISUALISATION_CONFIGS` (line 1188) holds per topic the CSV,
  the page type and the legend; `LEGEND_CONFIGS` (line 121) the legends shared by treatment and functioning topics;
  `FIGURE_COLORS` (line 55) the colours. A simple legend entry covers its own id plus the ids in `categories`.
  `peopleOutOf100()` (line 184) turns counts into numbers that add up to 100. The labels come from
  `t('legends.<topic or page type>.<simple|complex>.<id>.label')`.
- **Filters.** `FILTER_PLACEHOLDER_COUNTS` (line 159) is placeholder data per cancer type and sex; the value
  `INSUFFICIENT_DATA` means "too few people" (today: every `intersex` combination). `applyFilters()` (line 1098) shows
  the notice of `renderInsufficientData()` (line 1067) in that case. The chosen view and filters are kept for the
  visit in `sessionStorage` under `aya-visualisation-state` by `loadVisState()` / `saveVisState()` (lines 212–224) and
  applied by `restoreState()` (line 327).
- **Dialogs.** `openPortalModal(title, intro, bodyHtml, action)` in `web/js/portal.js` (line 992) shows the shared
  native `<dialog id="portal-modal" class="portal-modal">`; with `action = { label, run }` the footer has **Cancel**
  and an orange action button. It is exported as `window.AYA_PORTAL.openModal` (line 1044), which exists only after
  `DOMContentLoaded`.
- **Glossary and Help.** `portal.js` line 983 takes the page id from the file name (`own_data` for
  `own_data.html`); the Glossary shows `glossary.<page id>` and Help shows `help.<page id>` from `web/i18n/en.js`.
- **Read aloud.** `web/js/read_aloud.js` reads the blocks inside `<main>`; everything that matches `SKIP` (line 44),
  which includes `[data-read="skip"]`, is left out. `reader.voice.localService` tells whether the voice is on the
  device (`true`) or online.
- **Browser translation.** `translatable()` in `web/js/i18n.js` (line 205) leaves alone every element with
  `translate="no"` or the class `notranslate`, and so do the browsers' own translate features.
- **Translation tooling.** `scripts/translate_site.py` finds every `.html` file in `web/` and `web/module_*/`.
  `scripts/test_translate_site.py` has `PAGE_COUNT = 18` (line 24) and three tests that look at the pages this plan
  changes: `test_inline_rules` (expects the image text "Young adult waving" in `modules.html`),
  `test_tooltip_attribute_unit` (expects a "Coming soon" tooltip in `modules.html`) and `test_links_and_paths` (the
  exact set of links of `module_a/chemotherapy.html`). Baseline today: 27 tests pass and
  `python3 scripts/translate_site.py --check` prints `OK`. No translated language exists yet
  (`web/i18n/languages.js` lists English only).
- **JavaScript engine for checks.** This machine has no Node. `python3.10 -m pip install --user quickjs` gives a
  JavaScript engine that Python can drive; section 6 uses it.

## 3. Design

### 3.1 Files

| File | New or changed | Loaded on | Global | What it holds |
|---|---|---|---|---|
| `web/own_data.html` | new | — | — | The page (3.7) |
| `web/js/own_data.js` | new | every page (19) | `window.AYA_OWN_DATA` | The list of topics and details, the stored state, checks of what is entered, the groups, the idle timer, the notices |
| `web/js/own_data_file.js` | new | every page (19) | `window.AYA_OWN_DATA_FILE` | The FHIR file: build, read, download (3.9, 3.10). On every page because **Download and remove** in the idle dialog must work everywhere |
| `web/js/own_data_chart.js` | new | `own_data.html` | `window.AYA_OWN_DATA_CHART` | The trend chart as inline SVG (3.8) |
| `web/js/own_data_page.js` | new | `own_data.html` | none | The behaviour of the own-data page |
| `web/js/own_data_topic.js` | new | the 14 topic pages | none | The personal sentence, the "You" tag, the hide button |
| `web/fhir/CodeSystem/own-data.json` | new | — | — | The list of the portal's own codes as a FHIR `CodeSystem` (3.9) |
| `web/js/visualisation.js` | changed | — | — | Three small hooks (3.12) and one helper moved to the top level |
| `web/js/read_aloud.js` | changed | — | — | Skips personal blocks when the voice is online (3.13) |
| `web/css/portal.css` | changed | — | — | One new section (3.15), print rules |
| `web/i18n/en.js` | changed | — | — | Group `ownData`, `glossary.own_data`, `help.own_data`, one changed help line (section 4) |
| `web/modules.html` | changed | — | — | The card becomes a link |
| 14 topic pages | changed | — | — | The Compare button becomes a link; two script tags |
| `web/index.html`, `login.html`, `accessibility.html` | changed | — | — | Two script tags; the statement gets new lines |
| `scripts/test_own_data.py`, `scripts/requirements-dev.txt` | new | — | — | Tests (section 6) |
| `scripts/test_translate_site.py` | changed | — | — | Three expectations (5, milestone 1 and 4) |
| `docs/examples/own_data_sample.json` | exists | — | — | A sample download, made with this plan (3.9). Do not change it |
| `README.md` | changed | — | — | A new section |

Script order (all with `defer`, so they run in this order before `DOMContentLoaded`):

- `own_data.html`: `i18n/en.js`, `js/visualisation.js`, `js/portal.js`, `js/own_data.js`, `js/own_data_file.js`,
  `js/own_data_chart.js`, `js/own_data_page.js`, `js/read_aloud.js`. No Plotly: `visualisation.js` only calls Plotly
  inside the pie and bar views (lines 972 and 1057), and its start-up code does nothing on a page whose address holds
  no topic name.
- topic pages: `i18n/en.js`, Plotly (as now), `js/visualisation.js`, `js/portal.js`, `js/own_data.js`,
  `js/own_data_file.js`, `js/own_data_topic.js`, `js/read_aloud.js`.
- `index.html`, `modules.html`, `login.html`, `accessibility.html`: add `js/own_data.js` and `js/own_data_file.js`
  after `js/portal.js`.

`own_data.js` and `own_data_file.js` must not need `visualisation.js` or `portal.js` at load time: they may call
`window.t` (always there), and they use `window.AYA_PORTAL`, `pageLanguage()`, `escapeHtml()` or the legends only
inside functions that run after `DOMContentLoaded`, guarded with `typeof ... !== 'undefined'`. That also keeps them
loadable in the test engine (section 6).

### 3.2 What a visitor can enter

**Scores** (one entry = topic + date + value; at most one entry per topic per date):

| Topic id | Topic page | Data file | Input | Allowed values | Higher means | Group comes from | Own code | Standard code (system, code, display) |
|---|---|---|---|---|---|---|---|---|
| `anxiety` | `module_c/anxiety.html` | `hads_anx.csv` | number | whole numbers 0–21 | more signs | level | `hads-anxiety` | SNOMED CT `401319005` "HAD scale: anxiety score" |
| `depression` | `module_c/depression.html` | `hads_dep.csv` | number | whole numbers 0–21 | more signs | level | `hads-depression` | SNOMED CT `401320004` "HAD scale: depression score" |
| `physical_functioning` | `module_b/physical_functioning.html` | `pf.csv` | number | 0–100, at most 2 decimals | better functioning | change | `eortc-qlq-c30-pf` | NCI Thesaurus `C181143` "EORTC QLQ-C30 Version 3 - EOR01-FS:Physical Functioning" |
| `role_functioning` | `module_b/role_functioning.html` | `rf.csv` | number | 0–100, at most 2 decimals | better functioning | change | `eortc-qlq-c30-rf` | NCI Thesaurus `C181144` "EORTC QLQ-C30 Version 3 - EOR01-FS:Role Functioning" |
| `emotional_functioning` | `module_b/emotional_functioning.html` | `ef.csv` | number | 0–100, at most 2 decimals | better functioning | change | `eortc-qlq-c30-ef` | NCI Thesaurus `C181145` "EORTC QLQ-C30 Version 3 - EOR01-FS:Emotional Functioning" |
| `worry` | `module_c/worry.html` | `qlq_aya_worry.csv` | number | 0–100, at most 2 decimals | more worry | level | `eortc-qlq-aya-worry` | none |
| `relationships` | `module_d/relationships.html` | `qlq_aya_relationships.csv` | number | 0–100, at most 2 decimals | more affected | level | `eortc-qlq-aya-relationships` | none |
| `self_esteem` | `module_d/self_esteem.html` | `qlq_aya_self_esteem.csv` | number | 0–100, at most 2 decimals | more affected | level | `eortc-qlq-aya-self-esteem` | none |
| `romantic_life` | `module_d/romantic_life.html` | `qlq_aya_romantic_life.csv` | four answers | 0, 33.33, 66.67, 100 | more affected | level | `eortc-qlq-aya-romantic-life` | none |
| `sex_life` | `module_d/sex_life.html` | `qlq_aya_sex_life.csv` | four answers | 0, 33.33, 66.67, 100 | more affected | level | `eortc-qlq-aya-sex-life` | none |

The four answers are stored as the score the README already describes for a single question: "Not at all" = 0,
"A little" = 33.33, "Quite a bit" = 66.67, "Very much" = 100. Their labels are the existing texts
`t('legends.<topic>.complex.<notAtAll|aLittle|quiteABit|veryMuch>.label')`.

The NCI Thesaurus system address is `http://ncicb.nci.nih.gov/xml/owl/EVS/Thesaurus.owl`, SNOMED CT is
`http://snomed.info/sct`, LOINC is `http://loinc.org`. No LOINC code exists for HADS or the EORTC questionnaires and
no code at all for the QLQ-AYA (*verified*). Do not add codes that are not in this plan.

**Details** (each one optional; not dated):

| Key | Values in the tab | Used for | Own code | Value in the file |
|---|---|---|---|---|
| `sex` | `male`, `female`, `intersex` | pre-sets the filter `sex` | `sex` (+ LOINC `46098-0` "Sex") | own code `sex-male` / `sex-female` / `sex-intersex` + SNOMED CT `248153007` "Male" / `248152002` "Female" / `32570691000036108` "Intersex" |
| `cancerType` | `blood`, `solid`, `skin`, `brain` | pre-sets the filter `cancerType` | `cancer-type` | own code `cancer-type-blood` / `-solid` / `-skin` / `-brain`; only `blood` also gets SNOMED CT `127221002` "Malignant hematopoietic neoplasm" (the other mappings wait for the maintainers, section 8) |
| `chemotherapy` | `true`, `false` | the group on `module_a/chemotherapy.html` | `treatment-chemotherapy` | `valueBoolean` |
| `radiotherapy` | `true`, `false` | the group on `module_a/radiotherapy.html` | `treatment-radiotherapy` | `valueBoolean` |
| `hormonetherapy` | `true`, `false` | the group on `module_a/hormonetherapy.html` | `treatment-hormone-therapy` | `valueBoolean` |
| `mental_health_support` | `true`, `false` | the group on `module_c/mental_health_support.html` | `mental-health-support` | `valueBoolean` |

The yes/no details carry the portal's own code only. SNOMED CT has "History of ..." concepts for chemotherapy and
radiotherapy, but next to a "no" answer a careless reader could take the code alone as "yes"; they are left out on
purpose.

The values of `sex` and `cancerType` are the `data-value` attributes of the filter options on the topic pages; keep
them identical.

### 3.3 The stored state

One `sessionStorage` item, key `aya-own-data`, a JSON object:

```json
{
  "v": 1,
  "entries": [
    { "topic": "anxiety", "date": "2026-05-03", "value": 12 }
  ],
  "details": { "sex": "female", "cancerType": "blood", "chemotherapy": true },
  "hidden": ["anxiety"],
  "saved": false
}
```

- `entries` is kept sorted by topic, then by date. `details` only has the keys the visitor filled in. `hidden` lists
  the topics on whose page the visitor pressed **Hide my score**. `saved` is `true` only when nothing changed since
  the last download.
- A second item, `aya-own-data-activity`, holds the time of the last activity in milliseconds (3.6). A third,
  `aya-own-data-notice`, holds `"idle"` when the data was wiped by the timer and the visitor has not been told yet.
- Reading: wrap in `try`/`catch`. If the item is missing, is not valid JSON, has another `v`, or fails the checks of
  3.4, start empty and remove the item. Every entry is checked again with `validateEntry()` when it is read; an entry
  that fails is dropped.
- If `sessionStorage` cannot be used (blocked, private mode), keep the state in a variable for this page only and
  show the text `ownData.storageOff` on the own-data page.
- Limits: at most 500 entries in total. Trying to add more gives the error `'full'` (text `ownData.errors.full`).
- After every change: save, set `saved` to `false` (except in `markSaved()`), record activity, and fire
  `document.dispatchEvent(new CustomEvent('aya-own-data-change', { detail: { reason: '...' } }))`.

The object `window.AYA_OWN_DATA` (exact names; the tests of section 6 call them):

| Member | Returns / does |
|---|---|
| `TOPICS` | the table of 3.2 as an object keyed by topic id: `{ page, variable, input: 'whole' \| 'number' \| 'answer', min, max, grouping: 'level' \| 'change', scale: 'hads' \| 'qlqAya' \| 'answer' \| 'functioning', code, standard: { system, code, display } \| null }` |
| `DETAILS` | the details table as an object keyed by detail key: `{ type: 'choice' \| 'yesno', values, code, ... }` |
| `ANSWER_VALUES` | `{ notAtAll: 0, aLittle: 33.33, quiteABit: 66.67, veryMuch: 100 }` |
| `entries(topic)` | a copy of the entries of that topic, oldest first (all entries when called without a topic) |
| `details()` | a copy of the details |
| `count()`, `isEmpty()`, `isSaved()` | number of entries; `true` when there are no entries and no details; the `saved` flag |
| `validateEntry(topic, date, value)` | `{ ok: true, value }` (the value as a number) or `{ ok: false, error }` with `error` one of `'topic'`, `'date'`, `'whole'`, `'number'`, `'answer'` |
| `addEntry(topic, date, value)` | validates, then adds or replaces; `{ ok: true, replaced: true \| false }` or `{ ok: false, error }` (also `'full'`) |
| `removeEntry(topic, date)` | removes that entry; `true` when there was one |
| `setDetail(key, value)` | sets a detail; `null`, `undefined` or `''` removes it; `false` for an unknown key or value |
| `merge(parsed)` | merges `{ entries, details }` read from a file (3.10); `{ added, already }` |
| `markSaved()` | sets `saved` to `true` |
| `clear(reason)` | removes everything (`reason`: `'visitor'` or `'idle'`), also the activity item; for `'idle'` sets the notice item |
| `isHidden(topic)`, `setHidden(topic, hidden)` | the **Hide my score** state per topic |
| `levelGroup(topic, value)` | the id of the detailed-legend group for a value (3.5), or `null` for a `change` topic |
| `changeGroup(previous, latest)` | the group id for a change (3.5) |
| `groupFor(topic)` | what the pages show (3.5) |
| `detailFilters()` | `{ cancerType, sex }` with `'all'` for a detail that is not given, or `null` when neither is given |
| `touch()`, `idleState(now)` | record activity; `'active'`, `'warn'` or `'expired'` for a time in milliseconds (3.6) |
| `formatDate(iso)`, `formatNumber(n)` | "3 May 2026" and "66.67" in the language of the page (`Intl.DateTimeFormat` with `day: 'numeric', month: 'long', year: 'numeric'` and `timeZone: 'UTC'` on a date built with `Date.UTC`, so the day never shifts; `Intl.NumberFormat` with `maximumFractionDigits: 2`); the language is `document.documentElement.lang`, and `en-GB` when there is no document (the tests) |

### 3.4 Checks on what is entered

Apply these in `validateEntry()`; the same function is used for typed values, for values read from storage and for
values read from a file.

- **Topic**: must be a key of `TOPICS`.
- **Date**: a string that matches `^\d{4}-\d{2}-\d{2}$`, is a real calendar date (build it with
  `new Date(Date.UTC(y, m - 1, d))` and compare year, month and day again, so `2026-02-30` fails), is not before
  `1980-01-01` and not after today. "Today" is the visitor's local date: build it from `new Date()` with
  `getFullYear()`, `getMonth()`, `getDate()`, not from `toISOString()` (that is UTC and is a day off around midnight).
- **Value**: the input is a number or a string. Trim a string, replace one decimal comma by a point, and accept it
  only if it matches `^\d{1,3}(\.\d{1,2})?$`; everything else (empty, `"1e2"`, `"-1"`, `"12abc"`, `NaN`, `Infinity`)
  fails. Then:
  - `whole` (HADS): an integer from 0 to 21, error `'whole'`;
  - `number`: from 0 to 100, error `'number'`;
  - `answer`: exactly one of 0, 33.33, 66.67, 100 (a difference of less than 0.5 is accepted and snapped to the exact
    value, so a file that holds 33.3 or 67 is read), error `'answer'`.
- Never use `parseFloat()` or `Number()` on unchecked text: `parseFloat('12abc')` is 12.

### 3.5 Groups

`levelGroup(topic, value)`:

| Scale | Group ids (the ids of the detailed legend and of the CSV rows) |
|---|---|
| `hads` | 0–7 `none`, 8–10 `mild`, 11–14 `moderate`, 15–21 `severe` |
| `qlqAya` (worry, relationships, self-esteem) | below 0.5 `notAtAll`; up to and including 33.5 `aLittle`; up to and including 67 `quiteABit`; above 67 `veryMuch` |
| `answer` (romantic life, sex life) | 0 `notAtAll`, 33.33 `aLittle`, 66.67 `quiteABit`, 100 `veryMuch` |

The HADS bands are the ones the portal already shows (`legends.anxiety.complex` in `en.js`) and the ones its
publisher uses (*verified*). The QLQ-AYA bands follow the README ("0, up to 33, up to 67, above 67"); the limits 33.5
and 67 make a typed "33" or "67" land with 33.33 and 66.67. How the QLQ-AYA is scored is not public (*assumption*,
section 8).

`changeGroup(previous, latest)` for the functioning topics, with `d = Math.round((latest - previous) * 100) / 100`:
`d <= -20` gives `significantly_declined`, `d <= -10` `declined`, `d >= 10` `improved`, otherwise `stable`. Keep the
two limits as named constants (`CHANGE_STEP = 10`, `CHANGE_LARGE = 20`) with a comment that they are provisional.

`groupFor(topic)` returns what a page needs, or `null` when there is nothing to show:

| Topic kind | Result |
|---|---|
| a score topic with grouping `level` and at least one entry | `{ kind: 'level', id, latest }` (`latest` = the newest entry) |
| a functioning topic with one entry | `{ kind: 'needsTwo', latest }` |
| a functioning topic with two or more entries | `{ kind: 'change', id, latest, previous, difference }` (`previous` = the entry just before the newest; `difference` = `d` above) |
| `chemotherapy`, `radiotherapy`, `hormonetherapy`, `mental_health_support` when the detail is given | `{ kind: 'detail', id: 'received' \| 'notReceived', answer: true \| false }` |

To find the legend entry that is on screen, look in the legend that is shown for the entry whose `id` equals the
group id **or** whose `categories` list contains it (the simple legend entry `signs` covers `severe`, `moderate` and
`mild`; `declined` covers `significantly_declined`; `stable` covers `improved`; `affectedALot` covers `veryMuch` and
`quiteABit`).

### 3.6 Idle timer

- Constants in `own_data.js`: `IDLE_LIMIT_MS = 30 * 60 * 1000`, `IDLE_WARN_MS = 28 * 60 * 1000`.
- `touch()` writes `Date.now()` to `aya-own-data-activity`, at most once every 5 seconds. It is called on
  `pointerdown`, `keydown` and `scroll` (passive listeners on `document`, capture phase), and after every change of
  the data. Nothing is recorded while the state is empty.
- `idleState(now)`: `'active'` when the state is empty or the last activity is less than 28 minutes ago, `'warn'`
  from 28 minutes, `'expired'` from 30 minutes.
- Check the state: when the script loads (before any page shows the data), every 15 seconds (`setInterval`), on
  `visibilitychange` when the page becomes visible, and on `pageshow` (a page restored from the back/forward cache).
  Browsers slow timers in background tabs, so the check on return is what counts there.
- `'expired'`: `clear('idle')`, close the warning dialog if it is open, show the notice (below).
- `'warn'`: open the warning dialog once. It is its own `<dialog class="portal-modal own-idle-dialog"
  aria-labelledby="own-idle-title">` (not the shared `#portal-modal`, which may be in use), created by `own_data.js`
  with the same inner structure (`h3`, `p.modal-intro`, `div.modal-footer`) so it takes the existing styles, and
  opened with `showModal()`. Texts: `ownData.idleTitle`, `ownData.idleText`. Buttons:
  - **Keep my data** (`button.modal-action`, text `ownData.idleKeep`): `touch()` and close;
  - **Download and remove** (`button.modal-close.modal-cancel`, text `ownData.idleDownload`):
    `AYA_OWN_DATA_FILE.download()`, then
    `clear('visitor')`, close, and show the notice `ownData.downloadedAndRemoved`.
  Closing the dialog with Escape counts as **Keep my data** (the visitor acted). The two minutes and the simple way
  to get more time meet WCAG 2.2.1 (Timing Adjustable).
- The notice: one element `<p class="own-notice" role="status">` that `own_data.js` creates as the first element
  after `.accessibility-strip` inside `<main>` on every page, empty at first (a status region must exist before its
  text changes). On load, if `aya-own-data-notice` is `"idle"`, put `ownData.idleRemoved` in it and remove the item.

A visitor who closes the tab loses the data at once (`sessionStorage`). A browser that restores a closed tab or a
crashed session can bring `sessionStorage` back; the check at load then wipes it when the last activity is more than
30 minutes old. The README must say this plainly.

### 3.7 The page `web/own_data.html`

Copy `web/modules.html` and replace the content of `<main>` after the accessibility strip. Keep the skip link,
header, notice banner, translation notice, accessibility strip and footer exactly as they are there.

Head: title `STRONG-AYA Info Portal — Explore your own data`; the `hreflang` block with `own_data.html` in both
addresses; `<body class="own-data-page">`; and, as the **first** element after `<meta name="viewport">`, the security
policy:

```html
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'"/>
```

(`'unsafe-inline'` for styles is needed because the legend swatches use `style="background: ..."`. The page must have
no inline `<script>` and no `<style>` block: all styles go in `portal.css`.)

`<main>` after the accessibility strip (write the markup like this; the texts are final):

```html
<section class="vis-card own-card">
    <div class="page-toolbar">
        <a class="return-link" href="modules.html"><i class="fas fa-chevron-left" aria-hidden="true"></i> Return to subjects</a>
        <div class="tool-buttons">
            <button class="tool-btn" data-tool="glossary"><i class="fas fa-book" aria-hidden="true"></i>Glossary</button>
            <button class="tool-btn" data-tool="help"><i class="fas fa-question-circle" aria-hidden="true"></i>Help</button>
        </div>
    </div>

    <h1 class="card-title">Explore your own data</h1>
    <p class="own-intro">Add your own scores here. You can see how they change over time, and how they compare with
        other young people with cancer.</p>

    <section class="own-section own-privacy" aria-labelledby="own-privacy-title">
        <h2 id="own-privacy-title">Your scores stay with you</h2>
        <ul>
            <li>Your scores stay in this browser tab. They are not sent to us or to anyone else.</li>
            <li>They are removed when you close this tab, or after 30 minutes without activity.</li>
            <li>Do you want to keep them? Download your file. You can upload it again on your next visit.</li>
        </ul>
        <p class="own-status notranslate" role="status" translate="no" data-read="personal"></p>
        <div class="own-actions">
            <button type="button" class="own-btn primary" data-own="download"><i class="fas fa-download" aria-hidden="true"></i>Download my file</button>
            <button type="button" class="own-btn" data-own="upload"><i class="fas fa-upload" aria-hidden="true"></i>Upload a file</button>
            <button type="button" class="own-btn" data-own="print"><i class="fas fa-print" aria-hidden="true"></i>Print or save as PDF</button>
            <button type="button" class="own-btn" data-own="remove"><i class="fas fa-trash" aria-hidden="true"></i>Remove my data</button>
            <input type="file" id="own-file" accept=".json,application/json,application/fhir+json" hidden/>
        </div>
        <p class="own-message" role="status"></p>
        <p class="own-file-note">The file holds health information about you. Keep it in a safe place. It uses
            <span translate="no">HL7 FHIR</span>, a standard format for health data. Europe is building its exchange
            format for health records (<span translate="no">EEHRxF</span>) on the same standard. That format is not
            final yet, so we cannot promise that other apps can read your file.</p>
    </section>

    <hr class="tile-divider"/>

    <section class="own-section own-form-section" aria-labelledby="own-about-title">
        <h2 id="own-about-title">About you <small>(you can skip this)</small></h2>
        <p>Tell the portal a bit about yourself. It then sets the filters on the topic pages for you, so you see
            young people like you. You can leave every field empty.</p>
        <div class="own-details">
            <div class="own-field">
                <label for="own-sex">Sex</label>
                <select id="own-sex" data-detail="sex">
                    <option value="">I prefer not to say</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="intersex">Intersex</option>
                </select>
            </div>
            <div class="own-field">
                <label for="own-cancer-type">Type of cancer</label>
                <select id="own-cancer-type" data-detail="cancerType">
                    <option value="">I prefer not to say</option>
                    <option value="blood">Blood cancers (such as leukaemia and lymphoma)</option>
                    <option value="solid">Solid tumours (such as breast or testicular cancer)</option>
                    <option value="skin">Skin cancer (such as melanoma)</option>
                    <option value="brain">Brain and nervous system tumours (such as glioma)</option>
                </select>
            </div>
            <div class="own-field">
                <label for="own-chemotherapy">Did you receive chemotherapy?</label>
                <select id="own-chemotherapy" data-detail="chemotherapy">
                    <option value="">I prefer not to say</option>
                    <option value="true">Yes</option>
                    <option value="false">No</option>
                </select>
            </div>
            <div class="own-field">
                <label for="own-radiotherapy">Did you receive radiotherapy?</label>
                <select id="own-radiotherapy" data-detail="radiotherapy">
                    <option value="">I prefer not to say</option>
                    <option value="true">Yes</option>
                    <option value="false">No</option>
                </select>
            </div>
            <div class="own-field">
                <label for="own-hormonetherapy">Did you receive hormone therapy?</label>
                <select id="own-hormonetherapy" data-detail="hormonetherapy">
                    <option value="">I prefer not to say</option>
                    <option value="true">Yes</option>
                    <option value="false">No</option>
                </select>
            </div>
            <div class="own-field">
                <label for="own-support">Did you receive mental health support?</label>
                <select id="own-support" data-detail="mental_health_support">
                    <option value="">I prefer not to say</option>
                    <option value="true">Yes</option>
                    <option value="false">No</option>
                </select>
            </div>
        </div>
    </section>

    <hr class="tile-divider"/>

    <section class="own-section own-form-section" aria-labelledby="own-add-title">
        <h2 id="own-add-title">Add a score</h2>
        <p>Choose a topic, the date and your score. You find your score in the results of a questionnaire that you
            filled in. Ask your doctor or nurse if you do not have it.</p>
        <form class="own-form" id="own-add-form" novalidate>
            <div class="own-field">
                <label for="own-topic">Topic</label>
                <select id="own-topic" aria-describedby="own-topic-error"></select>
                <p class="own-error" id="own-topic-error"></p>
            </div>
            <div class="own-field">
                <label for="own-date">Date</label>
                <input type="date" id="own-date" aria-describedby="own-date-hint own-date-error"/>
                <p class="own-hint" id="own-date-hint">The day you filled in the questionnaire.</p>
                <p class="own-error" id="own-date-error"></p>
            </div>
            <div class="own-field" id="own-value-field" hidden></div>
            <div><button type="submit" class="own-btn primary"><i class="fas fa-plus" aria-hidden="true"></i>Add score</button></div>
        </form>
    </section>

    <hr class="tile-divider"/>

    <section class="own-section" aria-labelledby="own-scores-title">
        <h2 id="own-scores-title">Your scores</h2>
        <div class="own-print-header" translate="no"></div>
        <div id="own-scores" class="notranslate" translate="no" data-read="personal"></div>
    </section>

    <hr class="tile-divider"/>

    <section class="support-section" aria-labelledby="support-title">
        <h2 id="support-title">Want to know more, or do you find the information overwhelming?</h2>
        <p>
            <span class="support-line"><span>Does this information worry you?</span> <span>Share your feelings
                with the people close to you.</span></span>
            <span class="support-line">You can also meet young people with the same experience at the European
                Youth Cancer Network (YARN): <a href="https://beatcancer.eu/community/" target="_blank"
                    rel="noopener"><span translate="no">beatcancer.eu</span><span class="visually-hidden"> (opens in a new
                        tab)</span></a>.</span>
        </p>
        <p class="support-care"><span>If you need help,</span> <span>talk to a health professional such as your
            doctor or nurse.</span></p>
    </section>
</section>

<div class="info-note">
    <i class="fas fa-info-circle" aria-hidden="true"></i>
    <div>
        <p>The groups you are compared with come from test data. They may not fit your situation. A score is a
            snapshot of one moment. It is not a diagnosis, and a low score does not rule out a problem.</p>
        <p>Do you have questions about this information? <a href="mailto:info@strongaya.eu">Contact&nbsp;us<span
                class="visually-hidden"> by email</span></a>.</p>
    </div>
</div>
```

The support section has exactly the wording of the topic pages (so the translation cache holds it once) and is shown
to every visitor, whatever their score: the research on showing people their own scores asks for help to be offered
before and after, not only after a high score (section 10).

Behaviour (`own_data_page.js`, after `DOMContentLoaded`):

1. **Status line** (`.own-status`): `ownData.statusNone`, or `ownData.statusCount` (with `ownData.statusDetails` when
   there are only details), followed by `ownData.statusSaved` or `ownData.statusUnsaved`. **Download**, **Print** and
   **Remove** are `disabled` while the state is empty. Update it on every `aya-own-data-change`.
2. **About you**: set every select from `details()`; on `change` call `setDetail()`, then reset the filter choice so
   the topic pages follow the new details (`saveVisState({ filters: {}, filtersBy: null })`, see 3.12), and show
   `ownData.detailsSaved` in `.own-message`.
3. **Topic select**: fill it with a first option `ownData.chooseTopic` (value `""`) and one `<optgroup>` per subject
   (`t('subjects.functioning')`, `t('subjects.mental_health')`, `t('subjects.relationships')`) with the ten topics as
   options (`t('topics.<id>')`), in the order of 3.2 grouped by subject. If the address has `?topic=<id>` and the id is
   a score topic, select it.
4. **Date**: default today, `max` = today, `min` = `1980-01-01` (local date, as in 3.4).
5. **Value field** (`#own-value-field`): rebuilt when the topic changes, hidden while no topic is chosen.
   - number topics: `<label for="own-value">` with `ownData.scoreLabel`, `<input type="number" id="own-value"
     inputmode="decimal" min max step>` (`step="1"` for HADS, `step="0.01"` otherwise), a hint
     `<p class="own-hint" id="own-value-hint">` with `t('ownData.what.<id>') + ' ' + t('ownData.direction.<id>')`, and
     `<p class="own-error" id="own-value-error">`. Read the typed text with `input.value` (not `valueAsNumber`) and
     pass it to `addEntry()`.
   - answer topics: `<fieldset class="own-choices" aria-describedby="own-value-hint own-value-error">` with
     `<legend>` `ownData.answerLabel`, four radio buttons (`name="own-value"`, values 0, 33.33, 66.67, 100, labels
     from the legend texts of 3.2), the hint `t('ownData.what.<id>')` and the error paragraph.
6. **Submit**: prevent the default, clear the old errors, call `addEntry()`. On an error: put the text of
   `ownData.errors.<error>` (with `{min}` and `{max}`) in the error paragraph of that field, set
   `aria-invalid="true"` on the control and move the focus to it. On success: empty the value, keep topic and date,
   show `ownData.added` or `ownData.changed` in `.own-message`, and draw the scores again.
7. **Your scores** (`#own-scores`): when there are no entries, one paragraph `ownData.empty`. Otherwise one block
   per topic that has entries, in the order of 3.2:

   ```html
   <section class="own-topic-block" id="own-topic-anxiety" aria-labelledby="own-topic-anxiety-title">
       <h3 id="own-topic-anxiety-title" tabindex="-1">Anxiety</h3>
       <p class="own-direction">A higher score means more signs of anxiety.</p>
       <div class="own-chart"></div>                      <!-- 3.8 -->
       <p class="own-sentence">…</p>                      <!-- the personal sentence of 3.12, with the share -->
       <p class="own-topic-note">This is not a diagnosis. …</p>
       <div class="data-table-wrapper"><table class="data-table own-table">…</table></div>
       <p><a class="own-topic-link" href="module_c/anxiety.html">Go to the topic page</a></p>
   </section>
   ```

   The direction line is `ownData.direction.<id>`, the note `ownData.notDiagnosis`, the link text
   `ownData.topicLink`. The table: caption `ownData.tableCaption`; columns `ownData.tableDate`, `ownData.tableScore` (or
   `ownData.tableAnswer`), `ownData.tableGroup`, and a last column whose header is a visually hidden
   `ownData.tableRemove`. One row per entry, newest first: the date (`formatDate`), the score (`formatNumber`, or the
   answer label), the group label (for a functioning topic: the change group against the entry before it, and
   `ownData.noGroupYet` in the oldest row), and a `<button type="button" class="own-remove">` with a trash icon and
   `aria-label` `ownData.removeEntry`. Removing asks nothing, shows `ownData.removed` in `.own-message`, and moves the
   focus to the heading of the block (or to `#own-scores-title` when the block is gone).
   The shares come from the topic's CSV: `fetch(VISUALISATION_CONFIGS[id].dataUrl)`, the top-level helper
   `parseCountsCsv()` (3.12), then `peopleOutOf100()` over the detailed legend with `rawCountForEntry()`. If the CSV
   cannot be loaded, draw the chart without bands and the sentence without the share.
8. **`?topic=<id>`**: when that topic has entries, scroll to its block and focus its heading; otherwise focus the
   topic select.
9. **Download**: `AYA_OWN_DATA_FILE.download()`, then show `ownData.downloaded`.
10. **Upload**: the button clicks `#own-file`; on `change` handle the file as in 3.10 and reset the input's value so
    the same file can be chosen again.
11. **Print**: `window.print()` (3.11).
12. **Remove my data**: `AYA_PORTAL.openModal(t('ownData.removeTitle'), t('ownData.removeText'), '',
    { label: t('ownData.removeConfirm'), run: ... })`; `run` calls `clear('visitor')`, resets the filters as in step 2,
    shows `ownData.removedAll` and moves the focus to `#own-privacy-title` (give it `tabindex="-1"`).
13. Draw everything again on `aya-own-data-change` and on `pageshow`.

### 3.8 The trend chart (`own_data_chart.js`)

`AYA_OWN_DATA_CHART.render(container, options)` draws one inline `<svg>` (no library) and a legend under it.
`options`: `{ topicId, entries, bands, title, summary }` where `bands` is `[]` for functioning topics and otherwise
the detailed legend from bottom to top: `[{ id, label, color, from, to, share }]`.

Why not Plotly: the page has no Plotly (smaller, and the security policy stays strict), Plotly has no month names in
other languages without extra files, and a hand-drawn chart can follow the text size and be described precisely.

Rules, following the published recommendations for showing people their own scores (section 10): a line chart, one
topic per chart, never two directions in one chart, the direction written above the chart, labels for the ranges
only where the data supports them, and the note that the comparison group may not fit.

- **Size**: width = the width of the container (at least 280), height 300; draw again when the container's width
  changes (`ResizeObserver`, or `resize` with a 150 ms delay). Margins: left 44, right 16, top 12, bottom 40. Set
  `viewBox="0 0 W H"`, `width="100%"`, and font sizes in `rem` through CSS classes, so text follows the **Size**
  setting.
- **Vertical axis** (the values that are drawn; `domain`):

  | Scale | Domain | Band edges | Tick labels |
  |---|---|---|---|
  | `hads` | 0 to 21 | 7.5, 10.5, 14.5 | 0, 8, 11, 15, 21 |
  | `qlqAya` | −8 to 100 | 0.5, 33.5, 67 | 0, 33, 67, 100 |
  | `answer` | −16.67 to 116.67 | 16.67, 50, 83.33 | the four answer labels, at 0, 33.33, 66.67, 100 |
  | `functioning` | 0 to 100 | none | 0, 25, 50, 75, 100 |

  The lowest QLQ-AYA band ("Not at all") only holds the score 0; the domain starts below 0 so that this band is
  thick enough to see and to label.
- **Horizontal axis**: time from the first to the last date, with 5 % of the span added at each side; one entry
  sits in the middle. Tick labels: every date when there are at most 6, otherwise the first, the last and up to 4
  evenly spread ones; format `Intl.DateTimeFormat(lang, { day: 'numeric', month: 'short', year: '2-digit' })`. Drop a
  label that would overlap the one before it (keep the first and the last).
- **Bands**: one `<rect>` per band over the full width of the plot, `fill` = the band colour with
  `fill-opacity="0.2"`, plus a 6 px wide strip of the full colour at the left edge of the plot. Inside each band, right
  aligned, the text `ownData.bandLabel` ("Clear signs: 12 out of 100"), in `--text-dark`; when the plot is narrower
  than 420 px show only the label (the legend under the chart always has both).
- **The visitor's data**: one `<polyline>` in `#1c1c1c`, 2.5 px, no fill; a `<circle r="5">` per entry in `#1c1c1c`
  with a 2 px white stroke; the newest entry `r="7"` with its value as text above it (below it when it is in the top
  10 % of the plot). Dark is the colour of "you" everywhere in this feature (the line, the points, the "You" tag): it
  is not one of the group colours, so it never suggests a group.
- **Accessibility**: `<svg role="img" aria-labelledby="<id>-title <id>-desc">` with `<title>` = `options.title`
  (`ownData.chartTitle`) and `<desc>` = `options.summary`; everything else in the SVG has `aria-hidden="true"`. The
  summary is
  `ownData.chartSummary` (several scores) or `ownData.chartSummaryOne`. The table under the chart holds every value,
  so nothing is only in the picture. No hover, no tooltips, no animation.
- **Legend under the chart** (only when there are bands): the existing markup `.legend-items` > `.legend-item`
  (swatch, `<strong>` label, `<span>` with `ownData.share`), top band first, plus one item for the visitor's own
  line (a dark swatch, `ownData.legendYou`). Under it one line `ownData.bandsNote`.
- **Modes**: dark mode inverts `.page` as a whole (see `html.mode-dark .page` in `portal.css`), so the chart needs no
  rules of its own. Add `.own-chart svg` to the `forced-colors` rule that keeps the swatch colours
  (`forced-color-adjust: none`) and give the plot a `CanvasText` outline there.

### 3.9 The file (`own_data_file.js`)

**Format** (*verified*, section 10): HL7 FHIR R4 (4.0.1), JSON. One `Bundle` of type `collection` that holds: one
`Patient` without any identifying data; one `Device` that describes the page and the version of this file format; one
`Observation` per detail and per score; one `Provenance` that names the person as author and the page as the tool.
This is the FHIR release the draft EEHRxF implementing regulation names (published for feedback on 23 November 2026;
adoption is due by 26 March 2027). Questionnaire scores are not one of the six data categories of the European Health
Data Space, so there is no official document type for this file: **never write that the file is "EHDS compliant" or
"EEHRxF compliant"**, in the page, the code or the README.

**The sample** `docs/examples/own_data_sample.json` is the target: `toBundle()` must produce this structure, field
for field, for the same data. It holds every kind of item once: sex (choice), type of cancer (choice), three
treatments and support (yes/no), a HADS score, a QLQ-C30 score with a standard code, and a QLQ-AYA answer. It is
based on a file that passed the official HL7 validator on 1 December 2026 with 0 errors (the warnings that remain say
that the validator does not know the portal's own code system and cannot check NCI Thesaurus codes).

Rules for `toBundle(state, now)` (`now` is a `Date`; the function is pure and returns an object):

- `Bundle`: `resourceType`, `meta.security` (the `PATRPT` "patient reported" label, as in the sample), `type:
  "collection"`, `timestamp` = `now` as an ISO string with time zone (`now.toISOString()`), `entry`.
- Every entry has `fullUrl` = `"urn:uuid:" + uuid` and references use that same string. Take the ids from
  `crypto.randomUUID()`; when that function does not exist, build a version 4 UUID from `crypto.getRandomValues()`.
  Pass the id maker in as an optional third argument (`toBundle(state, now, makeId)`), so the tests can give fixed
  ids.
- `Patient`: only `resourceType` and the `text` of the sample. **No** `gender`, `name`, `birthDate`, `identifier`:
  FHIR's `gender` is the administrative gender and cannot hold the portal's three values, so sex is an `Observation`.
- `Device`: `deviceName[0].name` = `"STRONG-AYA Info Portal: Explore your own data"`, `type` =
  `"user-friendly-name"`, `version[0].value` = the constant `FILE_FORMAT_VERSION = '1.0.0'`.
- `Observation`, the same envelope for details and scores: `meta.security` `PATRPT`; `status: "final"`; `category`
  `survey`; `code.coding` = first the own code (`system` = `CODE_SYSTEM`, `code`, `display`), then the standard code
  when 3.2 names one; `code.text` = the own display; `subject` and `performer[0]` = the Patient; `effectiveDateTime` =
  the date of the entry (for a detail: the local date of `now`), date only; `issued` = `now`; `method.text` =
  `"Self-reported: typed in by the person on a public web page; not verified by a health professional"`; a `text`
  with `status: "generated"` and one `div` as in the sample.
  - a score: `valueQuantity: { value, unit: "score", system: "http://unitsofmeasure.org", code: "1" }`;
  - a choice detail: `valueCodeableConcept` with the own answer code first, then the SNOMED CT code when 3.2 names
    one, and `text`;
  - a yes/no detail: `valueBoolean`.
- Own displays (English, fixed; they are data, not page text, so they are **not** translated and do not go in
  `en.js`): as in the sample for the items it holds, and in the same pattern for the others: "HADS depression subscale
  score (0-21)", "EORTC QLQ-C30 role functioning scale score (0-100)", "EORTC QLQ-C30 emotional functioning scale score
  (0-100)", "EORTC QLQ-AYA worry scale score (0-100)", "EORTC QLQ-AYA relationships scale score (0-100)", "EORTC
  QLQ-AYA self-esteem scale score (0-100)", "EORTC QLQ-AYA sex life item score (0-100)"; answers "Male", "Female",
  "Intersex", "Blood cancers (leukaemia, lymphoma)", "Solid tumours", "Skin cancer (melanoma)", "Brain and nervous
  system tumours".
- The `div` texts are built only from these fixed displays, checked numbers, dates and "yes"/"no". Nothing typed
  freely by a visitor exists in this feature, and it must stay that way: do not add a notes field.
- Order of the entries: Patient, Device, the details in the order of 3.2, the scores sorted by topic (order of 3.2)
  and date, Provenance (its `target` lists every Observation).
- `CODE_SYSTEM` is one constant at the top of the file:
  `'https://strongaya.github.io/strong-aya-info-portal/fhir/CodeSystem/own-data'`, with the comment "namespace of the
  portal's own codes; to be confirmed by the maintainers before the portal goes public (docs/plan_own_data.md,
  section 8)".

`AYA_OWN_DATA_FILE.download()`: `JSON.stringify(toBundle(...), null, 2)`, a `Blob` of type
`application/fhir+json`, an object URL on a temporary `<a download="strong-aya-my-scores-YYYY-MM-DD.json">` that is
clicked and removed, `URL.revokeObjectURL()` after a second, then `AYA_OWN_DATA.markSaved()`. The file name holds the
local date and nothing about the person.

`web/fhir/CodeSystem/own-data.json`: a FHIR `CodeSystem` (`url` = `CODE_SYSTEM`, `version` `1.0.0`, `name`
`StrongAyaOwnData`, `title` "STRONG-AYA Info Portal: own data codes", `status` `active`, `experimental` `true`,
`caseSensitive` `true`, `content` `complete`) that lists every own code of 3.2 with its display: 10 score codes, 6
question codes, 7 answer codes. It documents the codes for other readers; a test checks that it matches the code.

### 3.10 Reading a file

`fromBundle(object)` is pure and returns `{ ok, entries, details, skipped, error }`:

1. `object` must be a plain object with `resourceType === 'Bundle'` and an array `entry`; otherwise
   `{ ok: false, error: 'notBundle' }`.
2. Look only at entries whose `resource.resourceType === 'Observation'`. Everything else is ignored without counting.
3. For each: search **all** `code.coding` items for one with `system === CODE_SYSTEM` (FHIR gives the order of
   codings no meaning). If there is none, look for a standard code of 3.2 (so a file from another tool that only has
   the SNOMED CT code of a HADS score can be read). No known code: ignore it without counting.
4. A score: the value is `valueQuantity.value` or `valueInteger` (must be of type `number`); the date is the first
   10 characters of `effectiveDateTime` (must be a string). Run `validateEntry()`; a failure adds 1 to `skipped`.
5. A choice detail: find in `valueCodeableConcept.coding` the item with `system === CODE_SYSTEM` and map its code
   back with a fixed table; unknown: add 1 to `skipped`. A yes/no detail: `valueBoolean` must be exactly `true` or
   `false`.
6. Use lookup tables made with `Object.create(null)` or `Map`, so a code such as `__proto__` or `constructor` in a
   file finds nothing.
7. Never read `text`, `note`, `method` or any `display` from the file for anything. Never copy unknown fields.
8. `{ ok: true }` with no entries and no details is possible; the page then shows `ownData.uploadNothing`.

The page (`own_data_page.js`), on a chosen file: larger than 1,000,000 bytes: `ownData.uploadTooLarge`. Otherwise
`file.text()`, `JSON.parse` inside `try`/`catch` (failure, or `ok: false`: `ownData.uploadUnreadable`), then
`AYA_OWN_DATA.merge()`:

- an entry whose topic and date are already in the tab is **not** changed (the tab wins) and counts as `already`;
- other entries are added, up to the limit of 500;
- a detail from the file is used only when that detail is empty in the tab.

Then show in `.own-message`: `ownData.uploadAdded` (plural by `added`), followed by `ownData.uploadAlready` when
`already > 0` and `ownData.uploadSkipped` when `skipped > 0`. After an upload that changed nothing `saved` stays as it
was.

### 3.11 Printable summary

**Print or save as PDF** calls `window.print()`. Print rules in `portal.css` (inside the existing `@media print`
block) for `body.own-data-page`: hide the header, footer, toolbar, `.own-intro`, `.own-privacy`, the two form
sections (`.own-form-section`), `.own-notice`, the remove buttons, the topic links, the support section and
`.tile-divider`; keep the note under the tile (it says the scores are not a diagnosis); show `.own-print-header`
(hidden on screen), which `own_data_page.js` fills before printing (on the
`beforeprint` event and before calling `print()`) with: `ownData.printTitle`, `ownData.printNote` (with the date),
and the details the visitor gave as a short list (label and answer, using the texts of the page's own selects). Each
topic block must not break across pages (`break-inside: avoid`). The charts print as they are.

### 3.12 The topic pages

**Changes in `web/js/visualisation.js`** (keep them this small):

1. Move the body of the method `parseCSV()` (line 346) to a top-level function `parseCountsCsv(csvText)` next to
   `peopleOutOf100()`, and let the method call it.
2. `generateLegendItemHTML(category)` (line 798): add `data-legend-id="${category.id}"` to the
   `<div class="legend-item">`.
3. `render()` (line 643): make it end, in every case (also after `renderInsufficientData()`), with
   `document.dispatchEvent(new CustomEvent('aya-vis-render', { detail: { vis: this } }));`. Replace the early
   `return` of the insufficient case by an `if`/`else` so the event is always sent.
4. `restoreState()` (line 327), before the saved filters are used:

   ```js
   const saved = loadVisState();
   let filters = saved.filters || {};
   let presetNote = null;
   if (saved.filtersBy !== 'visitor') {
       const wanted = window.AYA_OWN_DATA ? window.AYA_OWN_DATA.detailFilters() : null;
       if (wanted && (FILTER_PLACEHOLDER_COUNTS[wanted.cancerType] || {})[wanted.sex] === INSUFFICIENT_DATA) {
           filters = {};                       // too few people: no pre-set, and say why
           presetNote = 'presetTooFew';
       } else if (wanted) {
           filters = wanted;
           presetNote = 'presetSet';
       } else if (saved.filtersBy === 'details') {
           filters = {};                       // the details were removed
       }
       saveVisState({ filters: filters, filtersBy: wanted ? 'details' : null });
   }
   ```

   Then continue with `filters` as now, and show the note: a `<p class="own-preset-note" role="status">` directly
   after `.filter-bar`, created once and empty when there is nothing to say, with `t('ownData.' + presetNote)`.
5. In `initFilterDropdowns()` (line 1435) save `filtersBy: 'visitor'` together with the filters, and empty the
   pre-set note: from then on the visitor's own choice wins for the rest of the visit, until the details change on
   the own-data page (3.7, step 2).

**The Compare button.** On each of the 14 topic pages replace

```html
<button class="tool-btn" data-tooltip="Coming soon"><i class="fas fa-columns" aria-hidden="true"></i>Compare</button>
```

by (with the page's own topic id, the file name without `.html`)

```html
<a class="tool-btn" href="../own_data.html?topic=anxiety" aria-label="Compare with your own scores"><i class="fas fa-columns" aria-hidden="true"></i>Compare</a>
```

The accessible name starts with the visible word "Compare" (WCAG 2.5.3). `.tool-btn` already lays out its content as
a column; add `text-decoration: none` if the link shows an underline. On the four pages without a score topic
(`chemotherapy`, `radiotherapy`, `hormonetherapy`, `mental_health_support`) use `href="../own_data.html"` and the
same label: their answer is given under "About you".

**`web/js/own_data_topic.js`.** On `DOMContentLoaded` find the topic id from the file name. Create once, directly
after `.vis-card .vis-statement`:

```html
<div class="own-topic notranslate" translate="no" data-read="personal" hidden>
    <p class="own-sentence"></p>
    <p class="own-topic-note"></p>
    <button type="button" class="own-topic-toggle"></button>
</div>
```

On every `aya-vis-render` and every `aya-own-data-change` (keep the last `vis` from the render event):

1. `const group = AYA_OWN_DATA.groupFor(topicId)`. `null`: hide the block, remove any "You" tag, stop.
2. If `isHidden(topicId)`: show only the button with `ownData.showScore` (`ownData.showAnswer` for a `detail` group
   and for the two answer topics), no sentence, no tag.
3. Otherwise show the sentence, the note `ownData.notDiagnosis` and the button with `ownData.hideScore` /
   `ownData.hideAnswer`:

   | `group.kind` | Sentence |
   |---|---|
   | `level`, number topic | `ownData.latestScore` |
   | `level`, answer topic | `ownData.latestAnswer` |
   | `change` | `ownData.changeLower`, `ownData.changeHigher` or `ownData.changeSame` (by the sign of `difference`; `{points}` = the formatted absolute difference, `count` = the same number for the plural form) |
   | `needsTwo` | `ownData.changeNeedsTwo` (no group, no tag, no share) |
   | `detail` | `ownData.detailYes` or `ownData.detailNo` |

   `{group}` is the label of the legend entry that is **shown now** and covers the group id (3.5): in the simple view
   "Signs of anxiety", in the detailed view "Clear signs". After the sentence, when the figure is shown
   (`!vis.insufficientData`), add a space and `ownData.share` with `count = vis.categoryCounts[entry.id]`; use
   `ownData.shareFiltered` instead when a filter other than "all" is active.
4. The "You" tag: in `#visualisation-container` find `.legend-item[data-legend-id="<entry id>"]` and append to its
   `<strong>` the element `<span class="own-you-tag">` with the text `ownData.youTag` and, visually hidden,
   `ownData.youTagSpoken`. Remove any older tag first. The table view has no legend: only the sentence is shown.
5. The button toggles `setHidden()` and keeps the focus.

The Glossary marks its terms everywhere inside `<main>` except in what `GLOSSARY_SKIP` names (`web/js/portal.js`,
line 1128), and "Signs of anxiety" is such a term. The parts this feature redraws must not be touched by it: add
`.own-topic, .own-preset-note, .own-status, .own-message, .own-notice, #own-scores` to `GLOSSARY_SKIP`. The fixed
text of the own-data page (the introduction, the notes) stays open to it, so "score" there gets its question mark.

Nothing in this block is announced by itself (no `aria-live`): it is ordinary page content, read in order after the
headline statement.

### 3.13 Lock-down

- **Security policy**: the `<meta>` of 3.7 on `own_data.html`. The topic pages keep loading article images from
  beatcancer.eu and Plotly, so they get no policy in this plan (section 9).
- **Browser translation**: every element that shows the visitor's own data has `translate="no"` and the class
  `notranslate`: `.own-status`, `#own-scores`, `.own-print-header`, `.own-topic`, `.own-preset-note`. On pages the
  portal translates itself this costs nothing (the texts come from the strings file of that language); on a page a
  browser translates, these parts stay in the language of the page.
- **Read aloud**: the same elements have `data-read="personal"`. In `web/js/read_aloud.js` change `skipped()`
  (line 94) so that an element matching `[data-read="personal"]` is skipped unless the voice in use is on the device:

  ```js
  // the visitor's own scores are only read by a voice of the device itself: an online voice
  // would send their text to its maker
  function personalBlocked(element) {
      return element.matches('[data-read="personal"]') && !(reader.voice && reader.voice.localService);
  }

  function skipped(element) {
      return element.nodeType === 1 && (element.matches(SKIP) || personalBlocked(element));
  }
  ```

  Check in the file that `reader.voice` is set before `collectBlocks()` runs (it is, around line 512), and that a
  click on a skipped paragraph does nothing.
- **Screen readers** read everything: nothing personal is hidden from them.
- **Shared address.** `strongaya.github.io` is one origin for every GitHub Pages site of the organisation, and
  `sessionStorage` belongs to the origin and the tab. A page of another STRONG AYA repository opened in the same tab
  could read the data. Note this in the README; a domain of its own for the portal would end it.

### 3.14 Accessibility requirements (EN 301 549, as the rest of the portal)

- One `h1`; the sections have `h2`, the topic blocks `h3`. Every control has a visible label. Hints and errors are
  tied to their control with `aria-describedby`; an invalid control has `aria-invalid="true"`; the error text says
  how to fix it; the focus moves to the first invalid control.
- Status messages (`.own-status`, `.own-message`, `.own-notice`, `.own-preset-note`) are `role="status"` elements
  that exist before their text changes.
- Everything works with the keyboard; targets are at least 24 by 24 CSS pixels; the focus ring is the portal's own
  (`:focus-visible` in `portal.css`); focus is never lost when something is removed (3.7, steps 7 and 12).
- The page reflows at 320 px without sideways scrolling (the tables scroll inside `.data-table-wrapper`).
- Colour is never the only carrier: bands have text labels, the "You" tag is text, the visitor's line is described.
- Contrast: text 4.5:1, graphics and control borders 3:1, in the normal, contrast and dark modes.
- The time limit is announced, can be extended with one button, and gives two minutes (3.6).
- No animation; `prefers-reduced-motion` needs nothing extra.

### 3.15 Styles

Add one section to `web/css/portal.css`, after the `.own-data-card` rules, titled
`OWN DATA (own_data.html, and the personal block on the topic pages)`. Remove the rule `.own-data-card[hidden]` (the
general `[hidden]` rule covers it). Starting point (adjust spacing by eye against the topic pages, keep the tokens):

```css
a.own-data-card { color: inherit; }
a.own-data-card:hover { border-color: var(--brand-orange); }

.own-intro { max-width: 46rem; margin: 0 auto 22px; text-align: center; }
.own-section { max-width: 46rem; margin: 0 auto; }
.own-section h2 { margin: 0 0 8px; color: var(--brand-orange-text); font-size: 1.2rem; font-weight: 600; }
.own-section h2 small { font-size: 0.8667rem; font-weight: 400; color: var(--text-grey); }
.own-section > p { margin: 0 0 12px; font-size: 0.9333rem; }

.own-privacy { padding: 18px 22px; background: var(--bg-cream); border: 1px solid var(--border-grey); border-radius: 14px; }
.own-privacy ul { margin: 0 0 12px; padding-left: 22px; font-size: 0.9333rem; }
.own-status { min-height: 1.6em; font-weight: 600; }
.own-message, .own-notice { min-height: 1.6em; margin: 10px 0 0; font-size: 0.9333rem; }
.own-notice:empty, .own-preset-note:empty { display: none; }
.own-file-note { margin: 12px 0 0; font-size: 0.8rem; color: var(--text-grey); }

.own-actions { display: flex; flex-wrap: wrap; gap: 10px; }
.own-btn { display: inline-flex; align-items: center; gap: 8px; padding: 10px 16px; border: 1px solid var(--border-control);
    border-radius: 8px; background: #fff; color: var(--text-dark); font: inherit; font-size: 0.9333rem; font-weight: 600; cursor: pointer; }
.own-btn i { color: var(--brand-orange-icon); }
.own-btn:hover { border-color: var(--brand-orange); background: rgba(247, 116, 30, 0.08); }
.own-btn.primary { background: var(--brand-orange); border-color: var(--brand-orange); color: var(--on-orange); }
.own-btn.primary i { color: var(--on-orange); }
.own-btn:disabled { background: var(--bg-neutral); border-color: var(--bg-neutral); color: var(--text-grey); cursor: not-allowed; }
.own-btn:disabled i { color: var(--text-grey); }

.own-details { display: grid; grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr)); gap: 14px 24px; }
.own-form { display: grid; gap: 14px; }
.own-field { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.own-field label, .own-choices legend { font-size: 0.8667rem; font-weight: 600; }
.own-field input:not([type="radio"]), .own-field select { width: 100%; max-width: 24rem; padding: 10px 12px;
    border: 1px solid var(--border-control); border-radius: 8px; background: #fff; font: inherit; font-size: 0.9333rem; color: var(--text-dark); }
.own-field [aria-invalid="true"] { border: 2px solid var(--brand-pink-text); }
.own-hint { margin: 0; font-size: 0.8rem; color: var(--text-grey); }
.own-error { margin: 0; font-size: 0.8667rem; font-weight: 600; color: var(--brand-pink-text); }
.own-error:empty { display: none; }
.own-choices { display: flex; flex-wrap: wrap; gap: 8px 18px; margin: 0; padding: 0; border: 0; }
.own-choices legend { padding: 0; margin-bottom: 4px; }
.own-choices label { display: inline-flex; align-items: center; gap: 6px; min-height: 24px; font-weight: 400; }

.own-topic-block { margin-top: 18px; padding-top: 18px; border-top: 1px solid var(--border-grey); }
.own-topic-block h3 { margin: 0 0 4px; font-size: 1.0667rem; }
.own-direction, .own-topic-note { margin: 0 0 10px; font-size: 0.8667rem; color: var(--text-grey); }
.own-sentence b { color: var(--brand-orange-text); }
.own-chart svg { display: block; width: 100%; height: auto; font-family: var(--font-main); }
.own-chart .own-chart-text { font-size: 0.8rem; fill: var(--text-dark); }
.own-remove { min-width: 32px; min-height: 32px; border: 1px solid var(--border-control); border-radius: 8px; background: #fff; color: var(--text-dark); cursor: pointer; }
.own-topic-link { color: var(--brand-orange-text); text-decoration: underline; }
.own-print-header { display: none; }

/* the personal block on a topic page; dark is the colour of "you" */
.own-topic { max-width: 46rem; margin: 0 auto 20px; padding: 12px 16px; border: 1px solid var(--border-grey);
    border-left: 5px solid var(--text-dark); border-radius: 10px; background: #fff; font-size: 0.9333rem; }
.own-topic p { margin: 0 0 6px; }
.own-topic-toggle { padding: 6px 12px; border: 1px solid var(--border-control); border-radius: 8px; background: #fff;
    color: var(--text-dark); font: inherit; font-size: 0.8667rem; cursor: pointer; }
.own-you-tag { display: inline-block; margin-left: 8px; padding: 1px 8px; border-radius: 10px; background: var(--text-dark);
    color: #fff; font-size: 0.7333rem; font-weight: 600; vertical-align: middle; }
.own-preset-note { margin: 8px 0 0; padding: 0 48px; font-size: 0.8667rem; color: var(--text-grey); }
```

White on `--text-dark` is 17:1; `--brand-pink-text` on white is 4.9:1; `--text-grey` on the cream background passes
4.5:1 (the same pairs are used elsewhere in the stylesheet). Add the narrow-screen rules next to the existing ones
(`.own-preset-note` loses its side padding where `.filter-bar` does), and check the contrast mode by eye.

## 4. Text

### 4.1 The card on `web/modules.html`

Replace the hidden `<div class="own-data-card" ...>` and the comment above it by:

```html
<a class="own-data-card" href="own_data.html">
    <img src="images/waving.png" alt=""/>
    <div>
        <h2>Explore your own data</h2>
        <p>Add your own scores and see how they change over time. Your scores stay in this browser tab.</p>
    </div>
</a>
```

The image is decoration next to the heading, so its text is empty (like the subject cards).

### 4.2 `web/i18n/en.js`

Add this group after `"national"` (mind the comma after the group before it). Use the texts exactly.

```json
"ownData": {
  "statusNone": "There are no scores in this tab.",
  "statusCount": { "one": "{count} score in this tab.", "other": "{count} scores in this tab." },
  "statusDetails": "Your details are in this tab.",
  "statusSaved": "Downloaded.",
  "statusUnsaved": "Not downloaded yet.",
  "storageOff": "Your browser does not let the portal keep your scores when you open another page. They stay on this page only.",
  "chooseTopic": "Choose a topic",
  "scoreLabel": "Your score",
  "answerLabel": "Your answer",
  "what": {
    "anxiety": "Your HADS anxiety score: a whole number from 0 to 21.",
    "depression": "Your HADS depression score: a whole number from 0 to 21.",
    "physical_functioning": "Your EORTC QLQ-C30 score for physical functioning: a number from 0 to 100.",
    "role_functioning": "Your EORTC QLQ-C30 score for role functioning: a number from 0 to 100.",
    "emotional_functioning": "Your EORTC QLQ-C30 score for emotional functioning: a number from 0 to 100.",
    "worry": "Your EORTC QLQ-AYA score for worry: a number from 0 to 100.",
    "relationships": "Your EORTC QLQ-AYA score for relationships: a number from 0 to 100.",
    "self_esteem": "Your EORTC QLQ-AYA score for self-esteem: a number from 0 to 100.",
    "romantic_life": "The answer you gave to the EORTC QLQ-AYA question about your romantic life.",
    "sex_life": "The answer you gave to the EORTC QLQ-AYA question about your sex life."
  },
  "direction": {
    "anxiety": "A higher score means more signs of anxiety.",
    "depression": "A higher score means more signs of depression.",
    "physical_functioning": "A higher score means better physical functioning.",
    "role_functioning": "A higher score means that daily tasks go better.",
    "emotional_functioning": "A higher score means that you feel better emotionally.",
    "worry": "A higher score means more worry.",
    "relationships": "A higher score means that your relationships are affected more.",
    "self_esteem": "A higher score means that your self-esteem is affected more.",
    "romantic_life": "Higher in the chart means that your romantic life is affected more.",
    "sex_life": "Higher in the chart means that your sex life is affected more."
  },
  "errors": {
    "topic": "Choose a topic.",
    "date": "Choose a date. It cannot be in the future.",
    "whole": "Fill in a whole number from {min} to {max}.",
    "number": "Fill in a number from {min} to {max}.",
    "answer": "Choose an answer.",
    "full": "There is no room for more scores. Remove a score first."
  },
  "added": "Added: {topic}, {date}.",
  "changed": "Changed: {topic}, {date}. There was already a score for this date.",
  "removed": "Removed: {topic}, {date}.",
  "detailsSaved": "Your details are saved in this tab.",
  "empty": "You have not added any scores yet.",
  "tableCaption": "{topic}: your scores",
  "tableDate": "Date",
  "tableScore": "Score",
  "tableAnswer": "Answer",
  "tableGroup": "Group",
  "tableRemove": "Remove",
  "removeEntry": "Remove the score of {date}",
  "noGroupYet": "No group yet: this is your first score",
  "topicLink": "Go to the topic page",
  "latestScore": "Your latest score ({score}, on {date}) falls in the group <b>{group}</b>.",
  "latestAnswer": "Your latest answer ({answer}, on {date}) falls in the group <b>{group}</b>.",
  "changeLower": {
    "one": "Your latest score ({score}, on {date}) is {points} point lower than your score before it ({previous}, on {previousDate}). That falls in the group <b>{group}</b>.",
    "other": "Your latest score ({score}, on {date}) is {points} points lower than your score before it ({previous}, on {previousDate}). That falls in the group <b>{group}</b>."
  },
  "changeHigher": {
    "one": "Your latest score ({score}, on {date}) is {points} point higher than your score before it ({previous}, on {previousDate}). That falls in the group <b>{group}</b>.",
    "other": "Your latest score ({score}, on {date}) is {points} points higher than your score before it ({previous}, on {previousDate}). That falls in the group <b>{group}</b>."
  },
  "changeSame": "Your latest score ({score}, on {date}) is the same as your score before it ({previous}, on {previousDate}). That falls in the group <b>{group}</b>.",
  "changeNeedsTwo": "Your score is {score} (on {date}). The groups on this page show how a score changed. Add a second score to see your group.",
  "detailYes": "You answered <b>yes</b> for this topic. That is the group <b>{group}</b>.",
  "detailNo": "You answered <b>no</b> for this topic. That is the group <b>{group}</b>.",
  "share": "{count} out of 100 young people are in this group.",
  "shareFiltered": "{count} out of 100 young people with the chosen filters are in this group.",
  "notDiagnosis": "This is not a diagnosis. The groups come from test data and may not fit your situation.",
  "hideScore": "Hide my score",
  "showScore": "Show my score",
  "hideAnswer": "Hide my answer",
  "showAnswer": "Show my answer",
  "youTag": "You",
  "youTagSpoken": "(your group)",
  "presetSet": "The filters are set to your details. You can change them.",
  "presetTooFew": "The filters are not set to your details. There are too few people like you in the data to show a figure.",
  "chartTitle": "{topic}: your scores over time",
  "chartSummary": "Line chart of your {count} scores for {topic}, from {first} to {last}. The table below has every score.",
  "chartSummaryOne": "Chart with your score for {topic} on {date}. The table below has the score.",
  "bandLabel": "{group}: {count} out of 100",
  "bandsNote": "The coloured bands show the groups of young people in the STRONG AYA data. These numbers are test data.",
  "legendYou": "Your scores",
  "downloaded": "Your file is downloaded. Keep it in a safe place.",
  "uploadAdded": { "one": "{count} score added from your file.", "other": "{count} scores added from your file." },
  "uploadAlready": { "one": "{count} was already here.", "other": "{count} were already here." },
  "uploadSkipped": { "one": "{count} could not be read and was skipped.", "other": "{count} could not be read and were skipped." },
  "uploadNothing": "This file has no scores that the portal knows.",
  "uploadUnreadable": "This file could not be read. Choose a file that you downloaded from this page.",
  "uploadTooLarge": "This file is too large. Choose a file that you downloaded from this page.",
  "removeTitle": "Remove your data?",
  "removeText": "This removes all your scores and details from this tab. You cannot undo this. Download your file first if you want to keep them.",
  "removeConfirm": "Remove my data",
  "removedAll": "Your scores and details are removed from this tab.",
  "idleTitle": "Are you still there?",
  "idleText": "Nothing happened on this page for a while. Your scores will be removed from this tab in 2 minutes.",
  "idleKeep": "Keep my data",
  "idleDownload": "Download and remove",
  "idleRemoved": "Your scores were removed from this tab after 30 minutes without activity. If you downloaded your file, you can upload it again.",
  "downloadedAndRemoved": "Your file is downloaded and your scores are removed from this tab.",
  "printTitle": "My scores — STRONG-AYA Info Portal",
  "printNote": "Printed on {date}. I entered these scores myself. This is not a medical record."
}
```

Add to `"glossary"` (after `"modules"`):

```json
"own_data": [
  { "term": "Score", "definition": "A number that sums up your answers to a questionnaire." },
  { "term": "Group", "definition": "People in the STRONG AYA data whose scores are in the same range. The portal shows how many out of 100 young people are in each group." },
  { "term": "HADS", "definition": "The Hospital Anxiety and Depression Scale: a short list of questions that measures signs of anxiety and depression." },
  { "term": "EORTC QLQ-C30", "definition": "A questionnaire that is used in many countries to measure the quality of life of people with cancer." },
  { "term": "EORTC QLQ-AYA", "definition": "A list of questions made for young people with cancer. It asks about worry, relationships and other things that matter at a young age." },
  { "term": "HL7 FHIR", "definition": "A standard way to store health data in a file, so that different apps can read it." },
  { "term": "EEHRxF", "definition": "The European electronic health record exchange format: the format Europe is preparing so that people can download and share their own health data. It is not final yet." }
]
```

Add to `"help"` (after `"modules"`):

```json
"own_data": [
  "<b>Return to subjects</b> (top left) brings you back to the list of subjects.",
  "<b>Your scores stay with you</b>: everything you fill in stays in this browser tab. It is removed when you close the tab, or after 30 minutes without activity. The portal warns you 2 minutes before.",
  "<b>Download my file</b> saves your scores and details as one file on your device. <b>Upload a file</b> reads such a file again on a later visit and adds it to what is in the tab.",
  "<b>Print or save as PDF</b> opens the print window of your browser with a summary you can read or keep.",
  "<b>Remove my data</b> removes everything from this tab straight away.",
  "<b>About you</b> is optional. Your answers set the filters on the topic pages, so you see young people like you.",
  "<b>Add a score</b>: choose a topic and the date, and fill in the score from your questionnaire results. Ask your doctor or nurse if you do not have your score.",
  "<b>Your scores</b> shows a chart and a table for each topic. The coloured bands are the groups of young people in the STRONG AYA data, with how many out of 100 are in each group.",
  "On a <b>topic page</b>, a sentence under the headline tells you which group your latest score falls in. <b>Hide my score</b> takes it away on that page.",
  "<b>Audio</b> only reads your own scores aloud with a voice that is on your device. <b>Glossary</b> explains the words used on this page."
]
```

In `"help"."module"` replace the sentence `<b>Compare</b> is coming soon.` by
`<b>Compare</b> opens the page where you can add your own scores and compare them.`

Add three rows to `translations/glossary.tsv` so these names are never translated (three columns, separated by
tabs, the third empty): `HL7 FHIR`, `EEHRxF`, `FHIR` — each with the same text in the second column.

## 5. Milestones

Each milestone ends with: all checks of 6.4 pass, the manual checks named in the milestone were done in the local
preview, one commit.

### Milestone 0: branch and baseline

1. `git checkout main && git pull --ff-only` (skip the pull when there is no network), then
   `git checkout -b feature/own-data`.
2. `python3 scripts/test_translate_site.py` must report 27 tests, `OK`;
   `python3 scripts/translate_site.py --check` must print `OK`. If not, stop.
3. `python3.10 -m pip install --user quickjs` and `python3.10 -c "import quickjs"`.
4. Commit `docs/plan_own_data.md` and `docs/examples/own_data_sample.json`:
   `Add plan and sample file for "Explore your own data"`. Leave the other untracked files in the working folder
   alone (`comments.md`, `data/yce_communities.json`, `docs/national_communities_uncertain.md`,
   `scripts/check_yce_communities.py`): they are not part of this work.

### Milestone 1: the page, entry and storage

1. `web/js/own_data.js` as in 3.2 to 3.6 (everything except what needs the file).
2. `web/js/own_data_file.js` with only a stub `download()` that does nothing yet (milestone 2 fills it), so the
   script tags can be added once.
3. `web/own_data.html` (3.7) and `web/js/own_data_page.js` with steps 1 to 8, 12 and 13 of 3.7. The **Download**,
   **Upload** and **Print** buttons are in the page but `disabled` until milestone 2; the chart container stays empty
   until milestone 3; the sentence in a topic block comes in milestone 4 (leave the paragraph out until then).
4. The card on `web/modules.html` (4.1) and the styles (3.15).
5. `web/i18n/en.js`: the whole `ownData` group, `glossary.own_data`, `help.own_data` (4.2).
6. The two script tags on all 18 existing pages (3.1).
7. `web/js/read_aloud.js`: the change of 3.13.
8. `scripts/test_own_data.py` with the tests of 6.1 and 6.3, `scripts/requirements-dev.txt` with the one line
   `quickjs`.
9. `scripts/test_translate_site.py`: `PAGE_COUNT = 19`; in `test_inline_rules` remove the line that expects
   "Young adult waving" (the image text is now empty); in `test_tooltip_attribute_unit` use the page
   `module_c/anxiety.html` instead of `modules.html` (it still has "Coming soon" tooltips on its filter buttons) and
   correct the comment. Run `python3 scripts/translate_site.py --check`; if it reports the `hreflang` block of the new
   page, run `python3 scripts/translate_site.py` once (without a key it only rewrites generated parts) and check
   again.

Manual checks: add, change (same date) and remove scores for one topic of each input kind; errors appear at the
right field and the focus goes there; reload and go to another page and back (the data is still there); close the
tab and open the page again (the data is gone); **Remove my data**; set `IDLE_LIMIT_MS` to 60 seconds and
`IDLE_WARN_MS` to 30 seconds for a moment to see the warning, **Keep my data**, the wipe and the notice (then set
the real values back); the page at 320 px, in contrast and dark mode, with the keyboard only.

Commit: `Add own data page with score entry kept in the browser tab`.

### Milestone 2: the file and the printable summary

1. `web/js/own_data_file.js`: `toBundle()`, `fromBundle()`, `download()` (3.9, 3.10); `merge()` in `own_data.js`.
2. `web/fhir/CodeSystem/own-data.json` (3.9).
3. `own_data_page.js`: steps 9, 10 and 11 of 3.7; enable the three buttons. The idle dialog's **Download and
   remove** now works.
4. Print rules and the print header (3.11).
5. Tests of 6.2.

Manual checks: download; open the file in a text editor (no name, no address, only what was entered); remove the
data; upload the file (everything is back); upload it again (nothing is added twice, the message says so); upload
`README.md` renamed to `.json` and a file of 2 MB (clear messages, nothing changes); upload
`docs/examples/own_data_sample.json`; the print preview shows a clean summary on white.

Commit: `Add FHIR download, upload and printable summary for own data`.

### Milestone 3: the trend chart

1. `parseCountsCsv()` in `visualisation.js` (3.12, change 1).
2. `web/js/own_data_chart.js` (3.8) and the calls in `own_data_page.js`; the shares from the CSV files; the sentence
   with the share in each topic block (the sentence builder lives in `own_data.js` or `own_data_page.js` so that
   milestone 4 can use the same texts).
3. Chart tests of 6.2 as far as they are logic (the positions of bands and points are computed by a pure function
   `layout(options, width)` that returns numbers; the tests call that function, not the drawing).

Manual checks: one, two and ten scores; all four scales; band labels readable at 320 px and at text size "Extra
large"; contrast and dark mode; a screen reader (or the accessibility tree in the browser's developer tools) gets
one image with the summary, then the table.

Commit: `Add trend chart with STRONG AYA group bands to own data page`.

### Milestone 4: the topic pages

1. The remaining changes in `visualisation.js` (3.12, changes 2 to 5).
2. `web/js/own_data_topic.js` and its script tag on the 14 topic pages.
3. The Compare link on the 14 topic pages; `scripts/test_translate_site.py`: add `'../own_data.html'` to the
   expected links in `test_links_and_paths` (that test looks at `module_a/chemotherapy.html`, whose Compare link has
   no `?topic=` part; links are stored as they are written, query included).
4. `web/i18n/en.js`: the changed sentence in `help.module`.
5. Tests of 6.2 for the pre-set rule.

Manual checks, with own data in the tab: every one of the 14 topic pages shows the right sentence; the "You" tag
follows the view (simple, detailed, pie, bar; none in the table); **Hide my score** and back; details `female` +
`blood` pre-set both filters and the note says so; `intersex` pre-sets nothing and the note says why; changing a
filter by hand removes the note and is kept on the next topic page; changing a detail on the own-data page makes the
pre-set follow again. Without own data: every topic page looks and works exactly as before, apart from the Compare
link.

Commit: `Show the visitor's own group on topic pages and pre-set filters from their details`.

### Milestone 5: documentation and the last checks

1. `web/accessibility.html`: in "How accessible is the portal now?" take "Compare" out of the sentence about
   buttons that do nothing yet, and add two list items in the style of the others: the trend chart is a picture with
   a spoken summary and a table with every score; the own data is removed after 30 minutes without activity, with a
   warning 2 minutes before that lets you keep it.
2. `README.md`: a section `## Explore your own data` before `## Glossary`, in the style of the other sections
   (prose, file names in backticks): what a visitor can do; where the data lives and when it goes (including the
   restored-tab case and the shared `strongaya.github.io` origin); the topics and details (the table of 3.2 in short);
   how groups are found, with the provisional limits; the file format (FHIR R4, what the Bundle holds, the code
   system file, the sample in `docs/examples/`, the wording rule about the EEHRxF, how to validate a file by hand at
   `validator.fhir.org` with made-up data only); the lock-down; the tests and how to run them; the open points of
   section 8. Also correct the sentence in "Accessibility (EN 301 549)" if it names "Compare" as not working.
3. `translations/glossary.tsv`: the three rows (4.2).
4. Run every check of 6.4 once more, and the whole manual checklist of section 7.

Commit: `Document own data feature and update accessibility statement`.

## 6. Automated tests (`scripts/test_own_data.py`)

A `unittest` file, run with `python3.10 scripts/test_own_data.py`. It loads the JavaScript files into the QuickJS
engine with small stand-ins for the browser. This skeleton is known to work on this machine:

```python
import json, os, unittest
import quickjs

WEB = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'web')

STUBS = r'''
var window = globalThis;
var __now = Date.parse('2026-12-01T10:00:00Z');
Date.now = function () { return __now; };
function __storage() {
    var data = {};
    return {
        getItem: function (k) { return Object.prototype.hasOwnProperty.call(data, k) ? data[k] : null; },
        setItem: function (k, v) { data[k] = String(v); },
        removeItem: function (k) { delete data[k]; }
    };
}
var sessionStorage = __storage();
window.t = function (key) { return key; };
'''

def read(rel):
    with open(os.path.join(WEB, rel), encoding='utf-8') as handle:
        return handle.read()

def engine(*files):
    ctx = quickjs.Context()
    ctx.eval(STUBS)
    for rel in files:
        ctx.eval(read(rel))
    return ctx

def js(ctx, expression):
    """The value of a JavaScript expression, through JSON."""
    return json.loads(ctx.eval('JSON.stringify(' + expression + ')'))
```

`new Date()` without arguments does not follow `__now` in this engine; where the code needs "today" let it call one
small function (`today()`), and let the tests replace it (`AYA_OWN_DATA._setToday('2026-12-01')`), or pass the date
in. Keep such test doors to the minimum and start their names with `_`.

### 6.1 `own_data.js`

- **Values**: for a HADS topic `0`, `21`, `"7"`, `" 7 "` pass; `-1`, `22`, `7.5`, `"7,5"`, `""`, `"abc"`, `"12abc"`,
  `"1e1"`, `null`, `NaN` fail with `'whole'`. For a 0–100 topic `0`, `100`, `66.67`, `"66,67"`, `"66.67"` pass;
  `100.01`, `"66.678"`, `-0.1`, `"1e2"` fail with `'number'`. For an answer topic `0`, `33.33`, `66.67`, `100`, `33.3`,
  `67` pass (and return the exact values `33.33` and `66.67`); `50`, `34`, `""` fail with `'answer'`.
- **Dates** (today = 2026-12-01): `2026-12-01`, `1980-01-01`, `2024-02-29` pass; `2026-12-02`, `1979-12-31`,
  `2026-02-30`, `2025-02-29`, `26-12-01`, `2026-1-5`, `""`, `"today"` fail with `'date'`.
- **Unknown topic**: `'chemotherapy'` and `'x'` fail with `'topic'`.
- **Level groups**: anxiety 0 and 7 `none`; 8 and 10 `mild`; 11 and 14 `moderate`; 15 and 21 `severe`. Worry 0
  `notAtAll`; 0.4 `notAtAll`; 0.5, 33, 33.33, 33.5 `aLittle`; 33.51, 34, 66.67, 67 `quiteABit`; 67.01, 71.43, 100
  `veryMuch`. Romantic life 0, 33.33, 66.67, 100 give the four ids in order.
- **Change groups**: 80 to 70 `declined`; 80 to 70.01 `stable`; 80 to 60.5 `declined`; 80 to 60
  `significantly_declined`; 70 to 80 `improved`; 70 to 79.99 `stable`; 66.67 to 56.67 `declined` (a floating-point
  case: the difference must be rounded to 2 decimals first); equal scores `stable`.
- **`groupFor`**: `null` without data; `level` with the newest entry when entries were added out of order;
  `needsTwo` with one functioning entry; `change` uses the newest and the one before it, not the first; `detail` for a
  given treatment detail (`received` for `true`, `notReceived` for `false`) and `null` when it is not given.
- **Store**: add, replace on the same date (`replaced: true`, one entry), remove; the state survives a new engine
  that is given the same storage content; storage content that is not JSON, has `"v": 2`, or holds an entry with the
  value `"<img>"` gives an empty or cleaned state without an exception; the 501st entry fails with `'full'`.
- **Details**: unknown key and unknown value return `false`; `''` removes; `detailFilters()` gives `null`, then
  `{ cancerType: 'all', sex: 'female' }`, then `{ cancerType: 'blood', sex: 'female' }`.
- **Merge**: an entry with a new date is added; the same topic and date keeps the tab's value and counts as
  `already`; a detail fills only an empty field.
- **Idle**: with data and the clock moved 27, 28.5 and 30 minutes after the last activity `idleState()` is
  `'active'`, `'warn'`, `'expired'`; with an empty state always `'active'`; `clear('idle')` sets the notice item and
  empties the data.

### 6.2 `own_data_file.js`, the pre-set rule and the chart layout

- **Round trip**: a state with every topic and every detail goes through `toBundle()` and `fromBundle()` and comes
  back equal.
- **The sample**: `fromBundle()` of `docs/examples/own_data_sample.json` gives exactly sex `intersex`, type of cancer
  `blood`, chemotherapy `true`, radiotherapy `false`, hormone therapy `false`, mental health support `true`, and the
  entries anxiety 9, physical functioning 86.67 and romantic life 66.67, all on 2026-11-20; `skipped` is 0.
- **Structure**: `toBundle()` of that state, with fixed ids and time, equals the sample in everything except the
  `urn:uuid:` values and the three time stamps (compare the two objects after replacing those).
- **Shape**: no `Patient.gender`, `name`, `birthDate` or `identifier`; every `Observation` has `status`, `category`,
  `code`, `subject`, `performer`, `effectiveDateTime` and exactly one `value[x]`; every `reference` equals a
  `fullUrl` in the file; the `fullUrl`s are all different.
- **Hostile input**: `null`, a list, `{}`, a `Patient`, a Bundle without `entry` give `ok: false`. In a copy of the
  sample: the own code removed from a score that has a standard code (still read); the own code removed from one that
  has none (ignored); the codings in reverse order (still read); a value of `"9"` as text, `22`, `-1`, `1e9` (skipped,
  counted); a date `2099-01-01` (skipped); a boolean as the text `"true"` (skipped); an answer code `__proto__` and a
  question code `constructor` (no exception, nothing added); a `text.div` holding `<img src=x onerror=alert(1)>`
  (the result holds no such text anywhere).
- **Code system file**: the codes and displays in `web/fhir/CodeSystem/own-data.json` are exactly the own codes and
  displays the JavaScript uses, and its `url` equals `CODE_SYSTEM`.
- **Pre-set rule**: keep the rule of 3.12 (change 4) in a small pure function in `visualisation.js`
  (`presetFilters(saved, wanted)` returning `{ filters, filtersBy, note }`) and test: no details; details with enough
  people; `intersex`; a choice made by hand; details removed after a pre-set.
- **Chart layout**: for each scale the band edges and tick values of 3.8; a value on a band edge is drawn inside
  the band `levelGroup()` names for it; one entry sits in the middle; later dates have larger x values; equal dates
  cannot occur.

### 6.3 The whole page set

- **One scope**: join the texts of the scripts of a topic page, and of `own_data.html`, in page order, and check
  that `new Function(joined)` does not throw. A second top-level `const`, `let` or `class` with the same name is a
  syntax error there, which is exactly the fault that broke the site once (`const SITE_ROOT`):

  ```python
  def parses_together(files):
      ctx = quickjs.Context()
      ctx.set('SRC', '\n;\n'.join(read(rel) for rel in files))
      return ctx.eval('(function () { try { new Function(SRC); return "ok"; } catch (e) { return String(e); } })()')
  ```

- **Strings**: `web/i18n/en.js` is valid (the part after `window.AYA_STRINGS =` parses as JSON); every
  `t('ownData....')` key that appears in the new scripts exists; every key under `ownData` is used. Keys that the
  code builds from a variable are checked against their lists instead: every topic id of `TOPICS` has a `what` and a
  `direction` text, every error name of 3.4 (and `full`) has an `errors` text, and `presetSet` and `presetTooFew`
  exist.
- **Pages**: every `.html` file in `web/` and `web/module_*/` has script tags for `js/own_data.js` and
  `js/own_data_file.js`, after `js/portal.js`; `own_data.html` has the security policy before the first script, no
  inline script and no `<style>`; every topic page has a Compare link to `../own_data.html`; no page still has a
  Compare button with "Coming soon".
- **No leaks**: the new scripts do not contain `localStorage`, `indexedDB`, `document.cookie`, `XMLHttpRequest`,
  `sendBeacon`, `WebSocket` or `eval(`; `own_data_file.js` does not contain `innerHTML`; the only `fetch(` in the new
  scripts is the one for the CSV in `own_data_page.js`.

### 6.4 The checks to run after every milestone

```shell
python3.10 scripts/test_own_data.py                 # all tests pass
python3 scripts/test_translate_site.py              # all tests pass (27 at the start)
python3 scripts/translate_site.py --check           # prints OK
python3 -c "import json;json.load(open('docs/examples/own_data_sample.json'))"
git status --short                                  # only files this plan names are changed
```

## 7. Manual test checklist (local preview, before the branch is offered for review)

1. Chrome or Edge, Firefox, and Safari if there is a Mac or iPhone at hand: enter data, download, close the tab,
   open a new one, upload, see the trend, visit three topic pages. On a phone: the same, and the download lands
   somewhere the visitor can find.
2. Keyboard only: every control can be reached and used, the focus is always visible, dialogs close with Escape and
   give the focus back.
3. A screen reader (NVDA with Firefox, or VoiceOver): labels, hints, errors, status messages, the chart summary, the
   table, the personal sentence on a topic page, the idle warning.
4. 320 px wide; text size "Extra large"; contrast mode; dark mode; print preview; Windows high contrast if at hand.
5. The developer tools' network panel stays empty of anything but the portal's own files while data is entered,
   downloaded, uploaded and shown; `localStorage` holds no score; the address bar never shows a score.
6. **Audio** on the own-data page and on a topic page: with a device voice the personal parts are read; with an
   online voice (after agreeing in the dialog) they are skipped.
7. Chrome's own "Translate this page": the personal parts stay as they are.
8. A file made by the page, checked by hand at <https://validator.fhir.org> (FHIR 4.0.1): 0 errors. Use made-up
   scores only: the validator is someone else's server.

## 8. Open points for the maintainers (none of them blocks the work on the branch)

| Point | State | What is needed |
|---|---|---|
| **Questionnaire licences** (required before going public) | The page shows no questionnaire questions, only the names, score ranges and group limits. HADS: rights with GL Assessment, licensed through Mapi Research Trust outside the UK and Ireland, paid per use; its terms do not fit an open website. EORTC QLQ-C30 and QLQ-AYA: permission per study, also for free academic use; nothing covers use by the public outside a study. No rights holder says anything about showing score ranges; they are in the open literature, so the risk is judged low | Written confirmation from Mapi Research Trust / GL Assessment and from the EORTC Quality of Life Group for what the page shows and stores. EORTC lists STRONG AYA as a related project, so there is a direct way in |
| **Test with young people** (required before going public) | Not done | A round with AYA patients or a patient panel: the wording, whether typing a score is doable, how seeing one's own group feels, the idle warning |
| **Answering the questionnaires on the site** | Left out on purpose: the questions are copyrighted and this repository is public | With licences: a step-by-step questionnaire that computes the score. The file format leaves room (a FHIR `QuestionnaireResponse` next to each `Observation`) |
| **The functioning groups** | Latest against previous score, 10 and 20 points: an assumption. Published change sizes for the QLQ-C30 are 5 to 10 points for groups, and their authors say they do not apply to one person | The definition the federated analysis uses for "declined", "stable" and "improved" |
| **QLQ-AYA scoring** | Not public; the instrument is published as the QLQ-AYA30, and "romantic life" and "sex life" are single questions inside its Relationships scale. The portal assumes 0 to 100, higher is more affected | The scoring instructions the project received from EORTC |
| **Namespace of the own codes** | The GitHub Pages address, in one constant | A permanent address the project controls (for example under `strongaya.eu`). Files made before the change need converting, or the reader must accept both |
| **SNOMED CT** | Used for HADS, sex and blood cancers. Its use needs a licence of a member country (the Netherlands is one) | Confirm the licence covers the portal. Confirm the fit of `372130007` "Malignant neoplasm of skin" and `126950007` "Neoplasm of nervous system" for the portal's "skin" and "brain" groups before adding them; "solid tumours" has no fitting concept |
| **The EEHRxF** | A draft (feedback until 21 December 2026, adoption due by 26 March 2027, first official implementation guide due by 31 October 2027). The file is plain FHIR R4 and sets no profile | Read the adopted text and the guide when they appear; change the file format version when the file changes |
| **Data protection officer** | Follows after the proof of concept (maintainer's decision) | Review of: data only in the visitor's browser, the downloadable file, the shared GitHub Pages origin |
| **Medical device assessment** | Follows after the proof of concept (maintainer's decision). The European guidance on software names software that scores depression as an example of a medical device; a page that only stores and shows a typed score next to group data, without advice, is closer to the border but not clearly outside | A decision by someone qualified at the coordinating institution before the page goes public |

## 9. Out of scope

- A security policy on the topic pages (they load images from beatcancer.eu and Plotly; it needs a browser test of
  the pie and bar views).
- Encrypting the file; accounts; storing anything on a server; reminders.
- Averages, medians or percentiles of the STRONG AYA data in the chart (they need new output of the federated
  analysis).
- Translations: the DeepL workflow picks the new page and strings up when the branch reaches `main`.
- The other untracked files in the working folder.

## 10. Sources checked on 1 December 2026

The format and the codes:

- Regulation (EU) 2025/327 on the European Health Data Space, Articles 3(2), 5, 14 and 15:
  <https://eur-lex.europa.eu/eli/reg/2025/327/oj/eng>
- Draft Commission Implementing Regulation on the EEHRxF, Ares(2026)10884928, 23 November 2026 ("version R4 of HL7
  FHIR shall be used"):
  <https://ec.europa.eu/info/law/better-regulation/have-your-say/initiatives/17512-European-Health-Data-Space-specifications-for-the-European-electronic-health-exchange-format-EEHRxF-_en>
- FHIR R4: <https://hl7.org/fhir/R4/bundle.html>, <https://hl7.org/fhir/R4/observation.html>,
  <https://hl7.org/fhir/R4/provenance.html>, <https://hl7.org/fhir/R4/patient.html> (the meaning of `gender`)
- HL7 terminology server (SNOMED CT International 2026-07-01, LOINC 2.83): <https://tx.fhir.org/r4>; NCI Thesaurus:
  <https://api-evsrest.nci.nih.gov/api/v1/concept/ncit/C181143>
- HL7 validator: <https://validator.fhir.org>
- Precedent for one FHIR R4 file with `Patient` and `Observation` that a person exports themselves:
  <https://simplifier.net/guide/implementationguide-hb-dataexport>

The measures and how to show them:

- HADS bands: Snaith RP. The Hospital Anxiety And Depression Scale. Health Qual Life Outcomes 2003;1:29.
- EORTC QLQ-C30 Scoring Manual, 3rd edition: <https://www.eortc.org/app/uploads/sites/2/2018/02/SCmanual.pdf>
- QLQ-AYA30: Sodergren SC et al. Development of a Health-Related Quality of Life Tool for Adolescents and Young
  Adults With Cancer. JAMA Netw Open 2025;8(12):e2549071. <https://pmc.ncbi.nlm.nih.gov/articles/PMC12717613/>
- Showing people their own scores: Snyder C et al. Making a picture worth a thousand numbers: recommendations for
  graphically displaying patient-reported outcomes data. Qual Life Res 2019;28(2):345–356 (line charts, one direction
  per chart, labels for ranges only with supporting data, say that a comparison group may not fit).
- Software as a medical device: MDCG 2019-11 rev.1, guidance on qualification and classification of software under
  Regulation (EU) 2017/745.
