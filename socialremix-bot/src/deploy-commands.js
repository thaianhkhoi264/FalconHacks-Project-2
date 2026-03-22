import 'dotenv/config';
import { REST, Routes } from 'discord.js';

import roast from './commands/roast.js';
import versus from './commands/versus.js';
import wrapped from './commands/wrapped.js';
import help from './commands/help.js';

const commands = [roast, versus, wrapped, help].map(c => c.data.toJSON());

const rest = new REST().setToken(process.env.DISCORD_TOKEN);

const clientId = process.env.DISCORD_CLIENT_ID;
const guildId = process.env.DISCORD_GUILD_ID;

if (!clientId || !process.env.DISCORD_TOKEN) {
  console.error('Missing DISCORD_TOKEN or DISCORD_CLIENT_ID in .env');
  process.exit(1);
}

try {
  console.log(`Registering ${commands.length} slash commands...`);

  if (guildId) {
    // Guild-specific: instant propagation
    await rest.put(Routes.applicationGuildCommands(clientId, guildId), { body: commands });
    console.log(`✅ Commands registered to guild ${guildId} (instant)`);
  } else {
    // Global: takes up to 1 hour
    await rest.put(Routes.applicationCommands(clientId), { body: commands });
    console.log('✅ Commands registered globally (up to 1hr to propagate)');
  }
} catch (err) {
  console.error('Failed to register commands:', err);
  process.exit(1);
}
