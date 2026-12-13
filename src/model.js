const xs = require('xstream').default;

function idleState() {
  return {
    phase: 'idle',
    query: '',
    people: [],
    profile: null,
    statusText: '',
    noMatch: false,
  };
}

function model() {
  return xs.of(idleState());
}

module.exports = model;
module.exports.idleState = idleState;
