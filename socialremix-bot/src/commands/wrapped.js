import { SlashCommandBuilder } from 'discord.js';
import { getOrGenerateProfile } from '../services/profiles.js';
import { generateWrapped } from '../services/gemini.js';
import { generateImage } from '../services/magichour.js';
import { wrappedSlideEmbed, wrappedFinalEmbed, errorEmbed, COLORS } from '../utils/embeds.js';

const SLIDE_DELAY_MS = 2000;

export default {
  data: new SlashCommandBuilder()
    .setName('wrapped')
    .setDescription('Get your social media Wrapped — Spotify-style')
    .addStringOption(opt =>
      opt.setName('handle')
        .setDescription('Twitter/X or Instagram handle')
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
      await interaction.editReply({ content: `⏳ Preparing your Wrapped for **@${handle}**...` });
      const profile = await getOrGenerateProfile(handle);

      await interaction.editReply({ content: `🎁 Generating your Wrapped reveal...` });
      const wrapped = await generateWrapped(profile);

      // Generate hero image in parallel while we prepare slides
      const imagePromise = generateImage(wrapped.imagePrompt, `wrapped-${handle}`).catch(err => {
        console.warn('Wrapped image generation failed:', err.message);
        return null;
      });

      const allSlides = wrapped.slides ?? [];
      const slidesToSend = allSlides.slice(0, -1); // all but last
      const lastSlide = allSlides[allSlides.length - 1];

      await interaction.editReply({ content: `🎁 **${profile.displayName}'s Social Wrapped** is loading...` });

      for (let i = 0; i < slidesToSend.length; i++) {
        await sleep(SLIDE_DELAY_MS);
        const embed = wrappedSlideEmbed({
          slide: slidesToSend[i],
          index: i,
          total: allSlides.length,
          color: COLORS.wrapped[i % COLORS.wrapped.length],
        });
        await interaction.followUp({ embeds: [embed] });
      }

      // Wait for hero image then send final slide
      const imageUrl = await imagePromise;
      await sleep(SLIDE_DELAY_MS);
      const finalEmbed = wrappedFinalEmbed({ profile, lastSlide, imageUrl });
      await interaction.followUp({ embeds: [finalEmbed] });
    } catch (err) {
      console.error('/wrapped error:', err);
      await interaction.editReply({ content: null, embeds: [errorEmbed(`Failed to generate Wrapped for @${handle}: ${err.message}`)] });
    }
  },
};

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
