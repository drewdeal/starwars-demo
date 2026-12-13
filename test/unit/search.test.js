const test = require('node:test');
const assert = require('node:assert/strict');
const { filterPeople, reduceState, statusText } = require('../../src/model');
const fixture = require('../fixtures/catalog.json');

const catalog = { phase: 'ready', people: fixture.people, films: fixture.films };

test('partial search is case-insensitive and matches the sky trio', () => {
  for (const query of ['sky', 'SKY', 'Sky']) {
    const names = filterPeople(fixture.people, query).map((person) => person.name);
    assert.deepEqual(names, ['Anakin Skywalker', 'Luke Skywalker', 'Shmi Skywalker']);
  }
});

test('clearing the query restores all 82 characters', () => {
  assert.equal(filterPeople(fixture.people, 'sky').length, 3);
  assert.equal(filterPeople(fixture.people, '').length, 82);
  assert.equal(filterPeople(fixture.people, '   ').length, 82);
  const cleared = reduceState(catalog, '', null);
  assert.equal(cleared.people.length, 82);
  assert.equal(cleared.noMatch, false);
});

test('a query with no matches is an empty list, not an error', () => {
  const state = reduceState(catalog, 'grogu', null);
  assert.equal(state.phase, 'ready');
  assert.equal(state.people.length, 0);
  assert.equal(state.noMatch, true);
  assert.match(state.statusText, /no characters match/i);
  assert.ok(state.statusText.includes('grogu'));
  assert.match(state.statusText, /few letters of a name/i);
  assert.match(statusText('grogu', 0), /few letters of a name/i);
});
