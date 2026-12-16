#!/usr/bin/env node
// Baut die öffentliche Website nach _site/ und setzt die Impressum-Daten
// aus den Repository-Secrets ein. Secret-Werte werden nie ausgegeben.

import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, '_site');

// Nur diese Dateien und Ordner werden veröffentlicht.
const PUBLIC_PATHS = [
  'index.html',
  'datenschutz.html',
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
