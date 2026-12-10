import { programs } from '../lib/catalog-content.js';
import { deadlineDate, formatDate, statusOf } from '../lib/catalog.js';
import { messages, topicName } from '../lib/i18n.js';

export const prerender = true;

export function GET({ site }) {
  const base = new URL(import.meta.env.BASE_URL.replace(/\/?$/, '/'), site);
  const now = Date.now();
  const lines = [
    '# Awesome Internships Asia',
    '',
    '> Research internship catalog in English and Russian. Dates and application status reflect the catalog at build time.',
    '',
    `[Structured catalog (JSON)](${new URL('api/internships.json', base)})`,
  ];

  for (const locale of ['en', 'ru']) {
    const t = messages[locale];
    lines.push('', locale === 'en' ? '## English' : '## Русский');
    for (const record of programs) {
      const program = locale === 'en' ? { ...record, ...record.en } : record;
      const link = new URL(locale === 'ru' ? 'ru/' : '', base);
      link.searchParams.set('program', program.id);
      lines.push('', `### ${program.title}`, '', `[${program.org}](${link})`, '', program.description, '');

      const facts = [
        [t.location, `${program.city}, ${t.regions[program.region]}`],
        [t.statusFilter, t.statuses[statusOf(program, now)]],
        [t.deadline, program.deadline
          ? [deadlineDate(program, locale), program.time, program.zone].filter(Boolean).join(' ')
          : program.deadlineNote || t.unknownDeadline],
        [t.opens, program.opens
          ? [formatDate(program.opens, locale), program.openTime, program.zone].filter(Boolean).join(' ')
          : program.opensLabel],
        [t.duration, program.period],
        [t.audience, program.audienceLabel],
        [t.topics, program.tags.map(tag => topicName(locale, tag)).join(', ')],
      ];
      for (const [label, value] of facts) {
        if (value) lines.push(`- **${label}** — ${value}`);
      }

      const details = [
        [t.eligibility, program.eligibility],
        [t.research, program.research],
        [t.languageReqs, program.language],
        [t.financing, [program.fee, program.fundingLabel, program.funding].filter(Boolean).join('\n\n')],
        [t.route, program.route],
        [t.notes, program.notes],
      ];
      for (const [label, value] of details) {
        if (value) lines.push('', `#### ${label}`, '', value);
      }

      lines.push('', `#### ${t.checklist}`, '');
      for (const step of program.checklist) {
        lines.push(`- ${step[locale]}`);
        if (step.guide) {
          const source = program.sources[step.guide.source];
          lines.push(`  ${step.guide[locale]} [${source.label}](${source.url})`);
        }
      }

      lines.push('', `#### ${t.sources}`, '');
      for (const source of program.sources) lines.push(`- [${source.label}](${source.url})`);
      if (program.checked) lines.push('', t.checkedOn(formatDate(program.checked, locale)));
    }
  }

  return new Response(lines.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
