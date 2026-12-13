const assert = require('node:assert/strict');

function attrsOf(node) {
  if (!node || !node.data || !node.data.attrs) return {};
  return node.data.attrs;
}

function walk(node, visit) {
  if (node == null || node === false || node === true) return;
  if (typeof node === 'string' || typeof node === 'number') {
    visit({ text: String(node) });
    return;
  }
  visit(node);
  const kids = node.children || [];
  for (let i = 0; i < kids.length; i += 1) walk(kids[i], visit);
}

function textOf(node) {
  if (node == null || node === false) return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  const own = node.text ? String(node.text) : '';
  const kids = node.children || [];
  let nested = '';
  for (let i = 0; i < kids.length; i += 1) nested += textOf(kids[i]);
  return own + nested;
}

function normalizeSpace(value) {
  return String(value).replace(/\s+/g, ' ').trim();
}

function findAll(root, predicate) {
  const found = [];
  walk(root, (node) => {
    if (node && node.sel && predicate(node)) found.push(node);
  });
  return found;
}

function tree(world) {
  if (world.domError) throw world.domError;
  assert.ok(world.latest, 'datapad did not render');
  return world.latest;
}

function characterNames(root) {
  return findAll(root, (node) => Object.prototype.hasOwnProperty.call(attrsOf(node), 'data-name'))
    .map((node) => attrsOf(node)['data-name']);
}

function fieldNode(root, field) {
  return findAll(root, (node) => attrsOf(node)['data-field'] === field)[0];
}

function fieldText(root, field) {
  const node = fieldNode(root, field);
  assert.ok(node, `profile is missing ${field}`);
  return normalizeSpace(textOf(node));
}

function craftSection(root, key) {
  const section = findAll(root, (node) => attrsOf(node)['data-craft'] === key)[0];
  assert.ok(section, `missing ${key} section`);
  return section;
}

function showsError(root) {
  const flagged = findAll(root, (node) => attrsOf(node)['data-state'] === 'error');
  if (flagged.length > 0) return true;
  return /could not be loaded/i.test(textOf(root));
}

module.exports = {
  attrsOf,
  textOf,
  normalizeSpace,
  findAll,
  tree,
  characterNames,
  fieldNode,
  fieldText,
  craftSection,
  showsError,
};
