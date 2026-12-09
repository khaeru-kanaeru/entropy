import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

function loadLocalEnvFile(envFilePath) {
  if (!fs.existsSync(envFilePath)) return;
  const content = fs.readFileSync(envFilePath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (key && !(key in process.env)) {
      process.env[key] = value;
    }
  }
}

loadLocalEnvFile(path.join(ROOT_DIR, '.env'));

const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY || '',
  authDomain: process.env.FIREBASE_AUTH_DOMAIN || '',
  projectId: process.env.FIREBASE_PROJECT_ID || '',
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || '',
  appId: process.env.FIREBASE_APP_ID || '',
};

const firebaseConfigScript = `window.__FIREBASE_CONFIG__ = ${JSON.stringify(firebaseConfig)};\n`;

fs.rmSync(DIST_DIR, { recursive: true, force: true });
fs.mkdirSync(DIST_DIR, { recursive: true });

// Write generated firebase-config.js to dist/
fs.writeFileSync(path.join(DIST_DIR, 'firebase-config.js'), firebaseConfigScript, 'utf8');

// Copy static frontend files into dist/
const filesToCopy = ['index.html'];
const dirsToCopy = ['css', 'js', 'public', 'assets'];

for (const file of filesToCopy) {
  const src = path.join(ROOT_DIR, file);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(DIST_DIR, file));
  }
}

for (const dir of dirsToCopy) {
  const src = path.join(ROOT_DIR, dir);
  if (fs.existsSync(src)) {
    fs.cpSync(src, path.join(DIST_DIR, dir), { recursive: true });
  }
}

const isConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
console.log(
  `[build-static] Built dist/ (${isConfigured ? `Firebase project: ${firebaseConfig.projectId}` : 'Local mode: FIREBASE_* env vars not set'})`
);
