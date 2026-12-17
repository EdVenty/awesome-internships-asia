# Contributing to Awesome Internships Asia

Open a pull request to add a research internship, update an existing entry, or fix the catalog.

## Submit a pull request

1. [Fork EdVenty/awesome-internships-asia](https://github.com/EdVenty/awesome-internships-asia/fork) and create a branch from `main` in your fork. If you have write access, you can create the branch in this repository.
2. Make your changes, commit them, and push your branch to GitHub.
3. [Open a pull request](https://github.com/EdVenty/awesome-internships-asia/compare) with `EdVenty/awesome-internships-asia` as the base repository and `main` as the base branch. If you used a fork, select **compare across forks** and choose your branch.
4. Give the PR a specific title, such as **Add the 2027 Example University Summer Research Program**. In the description, summarize what you added or changed, link the official sources, flag any pending details, and say what you checked.

You can copy this into the PR description:

```markdown
## Changes
- Program name and intake, or the catalog change you made.

## Sources
- Official program announcement or other source used to verify the change.

## Pending details
- Dates, fees, funding or host labs still awaiting confirmation, if applicable.

## Verification
- Build result or the catalog page you checked.
```

## Edit program data

- **New program.** Copy a similar file from [`data/programs/`](data/programs/). Give it a unique lowercase, hyphenated filename and set `id` to the filename without `.json`.
- **Existing program.** Edit its JSON file in place. Keep its `id` so existing program links continue to work.
- **Discovery date.** Set `discoveredAt` to the date a moderator first found the program or intake, in `YYYY-MM-DD` (UTC). Keep the original value on updates. Omit the field if the date is unknown.
- **Program details.** Include eligibility, dates and deadline, fees, funding, labs or research topics, and how to apply. Use official sources and mark details that the organizer has yet to confirm. Put the official program page first in `sources`.
- **Languages.** Put Russian text in the top-level fields and English text under `en`. Keep `en.sourceLabels` in the same order as `sources`. Include both languages in each checklist step.

Run the build with Node.js 24 before opening the PR:

```sh
npm ci
npm run build
```
