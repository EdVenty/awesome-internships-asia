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

For the English catalog, start at [llms.txt](https://edventy.github.io/awesome-internships-asia/llms.txt)
or fetch [llms-full.txt](https://edventy.github.io/awesome-internships-asia/llms-full.txt) directly.
For Russian, use [ru/llms.txt](https://edventy.github.io/awesome-internships-asia/ru/llms.txt)
or [ru/llms-full.txt](https://edventy.github.io/awesome-internships-asia/ru/llms-full.txt).
Each full export contains one entry per program in its own language and is
generated from the same records as the website.
