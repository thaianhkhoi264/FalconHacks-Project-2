import { EmbedBuilder } from 'discord.js';

export const COLORS = {
  roast: 0xFF4500,
  versus: 0x9B59B6,
  wrapped: [0xFF6B6B, 0xFF8E53, 0xFFD93D, 0x6BCB77, 0x4D96FF],
  error: 0xFF0000,
};

const FOOTER = { text: 'Powered by Magic Hour ✨ | Cauldron' };

export function roastEmbed({ profile, roast, imageUrl }) {
  const embed = new EmbedBuilder()
    .setColor(COLORS.roast)
    .setTitle(`🔥 ${roast.title}`)
    .setDescription(roast.roastText)
    .setFooter(FOOTER)
    .setTimestamp();

  if (imageUrl) embed.setImage(imageUrl);

  if (roast.stats?.length) {
    embed.addFields(
      roast.stats.map(s => ({ name: s.label, value: s.value, inline: true }))
    );
  }

  embed.addFields({ name: 'Profile', value: `@${profile.handle} on ${profile.platform}`, inline: false });
  return embed;
}

export function versusEmbed({ profile1, profile2, analysis, imageUrl1, imageUrl2 }) {
  const embed = new EmbedBuilder()
    .setColor(COLORS.versus)
    .setTitle(`⚔️ ${profile1.displayName} vs ${profile2.displayName}`)
    .setFooter(FOOTER)
    .setTimestamp();

  embed.addFields({ name: `🥊 ${analysis.fighter1.title}`, value: `@${profile1.handle}`, inline: true });
  embed.addFields({ name: '\u200B', value: '**VS**', inline: true });
  embed.addFields({ name: `🥊 ${analysis.fighter2.title}`, value: `@${profile2.handle}`, inline: true });

  analysis.fighter1.stats.forEach(s => embed.addFields({ name: s.label, value: s.value, inline: true }));
  embed.addFields({ name: '\u200B', value: '\u200B', inline: true });
  analysis.fighter2.stats.forEach(s => embed.addFields({ name: s.label, value: s.value, inline: true }));

  embed.addFields({ name: '🏆 AI Verdict', value: analysis.verdict, inline: false });

  if (imageUrl1) embed.setImage(imageUrl1);
  if (imageUrl2) embed.setThumbnail(imageUrl2);

  return embed;
}

export function wrappedSlideEmbed({ slide, index, total, color }) {
  return new EmbedBuilder()
    .setColor(color)
    .setTitle(`${slide.emoji} ${slide.title}`)
    .setDescription(slide.description)
    .setFooter({ text: `Slide ${index + 1}/${total} • ${FOOTER.text}` });
}

export function wrappedFinalEmbed({ profile, lastSlide, imageUrl }) {
  const embed = new EmbedBuilder()
    .setColor(COLORS.wrapped[4])
    .setTitle(`🎁 ${profile.displayName}'s Social Wrapped`)
    .setDescription(lastSlide.description)
    .setFooter(FOOTER)
    .setTimestamp();

  if (imageUrl) embed.setImage(imageUrl);
  return embed;
}

export function errorEmbed(message) {
  return new EmbedBuilder()
    .setColor(COLORS.error)
    .setTitle('Something went wrong')
    .setDescription(message)
    .setFooter(FOOTER);
}
