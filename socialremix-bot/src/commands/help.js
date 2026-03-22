import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';

export default {
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('Show all Cauldron commands'),

  async execute(interaction) {
    const embed = new EmbedBuilder()
      .setColor(0x5865F2)
      .setTitle('🎭 Cauldron — Commands')
      .addFields(
        {
          name: '🔥 /roast [handle]',
          value: 'Get a brutal AI roast of any profile. Try `/roast techbro_kyle`',
        },
        {
          name: '⚔️ /versus [handle1] [handle2]',
          value: 'Head-to-head battle with voting. Try `/versus gym_rat_mike astrology_jade`',
        },
        {
          name: '🎁 /wrapped [handle]',
          value: 'Spotify-Wrapped-style reveal. Try `/wrapped main_character_liv`',
        },
        {
          name: '💡 Available handles',
          value: '`techbro_kyle` `cottagecore_emma` `gym_rat_mike` `astrology_jade` `reply_guy_dan` `dog_mom_sarah` `startup_founder_alex` `main_character_liv` `boomer_uncle_rick` `anime_arc_kai`\n\n_Or type any handle — the AI will invent one!_',
        }
      )
      .setFooter({ text: 'Powered by Magic Hour ✨ | Cauldron' });

    await interaction.reply({ embeds: [embed] });
  },
};
