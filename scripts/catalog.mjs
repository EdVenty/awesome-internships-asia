export function readCatalogContent(entries) {
  return Object.entries(entries).sort(([a], [b]) => a.localeCompare(b)).map(([path, program]) => {
    const file = path.split('/').at(-1);
    const { id, en, checklist, discoveredAt } = program;
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id) || file !== id + '.json' ||
        !program.title || !program.region || !program.audience?.length || !program.tags?.length ||
        !program.sources?.length || program.sources.some(source => new URL(source.url).protocol !== 'https:') ||
        (program.costType !== undefined && !['free', 'fee', 'unknown'].includes(program.costType)) ||
        (program.deadline && !/^\d{4}-\d{2}-\d{2}$/.test(program.deadline)) ||
        (discoveredAt !== undefined && (typeof discoveredAt !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(discoveredAt) ||
          new Date(discoveredAt).toJSON()?.slice(0, 10) !== discoveredAt)) ||
        en?.discoveredAt !== undefined ||
        !checklist?.length || en?.sourceLabels?.length !== program.sources.length ||
        ['city', 'audienceLabel', 'period', 'description', 'eligibility', 'research', 'language', 'fundingLabel',
          'funding', 'route', 'notes', 'zone', 'opensLabel', 'deadlineNote', 'fee']
          .some(key => program[key] && typeof en[key] !== 'string') ||
        (program.labs !== undefined && (!Array.isArray(program.labs) ||
          program.labs.some(lab => !lab || [lab.name, lab.en, lab.ru].some(value =>
            typeof value !== 'string' || !value.trim()) ||
            (lab.url !== undefined && (typeof lab.url !== 'string' ||
              !URL.canParse(lab.url) || new URL(lab.url).protocol !== 'https:'))) ||
          new Set(program.labs.map(lab => lab.name)).size !== program.labs.length)) ||
        (program.researchSources !== undefined && (!Array.isArray(program.researchSources) ||
          program.researchSources.some(index => !Number.isInteger(index) || !program.sources[index]))) ||
        new Set(checklist.map(step => step.id)).size !== checklist.length ||
        checklist.some(step => !step.id || !step.en || !step.ru ||
          (step.previousId && checklist.some(current => current.id === step.previousId)) ||
          (step.guide && (!step.guide.en || !step.guide.ru ||
            !Number.isInteger(step.guide.source) || !program.sources[step.guide.source])))) {
      throw new Error('Incomplete catalog record: ' + file);
    }
    const { sourceLabels, ...translated } = en;
    return {
      ...program,
      en: { ...translated, sources: program.sources.map((source, position) => ({
        ...source, label: sourceLabels[position],
      })) },
    };
  });
}
