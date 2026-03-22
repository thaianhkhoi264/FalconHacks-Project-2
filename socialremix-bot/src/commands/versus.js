import { SlashCommandBuilder } from 'discord.js';
import { getOrGenerateProfile } from '../services/profiles.js';
import { generateVersus } from '../services/gemini.js';
import { generateImage } from '../services/magichour.js';
import { versusEmbed, errorEmbed } from '../utils/embeds.js';

export default {
  data: new SlashCommandBuilder()
    .setName('versus')
    .setDescription('Head-to-head battle between two social media profiles')
    .addStringOption(opt =>
      opt.setName('handle1')
        .setDescription('First challenger')
        .setRequired(true)
        .setAutocomplete(true)
    )
    .addStringOption(opt =>
      opt.setName('handle2')
        .setDescription('Second challenger')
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
    const h1 = interaction.options.getString('handle1');
    const h2 = interaction.options.getString('handle2');
    await interaction.deferReply();

    try {
      await interaction.editReply({ content: `⏳ Loading profiles for **@${h1}** vs **@${h2}**...` });
      const [profile1, profile2] = await Promise.all([
        getOrGenerateProfile(h1),
        getOrGenerateProfile(h2),
      ]);

      await interaction.editReply({ content: `🤖 Analyzing the matchup...` });
      const analysis = await generateVersus(profile1, profile2);

      await interaction.editReply({ content: `🎨 Generating fighter portraits...` });
      const [imageUrl1, imageUrl2] = await Promise.allSettled([
        generateImage(analysis.fighter1.imagePrompt, `versus-1-${h1}`),
        generateImage(analysis.fighter2.imagePrompt, `versus-2-${h2}`),
      ]).then(results => results.map(r => r.status === 'fulfilled' ? r.value : null));

      const embed = versusEmbed({ profile1, profile2, analysis, imageUrl1, imageUrl2 });
      await interaction.editReply({ content: null, embeds: [embed] });
    } catch (err) {
      console.error('/versus error:', err);
      await interaction.editReply({ content: null, embeds: [errorEmbed(`Failed to run battle: ${err.message}`)] });
    }
  },
};
