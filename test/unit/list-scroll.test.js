const test = require('node:test');
const assert = require('node:assert/strict');
const view = require('../../src/view');

function walk(node, visit) {
  if (node == null || node === false || typeof node === 'string' || typeof node === 'number') return;
  visit(node);
  const kids = node.children || [];
  for (let i = 0; i < kids.length; i += 1) walk(kids[i], visit);
}

function attrsOf(node) {
  return (node && node.data && node.data.attrs) || {};
}

test('the character list renders inside the scroll container', () => {
  const tree = view({
    phase: 'ready',
    query: '',
    noMatch: false,
    statusText: '2 characters',
    people: [
      { name: 'Luke Skywalker', homeworld: 'Tatooine', monogram: 'LS', selected: true },
      { name: 'Yoda', homeworld: 'unknown', monogram: 'YO', selected: false },
    ],
    profile: null,
  });

  let scroll = null;
  walk(tree, (node) => {
    if (attrsOf(node)['data-list-scroll'] === 'true') scroll = node;
  });

  assert.ok(scroll, 'missing character scroll container');
  assert.equal(scroll.sel, 'div.list-scroll');
  assert.equal(attrsOf(scroll).role, 'region');
  assert.equal(attrsOf(scroll)['aria-label'], 'Characters');
  assert.equal(attrsOf(scroll).tabindex, '0');

  let list = null;
  walk(scroll, (node) => {
    if (attrsOf(node)['data-list'] === 'characters') list = node;
  });
  assert.ok(list, 'character list is outside the scroll container');
  assert.equal(list.sel, 'ul.rows');
  assert.equal(attrsOf(list)['data-ready'], 'true');

  const names = [];
  walk(list, (node) => {
    if (attrsOf(node)['data-name']) names.push(attrsOf(node)['data-name']);
  });
  assert.deepEqual(names, ['Luke Skywalker', 'Yoda']);
});
