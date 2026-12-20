#!/usr/bin/env node
// Baut die öffentliche Website nach _site/ und setzt die Impressum-Daten
// aus den Repository-Secrets ein. Secret-Werte werden nie ausgegeben.
// Große Quellen (Startseite, Datenschutz, Bilder) liegen zerlegt unter src/ und werden hier
// zusammengesetzt; src/ selbst wird nicht veröffentlicht.

import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, '_site');

// Nur diese Dateien und Ordner werden veröffentlicht.
const PUBLIC_PATHS = [
  'impressum.html',
  '404.html',
  'robots.txt',
  'sitemap.xml',
  'site.webmanifest',
  '.nojekyll',
  '.well-known',
  'README.md',
  'LICENSE',
  'SECURITY.md',
  'assets'
];

const ASSEMBLED_PAGES = [
  { out: 'index.html', parts: 'src/pages/index', suffix: '.html' },
  { out: 'datenschutz.html', parts: 'src/pages/legal/datenschutz', suffix: '.txt' }
];

const IMAGES = [
  {
    out: 'assets/img/games/antwars.webp',
    chunks: 'src/images/antwars-poster.webp.b64',
    sha256: '11c29c9580cdad08290cd67770cdffd6443de6c356e5d4a7fa3bd5f8a425a878'
  },
  {
    out: 'assets/img/games/venus-sweepers.webp',
    chunks: 'src/images/venus-sweepers.webp.b64',
    sha256: '59d3de6efdb93be2e6ade702371d7659c05d79cb6c12d974019dfe4d140856db'
  },
  {
    out: 'assets/img/games/mine-the-asteroids.webp',
    chunks: 'src/images/mine-the-asteroids-poster.webp.b64',
    sha256: '32ca6abfe69b5d6e3261a129fe48169e5042e281f472389dc654aba83b425436'
  },
  {
    out: 'assets/img/games/steal-a-guy.webp',
    chunks: 'src/images/steal-a-guy.webp.b64',
    sha256: 'af6dcf82119ce8ac3f2752e5d41b1e090b959175ab0d4efe5a97294870c2c944'
  },
  {
    out: 'assets/img/og-image.jpg',
    chunks: 'src/images/og-image.jpg.b64',
    sha256: '2836d5e7ef70cf6fdf49571baf0ff63a210e09e0745dc238bd9e8cef6c7e3e42'
  }
];

const FIELDS = ['IMPRINT_NAME', 'IMPRINT_STREET', 'IMPRINT_CITY', 'IMPRINT_EMAIL'];

function fail(message) {
  console.error('Build abgebrochen: ' + message);
  process.exit(1);
}

function escapeHtml(value) {
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return value.replace(/[&<>"']/g, (char) => map[char]);
}

function readSecret(name) {
  const raw = process.env[name];
  if (typeof raw !== 'string' || raw.trim() === '') {
    fail(`Repository-Secret ${name} fehlt oder ist leer.`);
  }
  return raw.trim().replace(/\s+/g, ' ');
}

async function readTextParts(dir, suffix) {
  let entries;
  try {
    entries = await readdir(path.join(ROOT, dir), { withFileTypes: true });
  } catch {
    fail(`Quellordner fehlt: ${dir}`);
  }
  const names = entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(suffix))
    .map((entry) => entry.name)
    .sort();
  if (!names.length) fail(`Keine Quelldateien in ${dir}`);
  return Promise.all(names.map((name) => readFile(path.join(ROOT, dir, name), 'utf8')));
}

async function assemblePages() {
  for (const page of ASSEMBLED_PAGES) {
    const parts = await readTextParts(page.parts, page.suffix);
    await writeFile(path.join(OUT, page.out), parts.join(''), 'utf8');
  }
}

async function assembleImages() {
  for (const image of IMAGES) {
    const parts = await readTextParts(image.chunks, '.txt');
    const b64 = parts.join('').replace(/\s+/g, '');
    if (!b64 || !/^[A-Za-z0-9+/]+={0,2}$/.test(b64)) {
      fail(`Ungültige Bilddaten in ${image.chunks}`);
    }
    const data = Buffer.from(b64, 'base64');
    const digest = createHash('sha256').update(data).digest('hex');
    if (digest !== image.sha256) {
      fail(`Prüfsumme stimmt nicht für ${image.out}`);
    }
    const target = path.join(OUT, image.out);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, data);
  }
}

const values = {};
for (const field of FIELDS) {
  values[field] = readSecret(field);
}

if (!/^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(values.IMPRINT_EMAIL)) {
  fail('Repository-Secret IMPRINT_EMAIL enthält keine gültige E-Mail-Adresse.');
}

async function listHtmlFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...await listHtmlFiles(full));
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      files.push(full);
    }
  }
  return files;
}

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });

for (const relative of PUBLIC_PATHS) {
  try {
    await cp(path.join(ROOT, relative), path.join(OUT, relative), { recursive: true });
  } catch {
    fail(`Öffentliche Datei oder Ordner fehlt: ${relative}`);
  }
}

await assemblePages();
await assembleImages();

const tokens = Object.fromEntries(
  FIELDS.map((field) => [`{{${field}}}`, escapeHtml(values[field])])
);
const counts = Object.fromEntries(FIELDS.map((field) => [field, 0]));

const htmlFiles = await listHtmlFiles(OUT);
for (const file of htmlFiles) {
  let html = await readFile(file, 'utf8');
  for (const [token, replacement] of Object.entries(tokens)) {
    const parts = html.split(token);
    if (parts.length > 1) {
      counts[token.slice(2, -2)] += parts.length - 1;
      html = parts.join(replacement);
    }
  }
  if (html.includes('{{IMPRINT_')) {
    fail(`Nicht ersetzter Platzhalter in ${path.relative(ROOT, file)}.`);
  }
  await writeFile(file, html, 'utf8');
}

for (const field of FIELDS) {
  if (counts[field] === 0) {
    fail(`Platzhalter {{${field}}} wurde in keiner HTML-Datei gefunden.`);
  }
}

const imprintHtml = await readFile(path.join(OUT, 'impressum.html'), 'utf8');
for (const field of FIELDS) {
  if (!imprintHtml.includes(escapeHtml(values[field]))) {
    fail(`Impressum enthält keinen Wert für ${field}.`);
  }
}

const replacedTotal = Object.values(counts).reduce((sum, count) => sum + count, 0);
console.log(`Website gebaut: ${htmlFiles.length} HTML-Seiten, ${replacedTotal} Platzhalter ersetzt.`);
