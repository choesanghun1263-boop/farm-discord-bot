import { Client, GatewayIntentBits } from 'discord.js';
import { createInteractionHandler } from './commands/handlers.js';

export async function startBot({ config, store }) {
  const client = new Client({
    intents: [GatewayIntentBits.Guilds]
  });

  client.once('ready', (readyClient) => {
    console.log(`Discord bot logged in as ${readyClient.user.tag}.`);
  });

  client.on('interactionCreate', createInteractionHandler({
    store,
    adminRoleId: config.adminRoleId
  }));

  client.on('error', (error) => {
    console.error('Discord client error:', error);
  });

  await client.login(config.discordToken);
  return client;
}
