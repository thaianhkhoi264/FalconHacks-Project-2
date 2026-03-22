import { Client } from 'magic-hour';
import { config } from '../utils/config.js';

const client = new Client({ token: config.magicHour.apiKey });

export async function generateImage(prompt, name = 'socialremix') {
  console.log(`[MagicHour] image prompt: ${prompt}`);
  const res = await client.v1.aiImageGenerator.generate(
    {
      imageCount: 1,
      model: 'seedream',
      aspectRatio: '1:1',
      name,
      style: { prompt, tool: 'ai-art-generator' },
    },
    { waitForCompletion: true, downloadOutputs: false }
  );

  const url = res.downloads?.[0]?.url ?? null;
  if (!url) throw new Error('Magic Hour returned no download URL');
  return url;
}
