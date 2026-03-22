import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { generateProfile as geminiGenerateProfile } from './gemini.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const profiles = JSON.parse(
  readFileSync(join(__dirname, '../../data/profiles.json'), 'utf-8')
);

function normalize(handle) {
  return handle.replace(/^@/, '').toLowerCase().trim();
}

export function getProfile(handle) {
  const key = normalize(handle);
  return profiles.find(p => p.handle === key) ?? null;
}

export async function getOrGenerateProfile(handle) {
  const existing = getProfile(handle);
  if (existing) return existing;
  return await geminiGenerateProfile(normalize(handle));
}

export function getRandomProfile() {
  return profiles[Math.floor(Math.random() * profiles.length)];
}

export function listHandles() {
  return profiles.map(p => p.handle);
}
