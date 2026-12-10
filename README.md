# Awesome Internships Asia

A bilingual catalog of research internships, with program costs, application deadlines and checklists.

Each program lives in `data/programs/<slug>.json`. Use an existing entry as a template and include links to official sources. The file name and the `id` field must match.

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
