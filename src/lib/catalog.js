import { messages, topicName } from './i18n.js';

export const defaultFilters = {
  q: '', region: '', audience: '', cost: '', funding: '', language: '', deadline: '',
  status: '', topic: '', sort: 'priority', view: '',
};

export const discoveryBadgeDuration = 7 * 24 * 60 * 60 * 1000;

export function isNewlyDiscovered(program, now) {
  const age = now - Date.parse(program.discoveredAt);
  return age >= 0 && age < discoveryBadgeDuration;
}

export function checkedSteps(checklist, progress) {
  const saved = new Set(Array.isArray(progress) ? progress : []);
  return checklist.filter(item => saved.has(item.id) || saved.has(item.previousId)).map(item => item.id);
}

export function fundingSummary(program, t) {
  if (program.fundingType === 'stipend') return t.paid;
  return program.fee || program.fundingLabel;
}

export function filtersFrom(url) {
  return Object.fromEntries(Object.entries(defaultFilters).map(([key, fallback]) => [
    key, url.searchParams.get(key) || fallback,
  ]));
}

const dateFormat = {
  en: new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }),
  ru: new Intl.DateTimeFormat('ru', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }),
};
export const formatDate = (value, locale) => dateFormat[locale].format(new Date(value + 'T12:00:00Z')).replace(/ г\.$/, '');
export const deadlineDate = (program, locale) => messages[locale].deadlinePrefix + formatDate(program.deadline, locale);
const instant = (program, date, time) => Date.parse(date + 'T' + time + ':00' + program.offset);
const cutoff = program => program.deadline ? instant(program, program.deadline, program.time || '23:59') : Infinity;

export function statusOf(program, now) {
  if (cutoff(program) < now) return 'closed';
  if (program.opens && instant(program, program.opens, program.openTime || '00:00') > now) return 'upcoming';
  return program.status || (program.deadline ? 'open' : 'pending');
}

export const normalize = value => value.toLowerCase().replaceAll('ё', 'е');

export function filterPrograms(programs, filters, favorites, locale, now) {
  const words = normalize(filters.q.trim()).split(/\s+/).filter(Boolean);
  const visible = programs.filter(program => {
    const search = normalize([
      program.title, program.org, program.city, messages[locale].regions[program.region],
      program.description, program.audienceLabel, program.eligibility, program.research,
      ...(program.labs || []).flatMap(lab => [lab.name, lab.en, lab.ru]),
      ...program.tags, ...program.tags.map(tag => topicName(locale, tag)), ...(program.keywords || []),
    ].join(' '));
    const days = (cutoff(program) - now) / 86400000;
    return (!filters.view || filters.view !== 'saved' || favorites.includes(program.id)) &&
      words.every(word => search.includes(word)) &&
      (!filters.region || filters.region === program.region) &&
      (!filters.audience || program.audience.includes(filters.audience)) &&
      (!filters.cost || filters.cost === (program.costType || (program.fee ? 'fee' : 'unknown'))) &&
      (!filters.funding || filters.funding === program.fundingType) &&
      (!filters.language || filters.language === program.languageType) &&
      (!filters.status || filters.status === statusOf(program, now)) &&
      (!filters.topic || program.tags.includes(filters.topic)) &&
      (!filters.deadline || (filters.deadline === 'unknown'
        ? !program.deadline && statusOf(program, now) === 'pending'
        : days >= 0 && days <= Number(filters.deadline)));
  });
  return visible.sort((a, b) => {
    if (filters.sort === 'title') return a.title.localeCompare(b.title, locale);
    if (filters.sort === 'discovered') {
      return (b.discoveredAt || '').localeCompare(a.discoveredAt || '') || a.priority - b.priority;
    }
    if (filters.sort === 'deadline') {
      const group = program => program.deadline ? Number(cutoff(program) < now) : 2;
      return group(a) - group(b) ||
        (a.deadline && b.deadline ? cutoff(a) - cutoff(b) : 0) || a.priority - b.priority;
    }
    return a.priority - b.priority;
  });
}
