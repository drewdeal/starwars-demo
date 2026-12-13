const test = require('node:test');
const assert = require('node:assert/strict');
const xs = require('xstream').default;
const model = require('../../src/model');
const { reduceState } = require('../../src/model');
const fixture = require('../fixtures/catalog.json');

const ready = { phase: 'ready', people: fixture.people, films: fixture.films };

test('loading and error catalogs do not present the character list', () => {
  const loading = reduceState({ phase: 'loading' }, '', null);
  assert.equal(loading.phase, 'loading');
  assert.deepEqual(loading.people, []);
  assert.equal(loading.profile, null);

  for (const reason of ['network', 'invalid']) {
    const failed = reduceState({ phase: 'error', reason }, 'sky', 'Yoda');
    assert.equal(failed.phase, 'error');
    assert.deepEqual(failed.people, []);
    assert.equal(failed.profile, null);
    assert.equal(JSON.stringify(failed).includes('<html'), false);
    assert.equal(JSON.stringify(failed).includes('NaN'), false);
  }
});

test('opening a ready catalog selects Luke Skywalker', () => {
  const state = reduceState(ready, '', null);
  assert.equal(state.people.length, 82);
  assert.equal(state.people.find((person) => person.selected).name, 'Luke Skywalker');
  assert.equal(state.profile.name, 'Luke Skywalker');
  assert.equal(state.profile.homeworld.text, 'Tatooine');
  assert.equal(state.profile.fields.find((field) => field.key === 'height').text, '172');
});

test('loading, network failure, invalid data, and retry resolve in order', () => {
  const catalog = xs.create();
  const states = [];
  model({
    query$: xs.never(),
    selectName$: xs.never(),
    retry$: xs.never(),
    submit$: xs.never(),
  }, catalog).addListener({
    next(state) { states.push(state); },
    error(err) { throw err; },
  });

  catalog.shamefullySendNext({ phase: 'loading' });
  catalog.shamefullySendNext({ phase: 'error', reason: 'network' });
  catalog.shamefullySendNext({ phase: 'error', reason: 'invalid' });
  catalog.shamefullySendNext(ready);

  assert.deepEqual(states.map((state) => state.phase), ['loading', 'error', 'error', 'ready']);
  assert.equal(states[1].people.length, 0);
  assert.equal(states[2].people.length, 0);
  assert.equal(states[3].people.length, 82);
  assert.equal(states[3].profile.name, 'Luke Skywalker');
});
