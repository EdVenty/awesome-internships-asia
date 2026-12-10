# Awesome Internships Asia

A bilingual catalog of research internships, with program costs, application deadlines and checklists.

Each program lives in `data/programs/<slug>.json`. Use an existing entry as a template and include links to official sources. The file name and the `id` field must match.

The cost filter covers application and participation charges, including tuition. Set
`costType` to `free` when official sources confirm there are no such charges.
A listed `fee` defaults to `fee`, and entries without fee information default
to `unknown`. Use `costType` to override those defaults when needed. Travel,
lodging and insurance are described separately in the program details.

Use Node.js 24.

```sh
npm ci
npm run dev
```

Open the `/awesome-internships-asia/` path on the local server. The GitHub Pages workflow builds and deploys the catalog on pushes to `main`. Its publishing source is GitHub Actions.
