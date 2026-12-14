import { programs } from './catalog-content.js';
import { deadlineDate, formatDate, statusOf } from './catalog.js';
import { messages, topicName } from './i18n.js';

const copy = {
  en: {
    description: 'Research internships in Asia, with eligibility, deadlines, costs and funding.',
    snapshot: 'Dates and application status reflect the catalog at build time.',
    catalog: 'Catalog',
    full: 'Full catalog in Markdown',
    website: 'English website',
    alternate: 'Russian catalog index (/ru/)',
  },
  ru: {
    description: 'Исследовательские стажировки в Азии. Условия участия, дедлайны, стоимость и финансирование.',
    snapshot: 'Даты и статус подачи приведены на момент сборки каталога.',
    catalog: 'Каталог',
    full: 'Полный каталог в Markdown',
    website: 'Сайт на русском',
    alternate: 'Указатель каталога на английском',
  },
};

function catalogBase(site, locale) {
  const base = new URL(import.meta.env.BASE_URL.replace(/\/?$/, '/'), site);
  return new URL(locale === 'ru' ? 'ru/' : '', base);
}

function textResponse(lines) {
  return new Response(lines.join('\n') + '\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}

export function agentIndex(site, locale) {
  const base = catalogBase(site, locale);
  const alternate = catalogBase(site, locale === 'en' ? 'ru' : 'en');
  const t = copy[locale];
  return textResponse([
    '# Awesome Internships Asia',
    '',
    `> ${t.description}`,
    '',
    `## ${t.catalog}`,
    '',
    `- [${t.full}](${new URL('llms-full.txt', base)})`,
    `- [${t.website}](${base})`,
    `- [${t.alternate}](${new URL('llms.txt', alternate)})`,
  ]);
}

export function agentCatalog(site, locale) {
  const base = catalogBase(site, locale);
  const t = messages[locale];
  const now = Date.now();
  const lines = [
    '# Awesome Internships Asia',
    '',
    `> ${copy[locale].description} ${copy[locale].snapshot}`,
  ];

  for (const record of programs) {
    const program = locale === 'en' ? { ...record, ...record.en } : record;
    const link = new URL(base);
    link.searchParams.set('program', program.id);
    lines.push('', `## ${program.title}`, '', `[${program.org}](${link})`, '', program.description, '');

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
      if (value) lines.push('', `### ${label}`, '', value);
    }

    if (program.labs?.length) {
      lines.push('', `### ${t.labDirectory}`, '');
      for (const lab of program.labs) {
        const name = lab.url ? `[${lab.name}](${lab.url})` : lab.name;
        lines.push(`- ${name} — ${lab[locale]}`);
      }
    }

    lines.push('', `### ${t.checklist}`, '');
    for (const step of program.checklist) {
      lines.push(`- ${step[locale]}`);
      if (step.guide) {
        const source = program.sources[step.guide.source];
        lines.push(`  ${step.guide[locale]} [${source.label}](${source.url})`);
      }
    }

    lines.push('', `### ${t.sources}`, '');
    for (const source of program.sources) lines.push(`- [${source.label}](${source.url})`);
    if (program.checked) lines.push('', t.checkedOn(formatDate(program.checked, locale)));
  }

  return textResponse(lines);
}
