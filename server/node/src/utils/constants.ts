import path from 'path';
import fs from 'fs-extra';
import os from 'os';

export const PROJECT_ROOT = path.resolve(__dirname, '..', '..');

export const LOG_DIR = path.join(PROJECT_ROOT, 'log');
export const OUTPUT_DIR = path.join(PROJECT_ROOT, 'output');
export const TEMP_DIR = path.join(os.tmpdir(), 'bili2mind');

export function ensureDirectories(): void {
  fs.ensureDirSync(LOG_DIR);
  fs.ensureDirSync(OUTPUT_DIR);
  fs.ensureDirSync(TEMP_DIR);
}

try {
  ensureDirectories();
} catch {
  // Ignore errors during directory creation (e.g., in test environments)
}
