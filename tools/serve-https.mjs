#!/usr/bin/env node
// Serve the game over HTTPS on the local network, for playing on a phone.
//
// iOS only allows tilt steering (motion sensors) and the screen wake lock on a
// secure page, so a plain HTTP server works on the phone but can't steer by
// tilting. This script makes a small local certificate authority, signs a
// certificate for this Mac, and serves the game over HTTPS.
//
//     node tools/serve-https.mjs
//
// One-time phone setup: open the http:// address it prints, install the
// certificate profile, then turn on full trust for it in Settings > General >
// About > Certificate Trust Settings. After that the https:// address just works.
//
// Certificates live in .certs/ (ignored by git). The server certificate is
// remade on its own when this Mac's network address changes; the authority is
// kept, so the phone only needs setting up once.
//
// Node built-ins only, plus the openssl command line tool.

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync, createReadStream, statSync } from 'node:fs';
import http from 'node:http';
import https from 'node:https';
import { networkInterfaces } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CERTS = path.join(ROOT, '.certs');
const CA_KEY = path.join(CERTS, 'ca.key');
const CA_CRT = path.join(CERTS, 'ca.crt');
const KEY = path.join(CERTS, 'server.key');
const CRT = path.join(CERTS, 'server.crt');
const HTTPS_PORT = Number(process.env.HTTPS_PORT) || 8443;
const HTTP_PORT = Number(process.env.HTTP_PORT) || 8080;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/plain; charset=utf-8',
};

const openssl = (...args) => execFileSync('openssl', args, { stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8' });

function lanIps() {
  const ips = [];
  for (const addrs of Object.values(networkInterfaces())) {
    for (const a of addrs ?? []) if (a.family === 'IPv4' && !a.internal) ips.push(a.address);
  }
  return [...new Set(ips)].sort();
}

function localHostname() {
  try {
    const name = execFileSync('scutil', ['--get', 'LocalHostName'], { encoding: 'utf8' }).trim();
    return name ? `${name}.local` : null;
  } catch {
    return null; // not macOS
  }
}

// The DNS names and IPs a certificate covers, or null if it can't be read.
function certNames(file) {
  try {
    const out = openssl('x509', '-in', file, '-noout', '-ext', 'subjectAltName');
    const line = out.split('\n').slice(1).join(',');
    return new Set(line.split(',').filter((p) => p.includes(':')).map((p) => p.trim().split(':').slice(1).join(':')));
  } catch {
    return null;
  }
}

function ensureCerts(names, ips) {
  mkdirSync(CERTS, { recursive: true });
  if (!existsSync(CA_KEY) || !existsSync(CA_CRT)) {
    console.log('Making a local certificate authority...');
    openssl('req', '-x509', '-new', '-newkey', 'rsa:2048', '-nodes', '-sha256', '-days', '3650',
      '-keyout', CA_KEY, '-out', CA_CRT, '-subj', '/CN=Off-Run Dev CA',
      '-addext', 'basicConstraints=critical,CA:TRUE',
      '-addext', 'keyUsage=critical,keyCertSign,cRLSign');
    rmSync(KEY, { force: true }); // anything signed by an old authority is now useless
    rmSync(CRT, { force: true });
  }

  const wanted = [...names, ...ips];
  const have = existsSync(CRT) && existsSync(KEY) ? certNames(CRT) : null;
  if (have && wanted.every((n) => have.has(n))) return;

  console.log('Making a certificate for:', wanted.join(', '));
  const san = [...names.map((n) => `DNS:${n}`), ...ips.map((i) => `IP:${i}`)].join(',');
  const ext = path.join(CERTS, 'server.ext');
  writeFileSync(ext, [
    'basicConstraints=CA:FALSE',
    'keyUsage=critical,digitalSignature,keyEncipherment',
    'extendedKeyUsage=serverAuth',
    `subjectAltName=${san}`,
  ].join('\n') + '\n');
  const csr = path.join(CERTS, 'server.csr');
  openssl('req', '-new', '-newkey', 'rsa:2048', '-nodes', '-keyout', KEY, '-out', csr, '-subj', `/CN=${names[0]}`);
  // iOS rejects server certificates valid for more than 825 days.
  openssl('x509', '-req', '-in', csr, '-CA', CA_CRT, '-CAkey', CA_KEY, '-CAcreateserial',
    '-out', CRT, '-days', '825', '-sha256', '-extfile', ext);
  rmSync(csr);
}

// Static files with caching off, so the phone always gets the latest edit.
function serveGame(req, res) {
  let urlPath;
  try {
    urlPath = decodeURIComponent(new URL(req.url, 'https://x').pathname);
  } catch {
    res.writeHead(400).end();
    return;
  }
  let file = path.join(ROOT, urlPath);
  if (file !== ROOT && !file.startsWith(ROOT + path.sep)) {
    res.writeHead(403).end();
    return;
  }
  // Never serve the certificate keys or git internals.
  const rel = path.relative(ROOT, file).split(path.sep)[0];
  if (rel === '.certs' || rel === '.git') {
    res.writeHead(404).end();
    return;
  }
  try {
    if (statSync(file).isDirectory()) {
      if (!urlPath.endsWith('/')) {
        res.writeHead(301, { Location: urlPath + '/' }).end();
        return;
      }
      file = path.join(file, 'index.html');
    }
    const { size } = statSync(file);
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(file).toLowerCase()] ?? 'application/octet-stream',
      'Content-Length': size,
      'Cache-Control': 'no-store',
    });
    if (req.method === 'HEAD') res.end();
    else createReadStream(file).pipe(res);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain' }).end('Not found');
  }
}

function setupPage(httpsUrls) {
  const links = httpsUrls.map((u) => `<li><a href="${u}">${u}</a></li>`).join('');
  return `<!DOCTYPE html><meta name="viewport" content="width=device-width">
<title>Off-Run dev setup</title>
<body style="font:17px -apple-system,sans-serif;max-width:36em;margin:1.5em auto;padding:0 1em">
<h1>Off-Run on this phone</h1>
<p><b>One-time setup</b></p>
<ol>
<li><a href="/ca.crt">Download the certificate</a> and tap <i>Allow</i>.</li>
<li>Settings &gt; General &gt; VPN &amp; Device Management &gt; <i>Off-Run Dev CA</i> &gt; Install.</li>
<li>Settings &gt; General &gt; About &gt; Certificate Trust Settings &gt; turn on <i>Off-Run Dev CA</i>.</li>
</ol>
<p><b>Then play:</b></p><ul>${links}</ul>
</body>`;
}

// Resolves once the server is listening; exits with a plain message if the port is taken.
function listen(server, port) {
  return new Promise((resolve) => {
    server.once('error', (e) => {
      if (e.code === 'EADDRINUSE') {
        console.error(`Port ${port} is already in use, probably by another copy of this server.`);
        console.error(`Stop it, or see what has it with: lsof -nP -iTCP:${port} -sTCP:LISTEN`);
      } else {
        console.error(e.message);
      }
      process.exit(1);
    });
    server.listen(port, '0.0.0.0', resolve);
  });
}

async function main() {
  const ips = lanIps();
  const host = localHostname();
  const names = [host, 'localhost'].filter(Boolean);
  try {
    ensureCerts(names, [...ips, '127.0.0.1']);
  } catch (e) {
    console.error('openssl failed:\n' + (e.stderr || e.message));
    process.exit(1);
  }

  const gameServer = https.createServer({ key: readFileSync(KEY), cert: readFileSync(CRT) }, serveGame);

  const httpsUrls = [...ips, ...(host ? [host] : [])].map((h) => `https://${h}:${HTTPS_PORT}/`);
  const page = setupPage(httpsUrls);
  const ca = readFileSync(CA_CRT);
  const setupServer = http.createServer((req, res) => {
    if (req.url.split('?')[0] === '/ca.crt') {
      res.writeHead(200, { 'Content-Type': 'application/x-x509-ca-cert', 'Content-Length': ca.length }).end(ca);
    } else {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(page);
    }
  });

  await listen(gameServer, HTTPS_PORT);
  await listen(setupServer, HTTP_PORT);

  console.log('\nPlay on the phone (same Wi-Fi):');
  for (const u of httpsUrls) console.log('  ', u);
  console.log('\nFirst time on a phone? Open this and follow the steps:');
  for (const h of ips) console.log(`   http://${h}:${HTTP_PORT}/`);
  console.log('\nCtrl+C to stop.');
}

main();
