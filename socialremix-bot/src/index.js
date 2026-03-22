import 'dotenv/config';
import { Client, Collection, GatewayIntentBits, Events } from 'discord.js';
import { validateConfig, config } from './utils/config.js';

// Validate env vars before anything else
validateConfig();

// Load commands
import roast from './commands/roast.js';
import versus from './commands/versus.js';
import wrapped from './commands/wrapped.js';
import help from './commands/help.js';

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.MessageContent,
  ],
});

client.commands = new Collection();
for (const cmd of [roast, versus, wrapped, help]) {
  client.commands.set(cmd.data.name, cmd);
}

// Per-user cooldown (30s)
const cooldowns = new Map();
const COOLDOWN_MS = 30000;

client.on(Events.InteractionCreate, async interaction => {
  if (interaction.isAutocomplete()) {
    const cmd = client.commands.get(interaction.commandName);
    if (cmd?.autocomplete) await cmd.autocomplete(interaction).catch(console.error);
    return;
  }

  if (!interaction.isChatInputCommand()) return;

  const cmd = client.commands.get(interaction.commandName);
  if (!cmd) return;

  // Skip cooldown for /help
  if (cmd.data.name !== 'help') {
    const key = `${interaction.user.id}`;
    const last = cooldowns.get(key) ?? 0;
    const remaining = COOLDOWN_MS - (Date.now() - last);
    if (remaining > 0) {
      await interaction.reply({
        content: `⏳ Slow down! Wait ${Math.ceil(remaining / 1000)}s before using another command.`,
        ephemeral: true,
      });
      return;
    }
    cooldowns.set(key, Date.now());
  }

  await cmd.execute(interaction).catch(async err => {
    console.error(`Error in /${cmd.data.name}:`, err);
    const payload = { content: '❌ An unexpected error occurred.', ephemeral: true };
    if (interaction.deferred || interaction.replied) {
      await interaction.followUp(payload).catch(() => {});
    } else {
      await interaction.reply(payload).catch(() => {});
    }
  });
});

client.once(Events.ClientReady, c => {
  console.log(`✅ Cauldron online as ${c.user.tag}`);
});

client.login(config.discord.token);
