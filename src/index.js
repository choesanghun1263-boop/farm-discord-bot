import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadConfig } from './config.js';
import { startApi } from './api.js';
import { startBot } from './bot.js';
import { MemberStore } from './storage/memberStore.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

async function main() {
  const config = loadConfig();
  const store = new MemberStore(path.join(rootDir, 'data', 'members.json'));
  await store.init();

  await Promise.all([
    startApi({ config, store }),
    startBot({ config, store })
  ]);
}

main().catch((error) => {
  console.error('Application failed to start:', error);
  process.exitCode = 1;
});
