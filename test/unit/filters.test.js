const test = require('node:test');
const assert = require('node:assert/strict');
const xs = require('xstream').default;
const model = require('../../src/model');
const { filterPeople, reduceState, statusText } = require('../../src/model');
const { resolveCatalog } = require('../../src/swapi');
const fixture = require('../fixtures/catalog.json');

const HOPE = 'https://swapi.info/api/films/1';
const EMPIRE = 'https://swapi.info/api/films/2';
const XWING = 'https://swapi.info/api/starships/12';
const FALCON = 'https://swapi.info/api/starships/10';
const SPEEDER = 'https://swapi.info/api/vehicles/14';
const TATOOINE = 'https://swapi.info/api/planets/1';
const ALDERAAN = 'https://swapi.info/api/planets/2';

const catalog = { phase: 'ready', people: fixture.people, films: fixture.films };

function film(name, url) {
  return { type: 'film', name, url };
}

const rawPeople = [
  {
    name: 'Luke Skywalker',
    films: [HOPE, EMPIRE],
    starships: [XWING],
    vehicles: [SPEEDER],
    homeworld: TATOOINE,
  },
  {
    name: 'Han Solo',
    films: [HOPE],
    starships: [FALCON],
    vehicles: [],
    homeworld: 'https://swapi.info/api/planets/22',
  },
  {
    name: 'Leia Organa',
    films: [HOPE, EMPIRE],
    starships: [],
    vehicles: [SPEEDER],
    homeworld: ALDERAAN,
  },
  {
    name: 'Yoda',
    films: [EMPIRE],
    starships: [],
    vehicles: [],
    homeworld: 'https://swapi.info/api/planets/28',
  },
];

test('a film URL keeps only characters who appear in that film', () => {
  const names = filterPeople(fixture.people, '', [film('A New Hope', HOPE)]).map((person) => person.name);
  assert.equal(names.includes('Luke Skywalker'), true);
  assert.equal(names.includes('Han Solo'), true);
  assert.equal(names.includes('Yoda'), false);
  assert.equal(names.includes('Boba Fett'), false);
  assert.equal(names.length, 18);
  assert.deepEqual(names, names.slice().sort((a, b) => a.localeCompare(b)));
});

test('a trailing slash on the filter URL still matches the stored SWAPI URL', () => {
  const plain = filterPeople(fixture.people, '', [film('A New Hope', HOPE)]);
  const slashed = filterPeople(fixture.people, '', [film('A New Hope', `${HOPE}/`)]);
  assert.deepEqual(slashed.map((person) => person.name), plain.map((person) => person.name));
});

test('raw SWAPI URL fields match films, starships, vehicles, and homeworld', () => {
  assert.deepEqual(
    filterPeople(rawPeople, '', [{ type: 'starship', name: 'X-wing', url: XWING }]).map((person) => person.name),
    ['Luke Skywalker'],
  );
  assert.deepEqual(
    filterPeople(rawPeople, '', [{ type: 'vehicle', name: 'Snowspeeder', url: SPEEDER }]).map((person) => person.name),
    ['Leia Organa', 'Luke Skywalker'],
  );
  assert.deepEqual(
    filterPeople(rawPeople, '', [{ type: 'planet', name: 'Tatooine', url: TATOOINE }]).map((person) => person.name),
    ['Luke Skywalker'],
  );
  assert.deepEqual(
    filterPeople(rawPeople, '', [film('The Empire Strikes Back', EMPIRE)]).map((person) => person.name),
    ['Leia Organa', 'Luke Skywalker', 'Yoda'],
  );
});

test('resolved URL fields match, and a name alone does not', () => {
  const resolved = [{
    name: 'Luke Skywalker',
    filmUrls: [HOPE],
    starships: ['X-wing'],
    starshipUrls: [XWING],
    vehicles: ['Snowspeeder'],
    vehicleUrls: [SPEEDER],
    homeworld: 'Tatooine',
    homeworldUrl: TATOOINE,
  }, {
    name: 'Biggs Darklighter',
    filmUrls: [HOPE],
    starships: ['X-wing'],
    vehicles: [],
    homeworld: 'Tatooine',
  }];
  assert.deepEqual(
    filterPeople(resolved, '', [{ type: 'starship', name: 'X-wing', url: XWING }]).map((person) => person.name),
    ['Luke Skywalker'],
  );
  assert.deepEqual(
    filterPeople(resolved, '', [{ type: 'planet', name: 'Tatooine', url: TATOOINE }]).map((person) => person.name),
    ['Luke Skywalker'],
  );
});

test('filters accumulate with AND and combine with the name search', () => {
  const filters = [
    film('A New Hope', HOPE),
    { type: 'vehicle', name: 'Snowspeeder', url: SPEEDER },
  ];
  assert.deepEqual(
    filterPeople(rawPeople, '', filters).map((person) => person.name),
    ['Leia Organa', 'Luke Skywalker'],
  );
  assert.deepEqual(
    filterPeople(rawPeople, 'leia', filters).map((person) => person.name),
    ['Leia Organa'],
  );
  assert.deepEqual(filterPeople(rawPeople, 'yoda', filters), []);
  assert.deepEqual(
    filterPeople(fixture.people, 'sky', [film('A New Hope', HOPE)]).map((person) => person.name),
    ['Luke Skywalker'],
  );
  assert.deepEqual(
    filterPeople(fixture.people, 'SKY', [film('A New Hope', HOPE)]).map((person) => person.name),
    ['Luke Skywalker'],
  );
});

test('an unmatched combination is an empty list with a filter empty state', () => {
  const filters = [film('A New Hope', 'https://swapi.info/api/films/99')];
  const state = reduceState(catalog, '', null, filters);
  assert.equal(state.phase, 'ready');
  assert.equal(state.people.length, 0);
  assert.equal(state.noMatch, true);
  assert.equal(state.statusText, 'No characters match these filters.');
  assert.equal(state.filters.length, 1);
  assert.equal(state.filters[0].label, 'Film: A New Hope');
  assert.equal(state.filters[0].removeLabel, 'Remove filter Film: A New Hope');
  assert.equal(statusText('', 0, filters), 'No characters match these filters.');
});

test('a name miss without filters keeps the existing empty-state copy', () => {
  const state = reduceState(catalog, 'grogu', null, []);
  assert.equal(state.noMatch, true);
  assert.match(state.statusText, /no characters match/i);
  assert.ok(state.statusText.includes('grogu'));
  assert.match(state.statusText, /few letters of a name/i);
  assert.match(statusText('grogu', 0), /few letters of a name/i);
});

test('name search plus filters names both when nothing matches', () => {
  const filters = [{ type: 'planet', name: 'Tatooine', url: TATOOINE }];
  const text = statusText('grogu', 0, filters);
  assert.match(text, /no characters match/i);
  assert.ok(text.includes('grogu'));
  assert.match(text, /few letters of a name/i);
  assert.match(text, /filters/i);
});

test('chips are labeled by type and name and ignore a duplicate URL', () => {
  const state = reduceState(catalog, '', 'Luke Skywalker', [
    film('A New Hope', HOPE),
    film('A New Hope', `${HOPE}/`),
    { type: 'starship', name: 'X-wing', url: XWING },
    { type: 'planet', name: 'Tatooine', url: TATOOINE },
    { type: 'vehicle', name: 'Snowspeeder', url: SPEEDER },
  ]);
  assert.deepEqual(state.filters.map((item) => item.label), [
    'Film: A New Hope',
    'Starship: X-wing',
    'Planet: Tatooine',
    'Vehicle: Snowspeeder',
  ]);
  assert.deepEqual(state.filters.map((item) => item.removeLabel), [
    'Remove filter Film: A New Hope',
    'Remove filter Starship: X-wing',
    'Remove filter Planet: Tatooine',
    'Remove filter Vehicle: Snowspeeder',
  ]);
  assert.equal(state.profile.name, 'Luke Skywalker');
});

test('the profile exposes filter targets with their SWAPI URLs', () => {
  const profile = reduceState(catalog, '', 'Luke Skywalker').profile;
  const hope = profile.films.find((item) => item.title === 'A New Hope');
  const missed = profile.films.find((item) => item.title === 'The Phantom Menace');
  assert.equal(hope.url, HOPE);
  assert.equal(hope.presence, 'active');
  assert.equal(missed.url, 'https://swapi.info/api/films/4');
  assert.equal(missed.presence, 'dimmed');
});

test('clicking an active filter toggles it off, and the chip X still removes one', () => {
  const add = xs.create();
  const remove = xs.create();
  const catalog$ = xs.create();
  const states = [];
  model({
    query$: xs.never(),
    selectName$: xs.never(),
    addFilter$: add,
    removeFilter$: remove,
    retry$: xs.never(),
    submit$: xs.never(),
  }, catalog$).addListener({
    next(state) { states.push(state); },
    error(err) { throw err; },
  });

  catalog$.shamefullySendNext(catalog);
  add.shamefullySendNext(film('A New Hope', HOPE));
  add.shamefullySendNext({ type: 'film', name: 'The Empire Strikes Back', url: EMPIRE });
  add.shamefullySendNext(film('A New Hope', `${HOPE}/`));
  remove.shamefullySendNext(`film:${EMPIRE}`);

  assert.equal(states[0].people.length, 82);
  assert.equal(states[0].filters.length, 0);
  assert.equal(states[1].people.length, 18);
  assert.deepEqual(states[1].filters.map((item) => item.label), ['Film: A New Hope']);
  assert.deepEqual(states[2].filters.map((item) => item.label), [
    'Film: A New Hope',
    'Film: The Empire Strikes Back',
  ]);
  assert.ok(states[2].people.length > 18);
  assert.equal(states[2].people.some((person) => person.name === 'Luke Skywalker'), true);
  assert.equal(states[2].people.some((person) => person.name === 'Yoda'), true);
  assert.deepEqual(states[3].filters.map((item) => item.label), ['Film: The Empire Strikes Back']);
  assert.equal(states[3].people.some((person) => person.name === 'Yoda'), true);
  assert.equal(states[3].people.some((person) => person.name === 'Luke Skywalker'), true);
  assert.equal(states[4].filters.length, 0);
  assert.equal(states[4].people.length, 82);
});

test('films OR within the group, then AND with planet and vehicle, so Luke matches the screenshot', () => {
  const clones = 'https://swapi.info/api/films/5';
  const sith = 'https://swapi.info/api/films/6';
  const bike = 'https://swapi.info/api/vehicles/30';
  const recorded = fixture.people.find((person) => person.name === 'Luke Skywalker');
  assert.equal(recorded.filmUrls.includes(sith), true);
  assert.equal(recorded.filmUrls.includes(clones), false);
  const people = [
    {
      name: 'Luke Skywalker',
      filmUrls: recorded.filmUrls,
      homeworldUrl: TATOOINE,
      vehicleUrls: [SPEEDER],
      starshipUrls: [XWING],
    },
    {
      name: 'Anakin Skywalker',
      filmUrls: [clones, sith, 'https://swapi.info/api/films/4'],
      homeworldUrl: TATOOINE,
      vehicleUrls: [],
      starshipUrls: [],
    },
    {
      name: 'Leia Organa',
      filmUrls: [sith, HOPE],
      homeworldUrl: ALDERAAN,
      vehicleUrls: [SPEEDER],
      starshipUrls: [],
    },
    {
      name: 'Han Solo',
      filmUrls: [HOPE, EMPIRE],
      homeworldUrl: TATOOINE,
      vehicleUrls: [SPEEDER],
      starshipUrls: [FALCON],
    },
    {
      name: 'Boba Fett',
      filmUrls: [clones],
      homeworldUrl: 'https://swapi.info/api/planets/10',
      vehicleUrls: [bike],
      starshipUrls: [],
    },
  ];
  const screenshot = [
    film('Attack of the Clones', clones),
    film('Revenge of the Sith', sith),
    { type: 'planet', name: 'Tatooine', url: TATOOINE },
    { type: 'vehicle', name: 'Snowspeeder', url: SPEEDER },
  ];
  assert.deepEqual(
    filterPeople(people, '', screenshot).map((person) => person.name),
    ['Luke Skywalker'],
  );
  const state = reduceState(
    { phase: 'ready', people, films: fixture.films },
    '',
    'Luke Skywalker',
    screenshot,
  );
  assert.equal(state.noMatch, false);
  assert.equal(state.people.some((person) => person.name === 'Luke Skywalker'), true);
  assert.notEqual(state.statusText, 'No characters match these filters.');
  assert.deepEqual(
    filterPeople(people, 'luke', screenshot).map((person) => person.name),
    ['Luke Skywalker'],
  );
  assert.deepEqual(filterPeople(people, 'leia', screenshot), []);
  assert.deepEqual(
    filterPeople(people, '', [
      { type: 'vehicle', name: 'Snowspeeder', url: SPEEDER },
      { type: 'vehicle', name: 'Imperial Speeder Bike', url: bike },
    ]).map((person) => person.name),
    ['Boba Fett', 'Han Solo', 'Leia Organa', 'Luke Skywalker'],
  );
  assert.deepEqual(
    filterPeople(people, '', [
      { type: 'starship', name: 'X-wing', url: XWING },
      { type: 'starship', name: 'Millennium Falcon', url: FALCON },
    ]).map((person) => person.name),
    ['Han Solo', 'Luke Skywalker'],
  );
  assert.deepEqual(
    filterPeople(people, '', [
      { type: 'planet', name: 'Tatooine', url: TATOOINE },
      { type: 'planet', name: 'Alderaan', url: ALDERAAN },
    ]).map((person) => person.name),
    ['Anakin Skywalker', 'Han Solo', 'Leia Organa', 'Luke Skywalker'],
  );
});

test('resolveCatalog keeps SWAPI urls beside the display names', () => {
  const resolved = resolveCatalog({
    people: [{
      name: 'Luke Skywalker',
      height: '172',
      mass: '77',
      hair_color: 'blond',
      skin_color: 'fair',
      eye_color: 'blue',
      birth_year: '19BBY',
      gender: 'male',
      homeworld: TATOOINE,
      species: [],
      films: [HOPE],
      starships: [XWING],
      vehicles: [SPEEDER],
    }],
    films: [{ title: 'A New Hope', episode_id: 4, url: HOPE }],
    planets: [{ name: 'Tatooine', url: TATOOINE }],
    species: [],
    starships: [{ name: 'X-wing', url: XWING }],
    vehicles: [{ name: 'Snowspeeder', url: SPEEDER }],
  });
  const luke = resolved.people[0];
  assert.equal(luke.homeworld, 'Tatooine');
  assert.equal(luke.homeworldUrl, TATOOINE);
  assert.deepEqual(luke.filmUrls, [HOPE]);
  assert.deepEqual(luke.starships, ['X-wing']);
  assert.deepEqual(luke.starshipUrls, [XWING]);
  assert.deepEqual(luke.vehicles, ['Snowspeeder']);
  assert.deepEqual(luke.vehicleUrls, [SPEEDER]);

  const profile = reduceState(
    { phase: 'ready', people: resolved.people, films: resolved.films },
    '',
    'Luke Skywalker',
  ).profile;
  assert.equal(profile.homeworld.text, 'Tatooine');
  assert.equal(profile.homeworld.url, TATOOINE);
  assert.deepEqual(profile.starshipLinks, [{ name: 'X-wing', url: XWING }]);
  assert.deepEqual(profile.vehicleLinks, [{ name: 'Snowspeeder', url: SPEEDER }]);
  assert.deepEqual(profile.starships, ['X-wing']);
  assert.deepEqual(profile.vehicles, ['Snowspeeder']);
});
