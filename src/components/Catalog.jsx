import { useEffect, useRef, useState } from 'react';
import {
  checkedSteps, deadlineDate, defaultFilters, discoveryBadgeDuration, filterPrograms, filtersFrom,
  formatDate, fundingSummary, isNewlyDiscovered, normalize, statusOf,
} from '../lib/catalog.js';
import { flags, messages, topicName } from '../lib/i18n.js';
import { editProgramUrl, newProgramUrl, repositoryUrl } from '../lib/repository.js';

const statuses = ['open', 'upcoming', 'rolling', 'pending', 'scheduled', 'closed'];
const progressKey = 'internships_checklist';
const favoritesKey = 'internships_favorites';
const readLocal = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
};
const writeLocal = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); }
  catch { /* The controls can still be used for this visit. */ }
};

function Status({ status, t }) {
  return <span className={'status ' + status}>{t.statuses[status]}</span>;
}

function RegionIcon({ region }) {
  return <span className={'region-icon ' + region} aria-hidden="true">{flags[region]}</span>;
}

function Favorite({ saved, onClick, t }) {
  return <button type="button" className="favorite" aria-pressed={saved}
    aria-label={saved ? t.removeFavorite : t.addFavorite} onClick={onClick}>
    <span aria-hidden="true">{saved ? '★' : '☆'}</span>
  </button>;
}

function Funding({ program, t, compact = false }) {
  const funded = program.fundingType === 'stipend';
  if (compact) {
    const label = fundingSummary(program, t);
    if (!label?.trim()) return null;
    const tone = funded ? 'funding-award' : program.fee ? 'funding-fee' : '';
    return <div className="funding-value" aria-label={t.financing}>
      <strong className={'funding-badge ' + tone}>{label}</strong>
    </div>;
  }
  return <div className="funding-value" aria-label={t.financing}>
    {program.fee && <strong className="funding-badge funding-fee">{program.fee}</strong>}
    {program.fundingLabel && <span className={'funding-badge ' + (funded ? 'funding-award' : '')}>{program.fundingLabel}</span>}
  </div>;
}

function Card({ program, locale, t, saved, onOpen, onFavorite, status, isNew }) {
  return <article className="card">
    <button type="button" className="card-open" aria-haspopup="dialog" onClick={onOpen}>
      <RegionIcon region={program.region} />
      <span className="card-content">
        <span className="card-meta">{program.org} · {program.city} · {t.regions[program.region]}</span>
        <span className="card-title">{program.title}</span>
        <span className="card-audience">{program.audienceLabel}</span>
        <span className="tags">
          {isNew && <span className="tag new-badge">{t.newBadge}</span>}
          {program.tags.map(tag => <span className="tag" key={tag}>{topicName(locale, tag)}</span>)}
        </span>
      </span>
      <span className="card-side">
        <Status status={status} t={t} />
        {program.deadline && <span className="deadline">{deadlineDate(program, locale)}</span>}
      </span>
    </button>
    <Funding program={program} t={t} compact />
    <Favorite saved={saved} onClick={onFavorite} t={t} />
  </article>;
}

function DetailSection({ title, children }) {
  if (!children) return null;
  return <section className="detail-section"><h3>{title}</h3><p>{children}</p></section>;
}

const labPageSize = 8;

function LabDirectory({ labs, locale, t }) {
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(labPageSize);
  const words = normalize(query.trim()).split(/\s+/).filter(Boolean);
  const matches = labs.filter(lab => {
    const text = normalize([lab.name, lab.en, lab.ru].join(' '));
    return words.every(word => text.includes(word));
  });

  return <>
    <h4 className="research-links-title">{t.labDirectory} · <span role="status">
      {query && matches.length + ' / '}{labs.length}
    </span></h4>
    {labs.length > labPageSize && <input className="lab-search" type="search"
      aria-label={t.labSearch} placeholder={t.labSearch} value={query}
      onChange={event => {
        setQuery(event.target.value);
        setLimit(labPageSize);
      }} />}
    <ul className="research-cards">
      {matches.slice(0, limit).map(lab => <li className="research-card" key={lab.name}>
        <h4>{lab.url
          ? <a href={lab.url} target="_blank" rel="noopener noreferrer">{lab.name}</a>
          : lab.name}</h4>
        <p>{lab[locale]}</p>
      </li>)}
    </ul>
    {!matches.length && <p>{t.noLabs}</p>}
    {matches.length > limit && <button className="secondary" type="button"
      onClick={() => setLimit(limit + labPageSize)}>{t.moreLabs}</button>}
  </>;
}

function ResearchSection({ program, locale, t }) {
  const { research, labs = [], researchSources = [], sources } = program;
  if (!research && !labs.length && !researchSources.length) return null;

  return <section className="detail-section">
    <h3>{t.research}</h3>
    {research && <p>{research}</p>}
    {labs.length > 0 && <LabDirectory labs={labs} locale={locale} t={t} />}
    {researchSources.length > 0 && <>
      <h4 className="research-links-title">{t.researchLinks}</h4>
      <ul className="research-cards">
        {researchSources.map(index => {
          const source = sources[index];
          return <li className="research-card" key={source.url}>
            <a href={source.url} target="_blank" rel="noopener noreferrer">{source.label}</a>
          </li>;
        })}
      </ul>
    </>}
  </section>;
}

function Checklist({ items, sources, steps, toggleStep, locale, t }) {
  const checkedCount = items.filter(item => steps.includes(item.id)).length;
  return <section className="detail-section checklist" aria-labelledby="checklist-title">
    <div className="checklist-heading">
      <h3 id="checklist-title">{t.checklist}</h3>
      <span role="status">{t.progress(checkedCount, items.length)}</span>
    </div>
    <progress max={items.length} value={checkedCount} aria-label={t.progress(checkedCount, items.length)} />
    <ul>{items.map(item => <li key={item.id}>
      <label><input type="checkbox" checked={steps.includes(item.id)} onChange={() => toggleStep(item.id)} />
        <span>{item[locale]}</span>
      </label>
      {item.guide && <details className="checklist-guide">
        <summary>{t.guide}</summary>
        <p>{item.guide[locale]}</p>
        <a href={sources[item.guide.source].url} target="_blank" rel="noopener noreferrer">
          {sources[item.guide.source].label}
        </a>
      </details>}
    </li>)}</ul>
  </section>;
}

function UpdateCredit({ attribution, t }) {
  if (!attribution?.name) return null;
  const { name, pull, sha, profile } = attribution;
  return <span className="update-credit">
    {t.updatedBy} {profile ? <a href={'https://github.com/' + encodeURIComponent(name)}>@{name}</a> : name}
    {' · '}
    {pull ? <a href={repositoryUrl + '/pull/' + pull}>PR #{pull}</a>
      : <a href={repositoryUrl + '/commit/' + sha}>{sha.slice(0, 7)}</a>}
  </span>;
}

function ProgramDetail({ program, locale, t, status, saved, onFavorite, steps, toggleStep, isNew }) {
  const [copyStatus, setCopyStatus] = useState('copy');
  const deadline = program.deadline
    ? deadlineDate(program, locale) + (program.time ? ', ' + program.time : '') + (program.zone ? ' ' + program.zone : '')
    : program.deadlineNote || t.unknownDeadline;
  const facts = [
    [t.location, program.city + ', ' + t.regions[program.region]],
    [t.deadline, deadline],
    [t.opens, program.opens ? formatDate(program.opens, locale) : program.opensLabel],
    [t.duration, program.period],
  ];

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(location.href);
      setCopyStatus('copied');
    } catch { setCopyStatus('copyFailed'); }
  }

  return <>
    <div className="detail-heading">
      <RegionIcon region={program.region} />
      <span className="card-meta">{program.org}</span>
      <div className="detail-title-row"><h2 id="detail-title">{program.title}</h2>
        <Favorite saved={saved} onClick={onFavorite} t={t} />
      </div>
      <p className="detail-desc">{program.description}</p>
      <div className="tags"><Status status={status} t={t} />
        {isNew && <span className="tag new-badge">{t.newBadge}</span>}
        {program.tags.map(tag => <span className="tag" key={tag}>{topicName(locale, tag)}</span>)}
      </div>
    </div>
    <dl className="facts">{facts.filter(([, value]) => value).map(([label, value]) =>
      <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
    )}</dl>
    <section className="detail-section">
      <h3>{t.financing}</h3>
      <Funding program={program} t={t} />
      <p>{program.funding}</p>
    </section>
    <DetailSection title={t.eligibility}>{program.eligibility}</DetailSection>
    <ResearchSection program={program} locale={locale} t={t} />
    <DetailSection title={t.languageReqs}>{program.language}</DetailSection>
    <DetailSection title={t.route}>{program.route}</DetailSection>
    <Checklist items={program.checklist} sources={program.sources} steps={steps} toggleStep={toggleStep} locale={locale} t={t} />
    <DetailSection title={t.notes}>{program.notes}</DetailSection>
    <div className="detail-actions">
      <a className="primary" href={program.sources[0].url} target="_blank" rel="noopener noreferrer">{t.official}</a>
      <button type="button" className="secondary" onClick={copyLink}>{t[copyStatus]}</button>
    </div>
    <section className="detail-section"><h3>{t.sources}</h3><ul>
      {program.sources.map(source => <li key={source.url}>
        <a href={source.url} target="_blank" rel="noopener noreferrer">{source.label}</a>
      </li>)}
    </ul></section>
    <p className="detail-note">
      {t.checkedOn(formatDate(program.checked || '2026-12-10', locale))}
      <UpdateCredit attribution={program.attribution} t={t} />
    </p>
  </>;
}

function FilterSelect({ name, label, placeholder, options, filters, setFilter }) {
  return <label>{label}<select name={name} value={filters[name]} onChange={event => setFilter(name, event.target.value)}>
    <option value="">{placeholder}</option>
    {Object.entries(options).map(([value, text]) => <option value={value} key={value}>{text}</option>)}
  </select></label>;
}

export default function Catalog({ locale, apiUrl }) {
  const t = messages[locale];
  const [programs, setPrograms] = useState(null);
  const [failure, setFailure] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [filters, setFilters] = useState(defaultFilters);
  const [selectedId, setSelectedId] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [progress, setProgress] = useState({});
  const [, refreshClock] = useState(0);
  const dialog = useRef(null);
  const lastCard = useRef(null);
  const now = Date.now();

  useEffect(() => {
    if (!programs) return;
    const nextChange = programs.reduce((next, program) => {
      const discoveredAt = Date.parse(program.discoveredAt);
      const changeAt = discoveredAt > now ? discoveredAt : discoveredAt + discoveryBadgeDuration;
      return changeAt > now ? Math.min(next, changeAt) : next;
    }, Infinity);
    if (!Number.isFinite(nextChange)) return;
    const timer = setTimeout(() => refreshClock(tick => tick + 1), Math.min(nextChange - Date.now(), 2_147_483_647));
    return () => clearTimeout(timer);
  }, [programs, now]);

  useEffect(() => {
    function syncUrl() {
      const url = new URL(location.href);
      setFilters(filtersFrom(url));
      setSelectedId(url.searchParams.get('program'));
    }
    function syncSaved() {
      const saved = readLocal(favoritesKey, []);
      const checklist = readLocal(progressKey, {});
      setFavorites(Array.isArray(saved) ? saved : []);
      setProgress(checklist && typeof checklist === 'object' && !Array.isArray(checklist) ? checklist : {});
    }
    syncUrl();
    syncSaved();
    window.addEventListener('popstate', syncUrl);
    window.addEventListener('storage', syncSaved);
    return () => {
      window.removeEventListener('popstate', syncUrl);
      window.removeEventListener('storage', syncSaved);
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetch(apiUrl, { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error('Catalog fetch failed');
        return response.json();
      })
      .then(records => setPrograms(records.map(program => locale === 'ru' ? program : { ...program, ...program.en })))
      .catch(error => { if (error.name !== 'AbortError') setFailure(true); });
    return () => controller.abort();
  }, [attempt, locale, apiUrl]);

  const selected = programs?.find(program => program.id === selectedId);
  useEffect(() => {
    const panel = dialog.current;
    if (selected && !panel.open) {
      panel.showModal();
      panel.scrollTop = 0;
    } else if (!selected && panel.open) {
      panel.close();
      lastCard.current?.focus({ preventScroll: true });
    }
  }, [selected]);

  function navigate(url, push = false) {
    if (push) history.pushState({ catalogCard: true }, '', url);
    else history.replaceState(history.state, '', url);
    window.dispatchEvent(new Event('catalog:navigation'));
  }

  function updateFilters(next) {
    const url = new URL(location.href);
    for (const [key, value] of Object.entries(next)) {
      if (value && value !== defaultFilters[key]) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    navigate(url);
    setFilters(next);
  }

  const setFilter = (name, value) => updateFilters({ ...filters, [name]: value });
  function openProgram(id, event) {
    lastCard.current = event.currentTarget;
    const url = new URL(location.href);
    url.searchParams.set('program', id);
    navigate(url, true);
    setSelectedId(id);
  }
  function closeProgram() {
    if (history.state?.catalogCard) {
      history.back();
    } else {
      const url = new URL(location.href);
      url.searchParams.delete('program');
      navigate(url);
      setSelectedId(null);
    }
  }
  function toggleFavorite(id) {
    const next = favorites.includes(id) ? favorites.filter(saved => saved !== id) : [...favorites, id];
    writeLocal(favoritesKey, next);
    setFavorites(next);
  }
  function toggleStep(stepId) {
    const current = checkedSteps(selected.checklist, progress[selected.id]);
    const next = { ...progress, [selected.id]: current.includes(stepId)
      ? current.filter(step => step !== stepId) : [...current, stepId] };
    writeLocal(progressKey, next);
    setProgress(next);
  }

  const visible = programs ? filterPrograms(programs, filters, favorites, locale, now) : [];
  const regions = Object.fromEntries([...new Set(programs?.map(program => program.region) || [])]
    .map(region => [region, t.regions[region]]).sort((a, b) => a[1].localeCompare(b[1], locale)));
  const topics = [...new Set(programs?.flatMap(program => program.tags) || [])]
    .sort((a, b) => topicName(locale, a).localeCompare(topicName(locale, b), locale));
  const selectProps = { filters, setFilter };

  return <>
    <div className="catalog-head"><h2 id="catalog-title">{t.catalog}</h2>
      <div className="catalog-actions">
        {programs && <span className="totals">{t.regionCount(Object.keys(regions).length)}</span>}
        <a className="primary" href={newProgramUrl} target="_blank" rel="noopener noreferrer">{t.newProgram}</a>
      </div>
    </div>
    <div className="layout">
      <form className="filters" onSubmit={event => event.preventDefault()}>
        <div className="filter-title"><h3>{t.filters}</h3>
          <button type="button" className="text-button" onClick={() => updateFilters(defaultFilters)}>{t.reset}</button>
        </div>
        <FilterSelect {...selectProps} name="region" label={t.region} placeholder={t.anyRegion} options={regions} />
        <FilterSelect {...selectProps} name="audience" label={t.audience} placeholder={t.anyAudience} options={t.levels} />
        <FilterSelect {...selectProps} name="cost" label={t.costFilter} placeholder={t.anyCost} options={t.costs} />
        <FilterSelect {...selectProps} name="funding" label={t.fundingFilter} placeholder={t.anyFunding} options={t.funding} />
        <FilterSelect {...selectProps} name="language" label={t.language} placeholder={t.anyLanguage} options={t.languages} />
        <FilterSelect {...selectProps} name="deadline" label={t.deadline} placeholder={t.anyDeadline}
          options={{ 30: t.days30, 90: t.days90, unknown: t.unknownDeadline }} />
        <fieldset className="topic-field"><legend>{t.topics}</legend><div className="tags topics">
          {topics.map(tag => <button type="button" className="tag" key={tag} aria-pressed={filters.topic === tag}
            onClick={() => setFilter('topic', filters.topic === tag ? '' : tag)}>{topicName(locale, tag)}</button>)}
        </div></fieldset>
      </form>
      <div className="results">
        <label className="search"><span className="glass" aria-hidden="true"></span>
          <input type="search" placeholder={t.searchHint} aria-label={t.search} value={filters.q}
            onChange={event => setFilter('q', event.target.value)} />
        </label>
        <div className="results-tools">
          <button type="button" className="saved-view" aria-pressed={filters.view === 'saved'}
            onClick={() => setFilter('view', filters.view === 'saved' ? '' : 'saved')}>
            <span aria-hidden="true">★</span> {t.saved} ({favorites.length})
          </button>
          <select value={filters.sort} aria-label={t.sorting} onChange={event => setFilter('sort', event.target.value)}>
            <option value="priority">{t.priority}</option><option value="deadline">{t.byDeadline}</option>
            <option value="title">{t.byTitle}</option>
            <option value="discovered">{t.byDiscovery}</option>
          </select>
        </div>
        <div className="tabs status-tabs" aria-label={t.statusFilter}>
          {['', ...statuses].map(value => <button type="button" className="tab" aria-pressed={filters.status === value}
            key={value} onClick={() => setFilter('status', value)}>{t.statuses[value] || t.all}</button>)}
        </div>
        {programs && <p className="result-count" role="status">{t.counts(visible.length, programs.length)}</p>}
        <div className="cards">
          {failure ? <div className="empty">{t.failed} <button type="button" className="text-button"
            onClick={() => { setFailure(false); setAttempt(attempt + 1); }}>{t.retry}</button></div>
            : !programs ? <p className="empty">{t.loading}</p>
            : !visible.length ? <p className="empty">{filters.view === 'saved' && !favorites.length ? t.emptySaved : t.empty}</p>
            : visible.map(program => <Card key={program.id} program={program} locale={locale} t={t}
              status={statusOf(program, now)} isNew={isNewlyDiscovered(program, now)} saved={favorites.includes(program.id)}
              onOpen={event => openProgram(program.id, event)} onFavorite={() => toggleFavorite(program.id)} />)}
        </div>
      </div>
    </div>
    <dialog id="detail" ref={dialog} aria-labelledby="detail-title"
      onCancel={event => { event.preventDefault(); closeProgram(); }}
      onClick={event => { if (event.target === dialog.current && event.clientX < dialog.current.getBoundingClientRect().left) closeProgram(); }}>
      <div className="detail-shell">
        <div className="detail-bar"><span>{t.program}</span>
          <div className="detail-bar-actions">
            {selected && <a className="secondary" href={editProgramUrl(selected.id)} target="_blank" rel="noopener noreferrer">{t.editProgram}</a>}
            <button type="button" className="close" aria-label={t.close} onClick={closeProgram}>×</button>
          </div>
        </div>
        {selected && <ProgramDetail key={selected.id} program={selected} locale={locale} t={t}
          status={statusOf(selected, now)} isNew={isNewlyDiscovered(selected, now)}
          saved={favorites.includes(selected.id)} onFavorite={() => toggleFavorite(selected.id)}
          steps={checkedSteps(selected.checklist, progress[selected.id])}
          toggleStep={toggleStep} />}
      </div>
    </dialog>
  </>;
}
