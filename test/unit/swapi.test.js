const test = require('node:test');
const assert = require('node:assert/strict');
const xs = require('xstream').default;
const { BASE, RESOURCES, fetchCatalog, makeSwapiDriver } = require('../../src/swapi');

const RAW = {
  people: [{
    name: 'Luke Skywalker',
    height: '172',
    mass: '1,358',
    hair_color: 'blond',
    skin_color: 'fair',
    eye_color: 'blue',
    birth_year: '19BBY',
    gender: 'male',
    homeworld: 'https://swapi.info/api/planets/1',
    species: [],
    films: ['https://swapi.info/api/films/1'],
    starships: ['https://swapi.info/api/starships/12'],
    vehicles: ['https://swapi.info/api/vehicles/14'],
  }, {
    name: 'Yoda',
    height: '66',
    mass: '17',
    hair_color: 'white',
    skin_color: 'green',
    eye_color: 'brown',
    birth_year: '896BBY',
    gender: 'male',
    homeworld: 'https://swapi.info/api/planets/28',
    species: ['https://swapi.info/api/species/6'],
    films: [],
    starships: [],
    vehicles: [],
  }],
  films: [{ title: 'A New Hope', episode_id: 4, url: 'https://swapi.info/api/films/1' }],
  planets: [
    { name: 'Tatooine', url: 'https://swapi.info/api/planets/1' },
    { name: 'unknown', url: 'https://swapi.info/api/planets/28' },
  ],
  species: [{ name: "Yoda's species", url: 'https://swapi.info/api/species/6' }],
  starships: [{ name: 'X-wing', url: 'https://swapi.info/api/starships/12' }],
  vehicles: [{ name: 'Snowspeeder', url: 'https://swapi.info/api/vehicles/14' }],
};

function jsonResponse(body) {
  return { ok: true, status: 200, async text() { return JSON.stringify(body); } };
}

function catalogFetch(overrides) {
  const urls = [];
  const fetchImpl = async (url) => {
    urls.push(url);
    if (overrides && overrides[url]) return overrides[url];
    const name = url.slice(BASE.length);
    return jsonResponse(RAW[name]);
  };
  return { fetchImpl, urls };
}

test('a valid payload resolves URL references and keeps raw strings', async () => {
  const { fetchImpl, urls } = catalogFetch();
  const result = await fetchCatalog(fetchImpl);
  assert.deepEqual(urls.slice().sort(), RESOURCES.map((name) => `${BASE}${name}`).sort());
  assert.equal(result.phase, 'ready');
  const luke = result.people.find((person) => person.name === 'Luke Skywalker');
  const yoda = result.people.find((person) => person.name === 'Yoda');
  assert.equal(luke.homeworld, 'Tatooine');
  assert.deepEqual(luke.species, []);
  assert.equal(luke.mass, '1,358');
  assert.deepEqual(luke.starships, ['X-wing']);
  assert.deepEqual(luke.vehicles, ['Snowspeeder']);
  assert.deepEqual(luke.filmUrls, ['https://swapi.info/api/films/1']);
  assert.equal(yoda.homeworld, 'unknown');
  assert.deepEqual(yoda.species, ["Yoda's species"]);
  assert.deepEqual(yoda.starships, []);
  assert.deepEqual(yoda.vehicles, []);
  assert.equal(result.films[0].episodeId, 4);
  assert.equal(result.films[0].title, 'A New Hope');
});

test('a non-OK HTTP response is an error and hides the body', async () => {
  const html = '<!DOCTYPE html><html>404</html>';
  const { fetchImpl } = catalogFetch({
    [`${BASE}people`]: { ok: false, status: 404, async text() { return html; } },
  });
  const result = await fetchCatalog(fetchImpl);
  assert.deepEqual(result, { phase: 'error', reason: 'http' });
  assert.equal(JSON.stringify(result).includes('<!DOCTYPE'), false);
});

test('an HTML error page that is not JSON is invalid data', async () => {
  const html = '<!DOCTYPE html><html><title>Not Found</title></html>';
  const { fetchImpl } = catalogFetch({
    [`${BASE}films`]: { ok: true, status: 200, async text() { return html; } },
  });
  const result = await fetchCatalog(fetchImpl);
  assert.deepEqual(result, { phase: 'error', reason: 'invalid' });
  assert.equal(JSON.stringify(result).includes('Not Found'), false);
  assert.equal(JSON.stringify(result).includes('<html>'), false);
});

test('a network failure is an error and hides the thrown message', async () => {
  const fetchImpl = async () => {
    throw new Error('<html>socket down</html>');
  };
  const result = await fetchCatalog(fetchImpl);
  assert.deepEqual(result, { phase: 'error', reason: 'network' });
  assert.equal(JSON.stringify(result).includes('socket'), false);
});

test('the driver emits loading before a resolved catalog and stays idle until asked', async () => {
  let calls = 0;
  const { fetchImpl } = catalogFetch();
  const countingFetch = async (url) => {
    calls += 1;
    return fetchImpl(url);
  };
  const requests = xs.create();
  const events = [];
  makeSwapiDriver(countingFetch)(requests).addListener({
    next(event) { events.push(event); },
    error(err) { throw err; },
  });
  assert.equal(calls, 0);
  const done = new Promise((resolve, reject) => {
    const timer = setInterval(() => {
      if (events.some((event) => event.phase === 'ready' || event.phase === 'error')) {
        clearInterval(timer);
        resolve();
      }
    }, 5);
    setTimeout(() => {
      clearInterval(timer);
      reject(new Error(`timed out waiting for catalog: ${JSON.stringify(events)}`));
    }, 1000);
  });
  requests.shamefullySendNext({ type: 'load' });
  await done;
  assert.equal(events[0].phase, 'loading');
  assert.equal(events.at(-1).phase, 'ready');
  assert.equal(events.at(-1).people[0].homeworld, 'Tatooine');
  assert.ok(calls >= RESOURCES.length);
});
