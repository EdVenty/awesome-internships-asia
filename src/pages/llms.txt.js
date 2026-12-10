export const prerender = true;

export function GET({ site }) {
  const base = new URL(import.meta.env.BASE_URL.replace(/\/?$/, '/'), site);
  const links = [
    ['Full catalog in Markdown', 'llms-full.txt', 'All internship records in English and Russian.'],
    ['Structured catalog (JSON)', 'api/internships.json', 'Program data, checklists and official sources.'],
  ];
  const body = [
    '# Awesome Internships Asia',
    '> A bilingual catalog of research internships in Asia, with eligibility, deadlines, costs and funding.',
    '## Catalog\n\n' + links.map(([label, path, description]) =>
      `- [${label}](${new URL(path, base)}): ${description}`).join('\n'),
    '## Optional\n\n' + `- [English website](${base})\n- [Russian website](${new URL('ru/', base)})`,
  ].join('\n\n');
  return new Response(body + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
