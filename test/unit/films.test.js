const test = require('node:test');
const assert = require('node:assert/strict');
const { filmStrip, reduceState } = require('../../src/model');
const fixture = require('../fixtures/catalog.json');

const catalog = { phase: 'ready', people: fixture.people, films: fixture.films };

test('films sort by episode_id even when the payload is in URL order', () => {
  const urlOrder = fixture.films.map((film) => film.episodeId);
  assert.deepEqual(urlOrder, [4, 5, 6, 1, 2, 3]);
  const luke = fixture.people.find((person) => person.name === 'Luke Skywalker');
  const strip = filmStrip(luke, fixture.films);
  assert.deepEqual(strip.map((film) => film.episode), ['I', 'II', 'III', 'IV', 'V', 'VI']);
  assert.deepEqual(strip.map((film) => film.title), [
    'The Phantom Menace',
    'Attack of the Clones',
    'Revenge of the Sith',
    'A New Hope',
    'The Empire Strikes Back',
    'Return of the Jedi',
  ]);
});

test("Luke's appearances are active and the films he missed are dimmed", () => {
  const strip = reduceState(catalog, '', 'Luke Skywalker').profile.films;
  assert.deepEqual(strip.map((film) => film.presence), [
    'dimmed', 'dimmed', 'active', 'active', 'active', 'active',
  ]);
});

test("Boba Fett's appearances are a different set", () => {
  const strip = reduceState(catalog, '', 'Boba Fett').profile.films;
  assert.deepEqual(strip.map((film) => film.presence), [
    'dimmed', 'active', 'dimmed', 'dimmed', 'active', 'active',
  ]);
});
