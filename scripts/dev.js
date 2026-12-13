'use strict';

const browserify = require('browserify');
const watchify = require('watchify');
const fs = require('fs');
const http = require('http');
const path = require('path');

const root = path.join(__dirname, '..');
const dist = path.join(root, 'dist');
const pub = path.join(root, 'public');
const port = Number(process.env.PORT) || 8080;
const staticFiles = ['index.html', 'styles.css'];

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
};

function copyStatic(names) {
  fs.mkdirSync(dist, { recursive: true });
  for (const name of names) {
    fs.copyFileSync(path.join(pub, name), path.join(dist, name));
    console.log(`copied public/${name} -> dist/${name}`);
  }
}

function createBundler() {
  return browserify({
    entries: [path.join(root, 'src/index.js')],
    debug: true,
    cache: {},
    packageCache: {},
    plugin: [watchify],
  });
}

function bundleToDisk(bundler) {
  return new Promise((resolve, reject) => {
    const tmp = path.join(dist, 'bundle.js.tmp');
    const dest = path.join(dist, 'bundle.js');
    const output = fs.createWriteStream(tmp);
    let failed = null;

    function fail(err) {
      if (failed) return;
      failed = err;
      console.error(err.stack || err.message);
      output.destroy();
      fs.rm(tmp, { force: true }, () => reject(err));
    }

    const stream = bundler.bundle();
    stream.on('error', fail);
    output.on('error', fail);
    output.on('finish', () => {
      if (failed) return;
      fs.rename(tmp, dest, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
    stream.pipe(output);
  });
}

function fileForRequest(urlPath) {
  let decoded;
  try {
    decoded = decodeURIComponent(urlPath.split('?')[0]);
  } catch (err) {
    return null;
  }
  const rel = decoded === '/' ? '/index.html' : decoded;
  const file = path.resolve(dist, `.${path.sep}${rel}`);
  const rootWithSep = dist.endsWith(path.sep) ? dist : dist + path.sep;
  if (file !== dist && !file.startsWith(rootWithSep)) return null;
  return file;
}

function serve(req, res) {
  const file = fileForRequest(req.url || '/');
  if (!file) {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad request');
    return;
  }
  fs.readFile(file, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end('Not found');
      return;
    }
    const type = types[path.extname(file)] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' });
    res.end(data);
  });
}

function listenOn(host) {
  return new Promise((resolve, reject) => {
    const server = http.createServer(serve);
    server.on('error', reject);
    server.listen(port, host, () => resolve(server));
  });
}

async function listen() {
  try {
    await listenOn('127.0.0.1');
  } catch (err) {
    if (err.code === 'EADDRINUSE') {
      console.error(`Port ${port} is already in use.`);
    } else {
      console.error(err.stack || err.message);
    }
    process.exit(1);
  }
  try {
    await listenOn('::1');
  } catch (err) {
    if (err.code !== 'EADDRNOTAVAIL' && err.code !== 'EAFNOSUPPORT' && err.code !== 'EINVAL') {
      console.error(err.stack || err.message);
    }
  }
  console.log(`http://localhost:${port}/`);
  console.log('Watching src/ and public/. Refresh the browser after a rebuild.');
}

function watchPublic() {
  let timer = null;
  let pending = null;
  try {
    fs.watch(pub, { persistent: true }, (eventType, filename) => {
      if (!filename) return;
      const name = path.basename(filename.toString());
      if (!staticFiles.includes(name)) return;
      pending = name;
      clearTimeout(timer);
      timer = setTimeout(() => {
        const next = pending;
        pending = null;
        try {
          copyStatic([next]);
        } catch (err) {
          console.error(err.stack || err.message);
        }
      }, 50);
    });
  } catch (err) {
    console.error(err.stack || err.message);
  }
}

async function main() {
  copyStatic(staticFiles);
  const bundler = createBundler();
  let chain = Promise.resolve();
  let serving = false;

  function rebuild() {
    chain = chain.then(async () => {
      const started = Date.now();
      await bundleToDisk(bundler);
      console.log(`built dist/bundle.js (${Date.now() - started}ms)`);
      if (!serving) {
        for (const name of ['index.html', 'styles.css', 'bundle.js']) {
          fs.accessSync(path.join(dist, name));
        }
        serving = true;
        await listen();
      }
    }).catch((err) => {
      console.error(err.stack || err.message);
      if (!serving) process.exit(1);
    });
    return chain;
  }

  bundler.on('update', () => {
    console.log('src changed, rebuilding dist/bundle.js');
    rebuild();
  });

  watchPublic();
  await rebuild();
}

main().catch((err) => {
  console.error(err.stack || err.message);
  process.exit(1);
});
