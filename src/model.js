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

function filterPeople(people, query) {
  const needle = String(query || '').trim().toLowerCase();
  return (people || [])
    .filter((person) => !needle || person.name.toLowerCase().includes(needle))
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
      presence: seen.has(filmKey(film.url)) ? 'active' : 'dimmed',
    }));
}

function statusText(query, count) {
  const q = String(query || '').trim();
  if (!q) return `${count} ${count === 1 ? 'character' : 'characters'}`;
  if (count === 0) {
    return `No characters match “${q}”. Try a few letters of a name.`;
  }
  const noun = count === 1 ? 'character matches' : 'characters match';
  return `${count} ${noun} “${q}”`;
}

function presentProfile(person, films) {
  return {
    name: person.name,
    monogram: monogram(person.name),
    species: presentSpecies(person.species),
    homeworld: presentValue(person.homeworld),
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

function reduceState(catalog, query, selectedName) {
  const phase = catalog && catalog.phase ? catalog.phase : 'idle';
  const text = query || '';
  if (phase === 'loading') {
    return { phase, query: text, people: [], profile: null, statusText: '', noMatch: false };
  }
  if (phase === 'error') {
    return { phase, query: text, people: [], profile: null, statusText: '', noMatch: false };
  }
  if (phase !== 'ready') {
    return { phase: 'idle', query: text, people: [], profile: null, statusText: '', noMatch: false };
  }

  const all = catalog.people || [];
  const visible = filterPeople(all, text);
  const selected = chooseSelected(all, selectedName);
  const q = String(text).trim();
  return {
    phase: 'ready',
    query: text,
    noMatch: q !== '' && visible.length === 0,
    statusText: statusText(text, visible.length),
    people: visible.map((person) => ({
      name: person.name,
      homeworld: person.homeworld,
      monogram: monogram(person.name),
      selected: !!(selected && person.name === selected.name),
    })),
    profile: selected ? presentProfile(selected, catalog.films || []) : null,
  };
}

function model(actions, catalog$) {
  const query$ = actions.query$.startWith('');
  const selected$ = actions.selectName$.startWith(null);
  return xs.combine(catalog$, query$, selected$).map(([catalog, query, selectedName]) => (
    reduceState(catalog, query, selectedName)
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
