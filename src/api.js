import express from 'express';
import { validateMinecraftName } from './validation.js';

export function createApi({ config, store }) {
  const app = express();

  app.get('/api/health', (req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/check', (req, res) => {
    const apiKey = req.header('X-Api-Key');

    if (apiKey !== config.apiKey) {
      res.status(401).json({
        ok: false,
        error: 'Invalid API key.'
      });
      return;
    }

    const player = req.query.player;

    if (typeof player !== 'string' || player.trim() === '') {
      res.status(400).json({
        ok: false,
        error: 'Query parameter "player" is required.'
      });
      return;
    }

    const validationError = validateMinecraftName(player);
    if (validationError) {
      res.status(400).json({
        ok: false,
        error: validationError
      });
      return;
    }

    const member = store.get(player);
    const allowed = Boolean(member?.enabled);

    res.json({
      ok: true,
      allowed,
      minecraftName: member?.minecraftName ?? player
    });
  });

  app.use((req, res) => {
    res.status(404).json({
      ok: false,
      error: 'Not found.'
    });
  });

  app.use((error, req, res, next) => {
    console.error('API request failed:', error);
    res.status(500).json({
      ok: false,
      error: 'Internal server error.'
    });
  });

  return app;
}

export async function startApi({ config, store }) {
  const app = createApi({ config, store });

  return new Promise((resolve, reject) => {
    const server = app.listen(config.apiPort, () => {
      console.log(`API server listening on port ${config.apiPort}.`);
      resolve(server);
    });

    server.on('error', reject);
  });
}
