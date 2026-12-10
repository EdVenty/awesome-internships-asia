# Awesome Internships Asia

A bilingual catalog of research internships, with program costs, application deadlines and checklists.

See [Add an internship program](CONTRIBUTING.md) to submit a new entry.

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

## Machine-readable catalog

The published site provides [llms.txt](https://edventy.github.io/awesome-internships-asia/llms.txt)
as an index for agents, [llms-full.txt](https://edventy.github.io/awesome-internships-asia/llms-full.txt)
for the full catalog in English and Russian, and
[JSON](https://edventy.github.io/awesome-internships-asia/api/internships.json)
for structured data. The build generates the exports from the program records.
