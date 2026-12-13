const assert = require('node:assert/strict');
const { After, Before, Given, Then, When } = require('@cucumber/cucumber');
const { openDatapad } = require('./harness');
const {
  attrsOf,
  characterNames,
  craftSection,
  fieldNode,
  fieldText,
  findAll,
  normalizeSpace,
  showsError,
  textOf,
  tree,
} = require('./vdom');

Before(function () {
  this.catalogMode = 'ready';
  this.booted = false;
  this.searchSubmitted = false;
  this.query = '';
  this.field = '';
});

After(function () {
  this.latest = null;
});

Given('the character catalog is available', function () {
  this.catalogMode = 'ready';
});

Given('character data is still loading', function () {
  this.catalogMode = 'loading';
});

Given(/^the character data source (fails|returns invalid data)$/, function (outcome) {
  this.catalogMode = outcome === 'fails' ? 'fail' : 'invalid';
});

Given('Morgan has opened the datapad', function () {
  openDatapad(this);
});

Given('Morgan is looking at the datapad', function () {
  openDatapad(this);
});

Given('Morgan has typed {string} into character search', function (query) {
  openDatapad(this);
  this.type(query);
});

When('Morgan opens the datapad', function () {
  openDatapad(this);
});

When('Morgan types {string} into character search', function (query) {
  openDatapad(this);
  this.type(query);
});

When('Morgan clears the character search', function () {
  openDatapad(this);
  this.type('');
});

When('Morgan selects {string}', function (name) {
  openDatapad(this);
  this.select(name);
});

When('the character data source recovers', function () {
  this.catalogMode = 'ready';
});

When('Morgan retries loading character data', function () {
  openDatapad(this);
  this.retry();
});

Then('the character list shows all {int} characters', function (count) {
  assert.equal(characterNames(tree(this)).length, count);
});

Then('the character list shows no characters', function () {
  assert.equal(characterNames(tree(this)).length, 0);
});

Then('the character list shows only these characters, in any order:', function (table) {
  const actual = characterNames(tree(this)).slice().sort();
  const expected = table.hashes().map((row) => row.name).sort();
  assert.deepEqual(actual, expected);
});

Then('Luke Skywalker is selected', function () {
  const selected = findAll(tree(this), (node) => attrsOf(node)['aria-current'] === 'true');
  assert.equal(selected.length, 1);
  assert.equal(attrsOf(selected[0])['data-name'], 'Luke Skywalker');
});

Then('the profile shows the name {string}', function (name) {
  assert.equal(fieldText(tree(this), 'name'), name);
});

Then('the list updates before the search is submitted', function () {
  assert.equal(this.searchSubmitted, false);
  assert.notEqual(this.query, '');
});

Then('the datapad tells Morgan that no characters match {string}', function (query) {
  const text = normalizeSpace(textOf(tree(this)));
  assert.match(text, /no characters match/i);
  assert.ok(text.includes(query), `status did not name ${query}`);
});

Then('the datapad suggests trying a few letters of a name', function () {
  assert.match(normalizeSpace(textOf(tree(this))), /few letters of a name/i);
});

Then('the datapad does not show an error', function () {
  assert.equal(showsError(tree(this)), false);
});

Then('the at-a-glance profile shows:', function (table) {
  const root = tree(this);
  table.hashes().forEach((row) => {
    assert.equal(fieldText(root, row.field), row.value);
  });
});

Then('the profile shows species {string}', function (species) {
  assert.equal(fieldText(tree(this), 'species'), species);
});

Then('Unknown is an intentional gap in the record', function () {
  const node = fieldNode(tree(this), 'species');
  assert.ok(node, 'species is missing');
  assert.equal(attrsOf(node)['data-gap'], 'intentional');
  assert.equal(normalizeSpace(textOf(node)), 'Unknown');
});

Then('the species is not left blank', function () {
  assert.notEqual(fieldText(tree(this), 'species'), '');
});

Then('the profile is not in an error', function () {
  const root = tree(this);
  assert.notEqual(attrsOf(root)['data-phase'], 'error');
  assert.equal(showsError(root), false);
});

Then('the profile shows {string} as {string}', function (field, value) {
  this.field = field;
  assert.equal(fieldText(tree(this), field), value);
});

Then('that value is shown as missing data', function () {
  const node = fieldNode(tree(this), this.field);
  assert.ok(node, `missing ${this.field}`);
  assert.equal(attrsOf(node)['data-missing'], 'true');
});

Then('that value is not blank', function () {
  assert.notEqual(fieldText(tree(this), this.field), '');
});

Then('the profile shows mass {string}', function (value) {
  assert.equal(fieldText(tree(this), 'mass'), value);
});

Then('the mass does not display as {string}', function (bad) {
  assert.equal(fieldText(tree(this), 'mass').includes(bad), false);
});

Then('the mass is not shortened to {string}', function (bad) {
  const mass = fieldText(tree(this), 'mass');
  assert.notEqual(mass, bad);
  assert.notEqual(mass, `${bad} kg`);
});

Then('the film strip shows these episodes in this order:', function (table) {
  const films = findAll(tree(this), (node) => Object.prototype.hasOwnProperty.call(attrsOf(node), 'data-episode'));
  const expected = table.hashes();
  assert.equal(films.length, expected.length);
  expected.forEach((row, index) => {
    const attrs = attrsOf(films[index]);
    assert.equal(attrs['data-episode'], row.episode);
    assert.equal(attrs['data-title'], row.title);
    assert.equal(attrs['data-presence'], row.presence);
  });
});

Then('the datapad shows that character data is loading', function () {
  assert.match(normalizeSpace(textOf(tree(this))), /character data is loading/i);
});

Then('the character list is not presented as ready', function () {
  const root = tree(this);
  const lists = findAll(root, (node) => attrsOf(node)['data-ready'] === 'true');
  assert.equal(lists.length, 0);
  assert.equal(characterNames(root).length, 0);
});

Then('the datapad tells Morgan that character data could not be loaded', function () {
  assert.match(normalizeSpace(textOf(tree(this))), /could not be loaded/i);
});

Then('the datapad offers a retry', function () {
  const button = findAll(tree(this), (node) => attrsOf(node)['data-action'] === 'retry')[0];
  assert.ok(button, 'retry control is missing');
  assert.match(normalizeSpace(textOf(button)), /retry/i);
});

Then('the datapad does not show raw failure output', function () {
  const text = textOf(tree(this));
  assert.equal(/<!doctype|<html|syntaxerror|unexpected token|typeerror/i.test(text), false);
  assert.equal(text.includes('{"name"'), false);
});

Then('the starships shown are exactly these, in any order:', function (table) {
  assert.deepEqual(craftNames(tree(this), 'starships'), table.hashes().map((row) => row.name).sort());
});

Then('the vehicles shown are exactly these, in any order:', function (table) {
  assert.deepEqual(craftNames(tree(this), 'vehicles'), table.hashes().map((row) => row.name).sort());
});

Then('the starships show {string}', function (value) {
  assert.equal(craftLabel(tree(this), 'starships'), value);
});

Then('the vehicles show {string}', function (value) {
  assert.equal(craftLabel(tree(this), 'vehicles'), value);
});

function craftNames(root, key) {
  const section = craftSection(root, key);
  const empty = findAll(section, (node) => attrsOf(node)['data-craft-empty'] === 'true');
  assert.equal(empty.length, 0, `${key} is empty`);
  return findAll(section, (node) => Object.prototype.hasOwnProperty.call(attrsOf(node), 'data-craft-name'))
    .map((node) => attrsOf(node)['data-craft-name'])
    .sort();
}

function craftLabel(root, key) {
  const section = craftSection(root, key);
  const empty = findAll(section, (node) => attrsOf(node)['data-craft-empty'] === 'true')[0];
  if (empty) return normalizeSpace(textOf(empty));
  return craftNames(root, key).join(', ');
}
