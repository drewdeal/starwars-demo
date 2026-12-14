const xs = require('xstream').default;

const MISSING = new Set(['unknown', 'n/a', 'none']);
const ROMAN = { 1: 'I', 2: 'II', 3: 'III', 4: 'IV', 5: 'V', 6: 'VI' };

const PROFILE_FIELDS = [
  { key: 'height', label: 'Height', prop: 'height', unit: 'cm' },
  { key: 'mass', label: 'Mass', prop: 'mass', unit: 'kg' },
  { key: 'birth year', label: 'Birth year', prop: 'birth' },
  { key: 'gender', label: 'Gender', prop: 'gender' },
  { key: 'hair', label: 'Hair', prop: 'hair' },
  { key: 'skin', label: 'Skin', prop: 'skin' },
  { key: 'eye color', label: 'Eyes', prop: 'eyes' },
];

function isMissingData(value) {
  const token = value == null ? '' : String(value).trim().toLowerCase();
  return token === '' || MISSING.has(token);
}

function presentValue(value) {
  const text = value == null ? '' : String(value);
  return { text, missing: isMissingData(text) };
}

function presentSpecies(species) {
  if (!species || species.length === 0) {
    return { text: 'Unknown', intentionalGap: true, missing: false };
  }
  return { text: species.join(', '), intentionalGap: false, missing: false };
}

const FILTER_TYPES = {
  film: 'Film',
  starship: 'Starship',
  vehicle: 'Vehicle',
  planet: 'Planet',
};

const URL_KEYS = {
  film: ['filmUrls', 'films'],
  starship: ['starshipUrls', 'starships'],
  vehicle: ['vehicleUrls', 'vehicles'],
  planet: ['homeworldUrl', 'homeworld'],
};

function isUrl(value) {
  return typeof value === 'string' && /^https?:\/\//i.test(value.trim());
}

function collectUrls(person, type) {
  const found = [];
  for (const key of URL_KEYS[type] || []) {
    const value = person[key];
    if (Array.isArray(value)) {
      for (const item of value) {
        if (isUrl(item)) found.push(filmKey(item));
        else if (item && isUrl(item.url)) found.push(filmKey(item.url));
      }
    } else if (isUrl(value)) {
      found.push(filmKey(value));
    }
  }
  return found;
}

function normalizeFilter(filter) {
  if (!filter || !FILTER_TYPES[filter.type] || !filter.name || !isUrl(filter.url)) return null;
  const url = filmKey(filter.url);
  return {
    id: `${filter.type}:${url}`,
    type: filter.type,
    name: String(filter.name),
    url,
  };
}

function personMatchesFilter(person, filter) {
  const next = normalizeFilter(filter);
  if (!person || !next) return false;
  return collectUrls(person, next.type).includes(next.url);
}

function presentFilters(filters) {
  const seen = new Set();
  const chips = [];
  for (const filter of filters || []) {
    const next = normalizeFilter(filter);
    if (!next || seen.has(next.id)) continue;
    seen.add(next.id);
    const label = `${FILTER_TYPES[next.type]}: ${next.name}`;
    chips.push({
      id: next.id,
      type: next.type,
      name: next.name,
      url: next.url,
      label,
      removeLabel: `Remove filter ${label}`,
    });
  }
  return chips;
}

function updateFilters(filters, action) {
  const current = Array.isArray(filters) ? filters : [];
  if (!action) return current;
  if (action.op === 'remove') return current.filter((item) => item.id !== action.id);
  const next = normalizeFilter(action.filter);
  if (!next) return current;
  if (current.some((item) => item.id === next.id)) {
    return current.filter((item) => item.id !== next.id);
  }
  return current.concat(next);
}

function matchesActiveFilters(person, filters) {
  const groups = new Map();
  for (const filter of filters || []) {
    const next = normalizeFilter(filter);
    if (!next) continue;
    if (!groups.has(next.type)) groups.set(next.type, []);
    groups.get(next.type).push(next);
  }
  for (const group of groups.values()) {
    if (!group.some((item) => personMatchesFilter(person, item))) return false;
  }
  return true;
}

function filterPeople(people, query, filters) {
  const needle = String(query || '').trim().toLowerCase();
  const active = Array.isArray(filters) ? filters : [];
  return (people || [])
    .filter((person) => !needle || person.name.toLowerCase().includes(needle))
    .filter((person) => matchesActiveFilters(person, active))
    .sort((a, b) => a.name.localeCompare(b.name));
}

function monogram(name) {
  const label = String(name || '');
  if (label.startsWith('C-3PO')) return 'C3';
  if (label.startsWith('R2-D2')) return 'R2';
  const parts = label.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function filmKey(url) {
  return String(url || '').replace(/\/$/, '');
}

function filmStrip(person, films) {
  const seen = new Set((person.filmUrls || []).map(filmKey));
  return (films || [])
    .slice()
    .sort((a, b) => a.episodeId - b.episodeId)
    .map((film) => ({
      episode: ROMAN[film.episodeId] || String(film.episodeId),
      title: film.title,
      url: filmKey(film.url),
      presence: seen.has(filmKey(film.url)) ? 'active' : 'dimmed',
    }));
}

function statusText(query, count, filters) {
  const q = String(query || '').trim();
  const filtered = Array.isArray(filters) && filters.length > 0;
  if (!q && !filtered) return `${count} ${count === 1 ? 'character' : 'characters'}`;
  if (count === 0) {
    if (!filtered) return `No characters match “${q}”. Try a few letters of a name.`;
    if (!q) return 'No characters match these filters.';
    return `No characters match “${q}” with these filters. Try a few letters of a name.`;
  }
  const noun = count === 1 ? 'character matches' : 'characters match';
  if (q && filtered) return `${count} ${noun} “${q}” with these filters`;
  if (q) return `${count} ${noun} “${q}”`;
  return `${count} ${noun} these filters`;
}

function craftLinks(names, urls) {
  return (names || []).map((name, index) => ({
    name,
    url: urls && isUrl(urls[index]) ? filmKey(urls[index]) : '',
  }));
}

function presentHomeworld(person) {
  const raw = person.homeworld;
  const url = isUrl(person.homeworldUrl)
    ? filmKey(person.homeworldUrl)
    : (isUrl(raw) ? filmKey(raw) : '');
  return Object.assign(presentValue(isUrl(raw) ? 'unknown' : raw), { url });
}

function presentProfile(person, films) {
  return {
    name: person.name,
    monogram: monogram(person.name),
    species: presentSpecies(person.species),
    homeworld: presentHomeworld(person),
    fields: PROFILE_FIELDS.map((field) => {
      const value = presentValue(person[field.prop]);
      return {
        key: field.key,
        label: field.label,
        text: value.text,
        unit: field.unit,
        missing: value.missing,
      };
    }),
    films: filmStrip(person, films),
    starships: (person.starships || []).slice(),
    vehicles: (person.vehicles || []).slice(),
    starshipLinks: craftLinks(person.starships, person.starshipUrls),
    vehicleLinks: craftLinks(person.vehicles, person.vehicleUrls),
  };
}

function chooseSelected(people, selectedName) {
  if (!people || people.length === 0) return null;
  if (selectedName) {
    const chosen = people.find((person) => person.name === selectedName);
    if (chosen) return chosen;
  }
  return people.find((person) => person.name === 'Luke Skywalker') || people[0];
}

function reduceState(catalog, query, selectedName, filters) {
  const phase = catalog && catalog.phase ? catalog.phase : 'idle';
  const text = query || '';
  const active = presentFilters(filters);
  if (phase === 'loading' || phase === 'error' || phase !== 'ready') {
    return {
      phase: phase === 'loading' || phase === 'error' ? phase : 'idle',
      query: text,
      filters: active,
      people: [],
      profile: null,
      statusText: '',
      noMatch: false,
    };
  }

  const all = catalog.people || [];
  const visible = filterPeople(all, text, active);
  const selected = chooseSelected(all, selectedName);
  const q = String(text).trim();
  return {
    phase: 'ready',
    query: text,
    filters: active,
    noMatch: visible.length === 0 && (q !== '' || active.length > 0),
    statusText: statusText(text, visible.length, active),
    people: visible.map((person) => ({
      name: person.name,
      homeworld: isUrl(person.homeworld) ? 'unknown' : person.homeworld,
      monogram: monogram(person.name),
      selected: !!(selected && person.name === selected.name),
    })),
    profile: selected ? presentProfile(selected, catalog.films || []) : null,
  };
}

function model(actions, catalog$) {
  const query$ = (actions.query$ || xs.never()).startWith('');
  const selected$ = (actions.selectName$ || xs.never()).startWith(null);
  const filters$ = xs.merge(
    (actions.addFilter$ || xs.never()).map((filter) => ({ op: 'add', filter })),
    (actions.removeFilter$ || xs.never()).map((id) => ({ op: 'remove', id })),
  ).fold(updateFilters, []);
  return xs.combine(catalog$, query$, selected$, filters$).map(([catalog, query, selectedName, filters]) => (
    reduceState(catalog, query, selectedName, filters)
  ));
}

module.exports = model;
module.exports.filterPeople = filterPeople;
module.exports.presentSpecies = presentSpecies;
module.exports.presentValue = presentValue;
module.exports.presentProfile = presentProfile;
module.exports.filmStrip = filmStrip;
module.exports.reduceState = reduceState;
module.exports.statusText = statusText;
module.exports.isMissingData = isMissingData;
