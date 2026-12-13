const test = require('node:test');
const assert = require('node:assert/strict');
const { reduceState } = require('../../src/model');
const fixture = require('../fixtures/catalog.json');

const catalog = { phase: 'ready', people: fixture.people, films: fixture.films };

test('a pilot shows resolved starship and vehicle names', () => {
  const luke = reduceState(catalog, '', 'Luke Skywalker').profile;
  assert.deepEqual(luke.starships.slice().sort(), ['Imperial shuttle', 'X-wing']);
  assert.deepEqual(luke.vehicles.slice().sort(), ['Imperial Speeder Bike', 'Snowspeeder']);
});

test('a character with no craft keeps both lists empty', () => {
  const yoda = reduceState(catalog, '', 'Yoda').profile;
  assert.deepEqual(yoda.starships, []);
  assert.deepEqual(yoda.vehicles, []);
  const neither = fixture.people.filter((person) => (
    person.starships.length === 0 && person.vehicles.length === 0
  ));
  assert.equal(neither.length, 59);
});
