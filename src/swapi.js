const xs = require('xstream').default;

const BASE = 'https://swapi.info/api/';
const RESOURCES = ['people', 'films', 'planets', 'species', 'starships', 'vehicles'];

function normalizeUrl(url) {
  return String(url || '').replace(/\/$/, '');
}

function indexByUrl(records) {
  const map = new Map();
  for (const record of records) {
    if (record && record.url) map.set(normalizeUrl(record.url), record);
  }
  return map;
}

function lookupName(map, url) {
  if (!url) return 'unknown';
  const record = map.get(normalizeUrl(url));
  return record && record.name ? record.name : 'unknown';
}

function lookupNames(map, urls) {
  return (urls || []).map((url) => {
    const record = map.get(normalizeUrl(url));
    return record && record.name ? record.name : null;
  }).filter(Boolean);
}

function resolveCatalog(raw) {
  const planets = indexByUrl(raw.planets);
  const species = indexByUrl(raw.species);
  const starships = indexByUrl(raw.starships);
  const vehicles = indexByUrl(raw.vehicles);
  return {
    people: raw.people.map((person) => ({
      name: person.name,
      height: person.height,
      mass: person.mass,
      hair: person.hair_color,
      skin: person.skin_color,
      eyes: person.eye_color,
      birth: person.birth_year,
      gender: person.gender,
      homeworld: lookupName(planets, person.homeworld),
      species: lookupNames(species, person.species),
      filmUrls: (person.films || []).slice(),
      starships: lookupNames(starships, person.starships),
      vehicles: lookupNames(vehicles, person.vehicles),
    })),
    films: raw.films.map((film) => ({
      episodeId: film.episode_id,
      title: film.title,
      url: film.url,
    })),
  };
}

function invalid() {
  const error = new Error('invalid');
  error.code = 'invalid';
  return error;
}

async function readArray(response) {
  if (!response || response.ok !== true) {
    const error = new Error('http');
    error.code = 'http';
    throw error;
  }
  let data;
  try {
    data = JSON.parse(await response.text());
  } catch (err) {
    throw invalid();
  }
  if (!Array.isArray(data)) throw invalid();
  return data;
}

async function fetchCatalog(fetchImpl) {
  try {
    const pairs = await Promise.all(RESOURCES.map(async (name) => {
      const response = await fetchImpl(`${BASE}${name}`);
      return [name, await readArray(response)];
    }));
    return { phase: 'ready', ...resolveCatalog(Object.fromEntries(pairs)) };
  } catch (err) {
    const reason = err && (err.code === 'http' || err.code === 'invalid') ? err.code : 'network';
    return { phase: 'error', reason };
  }
}

function defaultFetch(url) {
  return fetch(url);
}

function makeSwapiDriver(fetchImpl) {
  const fetcher = fetchImpl || defaultFetch;
  return function swapiDriver(request$) {
    let token = 0;
    return request$.map(() => {
      const current = ++token;
      return xs.merge(
        xs.of({ phase: 'loading', token: current }),
        xs.fromPromise(fetchCatalog(fetcher).then((result) => Object.assign({ token: current }, result))),
      );
    }).flatten().filter((event) => event.token === token).map((event) => {
      const next = Object.assign({}, event);
      delete next.token;
      return next;
    });
  };
}

module.exports = {
  BASE,
  RESOURCES,
  makeSwapiDriver,
  fetchCatalog,
  resolveCatalog,
};
