module.exports = {
  default: {
    paths: ['acceptance/**/*.feature'],
    require: ['test/atdd/steps.js'],
    format: ['summary'],
    publish: false,
  },
};
