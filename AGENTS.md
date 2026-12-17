# Awesome Internships Asia

This repository publishes a bilingual catalog of research internships in Asia. A program record describes one intake or application route, including eligibility, deadlines, costs, financial support, research hosts and the steps needed to apply. The site is built with Astro and a React catalog and deployed as static files to [GitHub Pages](https://edventy.github.io/awesome-internships-asia/).

## Repository map

| Path | Responsibility |
| --- | --- |
| [`data/programs/`](data/programs/) | One JSON record per program or intake. Edit these files to change catalog content. |
| [`scripts/catalog.mjs`](scripts/catalog.mjs) | Build-time validation and construction of localized source labels. |
| [`src/lib/catalog-content.js`](src/lib/catalog-content.js) | Loads the program files with Astro's build-time glob and passes them through validation. |
| [`src/pages/api/internships.json.js`](src/pages/api/internships.json.js) | Static JSON used by the catalog UI. |
| [`src/components/CatalogPage.astro`](src/components/CatalogPage.astro) | Site shell, locale switch, layout and API URL. |
| [`src/components/Catalog.jsx`](src/components/Catalog.jsx) | Filters, program cards, detail dialog, lab cards, favorites and application checklists. |
| [`src/lib/catalog.js`](src/lib/catalog.js) | Search, filtering, sorting, date formatting, status and checklist compatibility. |
| [`src/lib/i18n.js`](src/lib/i18n.js) | English and Russian UI labels, region names and topic translations. |
| [`src/lib/repository.js`](src/lib/repository.js) | GitHub links used by the catalog's Add and Edit actions. |
| [`src/styles/catalog.css`](src/styles/catalog.css) | Shared styles for the catalog and program detail dialog. |
| [`src/pages/`](src/pages/) | English catalog at the site root, Russian under `/ru/`, and static `llms.txt` / `llms-full.txt` exports. |
| [`astro.config.mjs`](astro.config.mjs) and [`.github/workflows/pages.yml`](.github/workflows/pages.yml) | Site base path and GitHub Pages build and deployment. |

## Development and verification

Use Node.js 24 and install the locked dependencies with `npm ci`. Start the site with `npm run dev` and open `/awesome-internships-asia/` or `/awesome-internships-asia/ru/`. Build with `npm run build` and use `npm run preview` to serve the generated `dist/` locally. The main-branch Pages workflow builds and deploys `dist/`.

- For a content change, build the site and open the affected card in both languages. Verify source links, intake, dates and amounts against the official announcement.
- For a UI change, check desktop and narrow layouts, keyboard navigation, direct program links, and filter reset and URL restoration where relevant.
- For a change to the catalog format, inspect the generated `dist/api/internships.json` and the generated agent exports as applicable. Keep the JSON files as the source for catalog content.
- Use Astro's configured base path in links to site pages and assets. Links that assume the domain root can break on GitHub Pages.
- Filters and the open program are represented in query parameters. Keep existing parameter names and program IDs stable. Favorites and checklist progress are stored in the browser. Preserve checklist step IDs when possible and use `previousId` when replacing a step whose saved state should carry over.
- Application status is evaluated from the current time, opening date and deadline before falling back to the record's configured status. Static exports capture status at build time.

## Add or update an internship program

Start with a comparable file in [`data/programs/`](data/programs/). Check whether the program already exists. Update that file in place for corrections or changes to the same entry. For a new entry, use `data/programs/<slug>.json` with a lowercase, hyphenated slug and a matching `id`.

Keep shared values at the top level. Put Russian display text in top-level text fields and the corresponding English text under `en`. The English catalog overlays `en` onto the record. Keep the English text current whenever Russian text changes. Official names and identifiers can be shared. Use the existing region, audience, status and tag conventions in [`src/lib/i18n.js`](src/lib/i18n.js).

### Fields to fill in

| Fields | What to record |
| --- | --- |
| `id`, `title`, `org`, `region`, `city` | Stable slug, official program name and intake, host institution, supported region code, and city or campus. Translate the location under `en.city`. |
| `description`, `period` | A short overview plus the placement dates, duration or scheduling rules. |
| `audience`, `audienceLabel`, `eligibility` | Filter codes (`bachelor`, `master`, `graduate`, `phd`), a short label, and the actual eligibility rules. Include year-of-study, enrollment, nomination or affiliation restrictions when documented. |
| `tags`, `keywords`, `priority` | Existing topic names, optional search terms, and a numeric featured sort order consistent with nearby entries. Lower priority numbers sort first. |
| `opens`, `openTime`, `opensLabel` | Opening date as `YYYY-MM-DD`, optional local time as `HH:mm`, or a localized opening note when the date is pending. |
| `deadline`, `time`, `offset`, `zone`, `deadlineNote`, `status` | Official closing date and local time, numeric offset such as `+09:00`, a display label such as `JST (UTC+9)`, and any notes or status appropriate to the intake. The code defaults to `23:59` when a closing date has no time. Use a localized note when the date is unpublished. |
| `languageType`, `language` | Code `no`, `proof` or `varies`, and the actual requirements and acceptable proof. |
| `fee`, `costType` | Application, tuition or participation charges with currencies and units. The cost filter treats a listed fee as `fee`, and missing information as `unknown`. Use `free` when official sources confirm there is no application or participation charge. |
| `fundingType`, `fundingLabel`, `funding` | Code `stipend`, `partial`, `self` or `unknown`; a short label and details about amount, eligibility, housing, travel, waivers and uncovered expenses. Cost and funding are independent. |
| `research`, `researchSources`, `labs` | Research areas and how placements are assigned, optional indices for official directories or project lists, and individual labs where the source identifies them. |
| `route`, `notes` | Where and how to apply, including supervisor consent or nomination where required, plus any additional timing or conditions. |
| `sources`, `en.sourceLabels` | Official HTTPS URLs with Russian labels and English labels in the same order. Put the official program page first because the detail view uses it as the primary link. |
| `checklist` | A bilingual application checklist ordered as the applicant would complete it. Use stable, unique step IDs. |
| `discoveredAt` | Optional date when a moderator first found the program or intake, as `YYYY-MM-DD` (UTC). Keep it when updating an entry, and omit it when the date is unknown. The New badge lasts seven days from this date. |
| `checked` | Optional verification date as `YYYY-MM-DD`. Set it to the date you checked the sources. |

Verify each material claim against the official page, intake announcement or linked document. Keep intake years explicit and record pending information as such. For example, a previous intake's stipend or laboratory roster can provide context if its year is stated.

### Lab cards

Each optional top-level `labs` entry contains a unique official `name`, a short description in `en` and `ru`, and an optional official HTTPS `url`. Use `researchSources` for directories, mentor rosters and project lists. Its values are zero-based indices into `sources`. When availability varies by intake, explain the distinction in the research summary or the card description.

```json
{
  "labs": [
    {
      "name": "Example University Imaging Lab",
      "en": "Works on computational imaging and microscopy.",
      "ru": "Занимается вычислительной визуализацией и микроскопией."
    }
  ]
}
```

### Application checklist

Each step has `id`, `en` and `ru`. Use short actions such as confirming eligibility, selecting a lab, preparing documents, requesting references or submitting the application. When a step needs instructions, add optional `guide.en`, `guide.ru` and `guide.source`. The source is a zero-based index into `sources`. If you reorder sources, update both guide references and `researchSources`.

## Submit a catalog contribution

1. Fork [EdVenty/awesome-internships-asia](https://github.com/EdVenty/awesome-internships-asia) and create a branch from `main`. Contributors with write access can branch in the repository.
2. Add or edit the relevant JSON file and run the checks above. Use one PR for related changes.
3. Commit and push the branch, then open a PR targeting `main` in `EdVenty/awesome-internships-asia`. For a fork, choose **compare across forks** and select the branch in your fork.
4. Use a specific title, for example `Add Example University summer internship for 2027` or `Update the 2027 deadlines for Example University`.
5. In the description, include the program and intake, a summary of the edits, official source links, any unresolved dates or conditions, and checks performed. For UI changes, include what you verified in the affected language and viewport.

Use this outline for a new program proposal or the PR description:

```markdown
## Program
Official name, institution, location and intake.

## Changes
Record added or fields updated. Mention eligibility, deadline, costs, funding
and the application route when relevant.

## Sources
Official program page and links for any claims that need separate evidence.

## Pending details
Unpublished deadlines, fees, funding or host labs, if applicable.

## Verification
Build result and the catalog routes or cards checked.
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for the contributor-facing entry point linked from the catalog.
