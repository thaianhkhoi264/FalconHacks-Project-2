import 'dotenv/config';

export const config = {
  discord: {
    token: process.env.DISCORD_TOKEN,
    clientId: process.env.DISCORD_CLIENT_ID,
    guildId: process.env.DISCORD_GUILD_ID,
  },
  magicHour: {
    apiKey: process.env.MAGIC_HOUR_API_KEY,
  },
  gemini: {
    apiKey: process.env.GEMINI_API_KEY,
  },
};

export function validateConfig() {
  const required = ['DISCORD_TOKEN', 'DISCORD_CLIENT_ID', 'MAGIC_HOUR_API_KEY', 'GEMINI_API_KEY'];
  const missing = required.filter(k => !process.env[k]);
  if (missing.length) {
    throw new Error(`Missing required env vars: ${missing.join(', ')}`);
  }
}
