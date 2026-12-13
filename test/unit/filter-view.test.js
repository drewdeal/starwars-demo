const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const xs = require('xstream').default;
const { mockDOMSource } = require('@cycle/dom');
const view = require('../../src/view');
const intent = require('../../src/intent');

const TIP = 'click to filter matching characters';
const HOPE = 'https://swapi.info/api/films/1';
const PHANTOM = 'https://swapi.info/api/films/4';
const XWING = 'https://swapi.info/api/starships/12';
const SPEEDER = 'https://swapi.info/api/vehicles/14';
const TATOOINE = 'https://swapi.info/api/planets/1';

function walk(node, visit) {
  if (node == null || node === false || typeof node === 'string' || typeof node === 'number') return;
  visit(node);
  const kids = node.children || [];
  for (let i = 0; i < kids.length; i += 1) walk(kids[i], visit);
}

function attrsOf(node) {
  return (node && node.data && node.data.attrs) || {};
}

function textOf(node) {
  if (node == null || node === false) return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  const own = node.text ? String(node.text) : '';
  return own + (node.children || []).map(textOf).join('');
}

function findAll(root, predicate) {
  const found = [];
  walk(root, (node) => {
    if (node && node.sel && predicate(node)) found.push(node);
  });
  return found;
}

function profileState() {
  return {
    phase: 'ready',
    query: '',
    noMatch: false,
    statusText: '1 character matches these filters',
    filters: [{
      id: `film:${HOPE}`,
      type: 'film',
      name: 'A New Hope',
      url: HOPE,
      label: 'Film: A New Hope',
      removeLabel: 'Remove filter Film: A New Hope',
    }],
    people: [{ name: 'Luke Skywalker', homeworld: 'Tatooine', monogram: 'LS', selected: true }],
    profile: {
      name: 'Luke Skywalker',
      monogram: 'LS',
      species: { text: 'Unknown', intentionalGap: true, missing: false },
      homeworld: { text: 'Tatooine', missing: false, url: TATOOINE },
      fields: [],
      films: [
        { episode: 'IV', title: 'A New Hope', url: HOPE, presence: 'active' },
        { episode: 'I', title: 'The Phantom Menace', url: PHANTOM, presence: 'dimmed' },
      ],
      starships: ['X-wing'],
      vehicles: ['Snowspeeder'],
      starshipLinks: [{ name: 'X-wing', url: XWING }],
      vehicleLinks: [{ name: 'Snowspeeder', url: SPEEDER }],
    },
  };
}

test('films, homeworld, starships, and vehicles are filter buttons with the tooltip', () => {
  const tree = view(profileState());
  const hits = findAll(tree, (node) => attrsOf(node)['data-filter-type']);
  const described = hits.map((node) => ({
    type: attrsOf(node)['data-filter-type'],
    name: attrsOf(node)['data-filter-name'],
    url: attrsOf(node)['data-filter-url'],
    tip: attrsOf(node)['data-tooltip'],
    button: node.sel.startsWith('button'),
  }));
  assert.deepEqual(described, [
    { type: 'planet', name: 'Tatooine', url: TATOOINE, tip: TIP, button: true },
    { type: 'film', name: 'A New Hope', url: HOPE, tip: TIP, button: true },
    { type: 'film', name: 'The Phantom Menace', url: PHANTOM, tip: TIP, button: true },
    { type: 'starship', name: 'X-wing', url: XWING, tip: TIP, button: true },
    { type: 'vehicle', name: 'Snowspeeder', url: SPEEDER, tip: TIP, button: true },
  ]);

  const films = findAll(tree, (node) => Object.prototype.hasOwnProperty.call(attrsOf(node), 'data-episode'));
  assert.deepEqual(films.map((node) => attrsOf(node)['data-title']), [
    'A New Hope',
    'The Phantom Menace',
  ]);
  assert.equal(attrsOf(films[0])['data-presence'], 'active');
  assert.equal(attrsOf(films[1])['data-presence'], 'dimmed');

  const home = findAll(tree, (node) => attrsOf(node)['data-field'] === 'homeworld')[0];
  assert.equal(textOf(home).replace(/\s+/g, ' ').trim(), 'Tatooine');
  const ships = findAll(tree, (node) => attrsOf(node)['data-craft-name']);
  assert.deepEqual(ships.map((node) => attrsOf(node)['data-craft-name']).sort(), [
    'Snowspeeder',
    'X-wing',
  ]);
});

test('a filter chip sits beside Datapad and its remove control is labeled', () => {
  const tree = view(profileState());
  const title = findAll(tree, (node) => node.sel === 'h1')[0];
  assert.equal(textOf(title), 'Datapad');
  const heading = findAll(tree, (node) => node.sel === 'div.mast-heading')[0];
  assert.ok(heading, 'chip row is missing beside the title');
  assert.equal(textOf(heading).includes('Datapad'), true);
  assert.equal(textOf(heading).includes('Film: A New Hope'), true);
  const remove = findAll(tree, (node) => attrsOf(node)['data-action'] === 'remove-filter')[0];
  assert.equal(remove.sel.startsWith('button'), true);
  assert.equal(attrsOf(remove)['aria-label'], 'Remove filter Film: A New Hope');
  assert.equal(attrsOf(remove)['data-filter-id'], `film:${HOPE}`);
});

test('a filter miss uses the empty status treatment', () => {
  const tree = view({
    phase: 'ready',
    query: '',
    noMatch: true,
    statusText: 'No characters match these filters.',
    filters: profileState().filters,
    people: [],
    profile: profileState().profile,
  });
  const status = findAll(tree, (node) => node.sel === 'div.status')[0];
  assert.equal(status.data.class['is-empty'], true);
  assert.equal(textOf(status), 'No characters match these filters.');
  assert.equal(findAll(tree, (node) => attrsOf(node)['data-name']).length, 0);
});

test('the tooltip is fixed in the upper-right and reads the exact phrase', () => {
  const css = fs.readFileSync(path.join(__dirname, '../../public/styles.css'), 'utf8');
  assert.match(css, /\.filter-hit:hover::after/);
  assert.match(css, /\.filter-hit:focus::after/);
  assert.match(css, /\.filter-hit:focus-visible::after/);
  assert.match(css, /content:\s*"click to filter matching characters"/);
  assert.match(css, /position:\s*fixed/);
  assert.match(css, /top:\s*12px/);
  assert.match(css, /right:\s*12px/);
});

test('intent reads a filter click and a chip removal', () => {
  const clicks = xs.create();
  const removals = xs.create();
  const actions = intent(mockDOMSource({
    '#character-search': { input: xs.never() },
    '[data-action="clear"]': { click: xs.never() },
    '.row': { click: xs.never() },
    '[data-action="retry"]': { click: xs.never() },
    form: { submit: xs.never() },
    '[data-filter-type]': { click: clicks },
    '[data-action="remove-filter"]': { click: removals },
  }));
  const added = [];
  const removed = [];
  actions.addFilter$.addListener({ next(value) { added.push(value); } });
  actions.removeFilter$.addListener({ next(value) { removed.push(value); } });

  clicks.shamefullySendNext({
    target: {
      closest(selector) {
        if (selector !== '[data-filter-type]') return null;
        return {
          dataset: { filterType: 'starship', filterUrl: XWING, filterName: 'X-wing' },
        };
      },
    },
  });
  removals.shamefullySendNext({
    target: {
      closest(selector) {
        if (selector !== '[data-filter-id]') return null;
        return { dataset: { filterId: `starship:${XWING}` } };
      },
    },
  });

  assert.deepEqual(added, [{ type: 'starship', url: XWING, name: 'X-wing' }]);
  assert.deepEqual(removed, [`starship:${XWING}`]);
});
