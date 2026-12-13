const test = require('node:test');
const assert = require('node:assert/strict');
const { presentProfile, presentSpecies, presentValue, reduceState } = require('../../src/model');
const fixture = require('../fixtures/catalog.json');

const catalog = { phase: 'ready', people: fixture.people, films: fixture.films };

function field(profile, key) {
  return profile.fields.find((item) => item.key === key);
}

test('an empty species list is Unknown and not a blank error', () => {
  const species = presentSpecies([]);
  assert.deepEqual(species, { text: 'Unknown', intentionalGap: true, missing: false });
  assert.notEqual(species.text, '');
  const luke = reduceState(catalog, '', 'Luke Skywalker');
  assert.equal(luke.profile.species.text, 'Unknown');
  assert.equal(luke.profile.species.intentionalGap, true);
  assert.equal(luke.phase, 'ready');
});

test('recorded species names pass through', () => {
  const cases = [
    ['C-3PO', 'Droid'],
    ['Yoda', "Yoda's species"],
    ['Jabba Desilijic Tiure', 'Hutt'],
  ];
  for (const [name, expected] of cases) {
    const state = reduceState(catalog, '', name);
    assert.equal(state.profile.species.text, expected);
    assert.equal(state.profile.species.intentionalGap, false);
  }
});

test('unknown, n/a, and none stay as sent and are marked missing', () => {
  for (const value of ['unknown', 'n/a', 'none']) {
    const presented = presentValue(value);
    assert.equal(presented.text, value);
    assert.equal(presented.missing, true);
    assert.notEqual(presented.text, '');
  }
  const yoda = reduceState(catalog, '', 'Yoda').profile;
  const c3po = reduceState(catalog, '', 'C-3PO').profile;
  const vader = reduceState(catalog, '', 'Darth Vader').profile;
  const chewie = reduceState(catalog, '', 'Chewbacca').profile;
  assert.equal(yoda.homeworld.text, 'unknown');
  assert.equal(yoda.homeworld.missing, true);
  assert.equal(field(c3po, 'hair').text, 'n/a');
  assert.equal(field(c3po, 'hair').missing, true);
  assert.equal(field(vader, 'hair').text, 'none');
  assert.equal(field(vader, 'hair').missing, true);
  assert.equal(field(chewie, 'skin').text, 'unknown');
  assert.equal(field(chewie, 'skin').missing, true);
});

test('comma-formatted mass is not parsed, shortened, or turned into NaN', () => {
  const jabba = presentProfile(
    fixture.people.find((person) => person.name === 'Jabba Desilijic Tiure'),
    fixture.films,
  );
  const mass = field(jabba, 'mass');
  assert.equal(mass.text, '1,358');
  assert.equal(mass.unit, 'kg');
  assert.equal(mass.missing, false);
  const display = `${mass.text} ${mass.unit}`;
  assert.equal(display, '1,358 kg');
  assert.equal(display.includes('NaN'), false);
  assert.notEqual(display, '1');
  assert.notEqual(display, '1 kg');
  assert.equal(Number.isNaN(Number(mass.text)), true);
});
