import { SlashCommandBuilder } from 'discord.js';
import { getOrGenerateProfile } from '../services/profiles.js';
import { generateRoast } from '../services/gemini.js';
import { generateImage } from '../services/magichour.js';
import { roastEmbed, errorEmbed } from '../utils/embeds.js';

export default {
  data: new SlashCommandBuilder()
    .setName('roast')
    .setDescription('Get a brutal AI roast of a social media profile')
    .addStringOption(opt =>
      opt.setName('handle')
        .setDescription('Twitter/X or Instagram handle (e.g. techbro_kyle)')
        .setRequired(true)
        .setAutocomplete(true)
    ),

  async autocomplete(interaction) {
    const { listHandles } = await import('../services/profiles.js');
    const focused = interaction.options.getFocused().toLowerCase();
    const choices = listHandles()
      .filter(h => h.includes(focused))
      .slice(0, 25)
      .map(h => ({ name: h, value: h }));
    await interaction.respond(choices);
  },

  async execute(interaction) {
    const handle = interaction.options.getString('handle');
    await interaction.deferReply();

    try {
      await interaction.editReply({ content: `⏳ Loading profile for **@${handle}**...` });
      const profile = await getOrGenerateProfile(handle);

      await interaction.editReply({ content: `🤖 Generating roast...` });
      const roast = await generateRoast(profile);

      let imageUrl = null;
      try {
        await interaction.editReply({ content: `🎨 Generating AI portrait...` });
        imageUrl = await generateImage(roast.imagePrompt, `roast-${handle}`);
      } catch (err) {
        console.warn('Image generation failed, using text-only fallback:', err.message);
      }

      const embed = roastEmbed({ profile, roast, imageUrl });
      await interaction.editReply({ content: null, embeds: [embed] });
    } catch (err) {
      console.error('/roast error:', err);
      await interaction.editReply({ content: null, embeds: [errorEmbed(`Failed to roast @${handle}: ${err.message}`)] });
    }
  },
};
