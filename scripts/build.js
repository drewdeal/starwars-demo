const browserify = require('browserify');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const dist = path.join(root, 'dist');

fs.mkdirSync(dist, { recursive: true });
fs.copyFileSync(path.join(root, 'public/index.html'), path.join(dist, 'index.html'));
fs.copyFileSync(path.join(root, 'public/styles.css'), path.join(dist, 'styles.css'));

const output = fs.createWriteStream(path.join(dist, 'bundle.js'));
const bundle = browserify({
  entries: [path.join(root, 'src/index.js')],
  debug: false,
}).bundle();

bundle.on('error', (err) => {
  console.error(err.stack || err.message);
  process.exit(1);
});

bundle.pipe(output);
output.on('error', (err) => {
  console.error(err.stack || err.message);
  process.exit(1);
});
