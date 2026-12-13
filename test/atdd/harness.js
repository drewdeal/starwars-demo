const fs = require('fs');
const path = require('path');
const xs = require('xstream').default;
const { mockDOMSource } = require('@cycle/dom');
const app = require('../../src/app');

function loadFixture() {
  const file = path.join(__dirname, '..', 'fixtures', 'catalog.json');
  if (!fs.existsSync(file)) return { people: [], films: [] };
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function fulfill(world, catalogIn) {
  const mode = world.catalogMode || 'ready';
  if (mode === 'loading') {
    catalogIn.shamefullySendNext({ phase: 'loading' });
    return;
  }
  if (mode === 'fail' || mode === 'invalid') {
    catalogIn.shamefullySendNext({
      phase: 'error',
      reason: mode === 'invalid' ? 'invalid' : 'network',
    });
    return;
  }
  const fixture = loadFixture();
  catalogIn.shamefullySendNext({
    phase: 'ready',
    people: fixture.people,
    films: fixture.films,
  });
}

function openDatapad(world) {
  if (world.booted) return;
  world.booted = true;
  world.searchSubmitted = false;

  const catalogIn = xs.createWithMemory();
  const query = xs.create();
  const selectName = xs.create();
  const clear = xs.create();
  const retry = xs.create();
  const submit = xs.create();

  const DOM = mockDOMSource({
    '#character-search': {
      input: query.map((value) => ({ target: { value } })),
    },
    '[data-action="clear"]': {
      click: clear.mapTo({}),
    },
    '.row': {
      click: selectName.map((name) => ({
        currentTarget: { dataset: { name } },
        target: { dataset: { name } },
      })),
    },
    '[data-action="retry"]': {
      click: retry.mapTo({}),
    },
    form: {
      submit: submit.mapTo({}),
    },
  });

  const sinks = app({ DOM, catalog: catalogIn });
  world.latest = null;
  world.domError = null;
  sinks.DOM.addListener({
    next(vtree) { world.latest = vtree; },
    error(err) { world.domError = err; },
  });
  sinks.catalog.addListener({
    next() { fulfill(world, catalogIn); },
  });

  world.type = (value) => {
    world.query = value;
    world.searchSubmitted = false;
    query.shamefullySendNext(value);
  };
  world.select = (name) => selectName.shamefullySendNext(name);
  world.retry = () => retry.shamefullySendNext(undefined);
  world.submitSearch = () => {
    world.searchSubmitted = true;
    submit.shamefullySendNext(undefined);
  };
}

module.exports = { openDatapad };
