import { GoogleGenerativeAI } from '@google/generative-ai';
import { config } from '../utils/config.js';

const genAI = new GoogleGenerativeAI(config.gemini.apiKey);

const jsonModel = genAI.getGenerativeModel({
  model: 'gemini-2.0-flash',
  generationConfig: { responseMimeType: 'application/json' },
});

function parseJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    // Strip markdown code fences if present
    const match = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (match) return JSON.parse(match[1]);
    throw new Error('Failed to parse Gemini JSON response');
  }
}

export async function generateRoast(profile) {
  const prompt = `You are a savage but funny roast comedian. Analyze this social media profile and write a roast.

Profile:
- Handle: @${profile.handle}
- Display Name: ${profile.displayName}
- Platform: ${profile.platform}
- Bio: ${profile.bio}
- Followers: ${profile.followerCount} | Following: ${profile.followingCount}
- Recent posts: ${(profile.recentPosts ?? []).join(' | ')}

Return JSON with exactly this shape:
{
  "title": "The Delulu Founder",
  "roastText": "your 2-3 sentence roast here",
  "stats": [
    { "label": "Cringe Level", "value": "9000/10" },
    { "label": "Main Character Energy", "value": "86%" },
    { "label": "Therapy Sessions Needed", "value": "∞" }
  ],
  "imagePrompt": "your image prompt here"
}

For imagePrompt: write a diffusion model prompt using comma-separated keywords only (no sentences). Keep it fully safe and family-friendly — no violence, nudity, or explicit content. CRITICAL: never use real person names, celebrity names, or brand names — describe them by archetype/personality instead (e.g. "eccentric tech billionaire" not "Elon Musk"). Include: subject description, art style (e.g. digital caricature, vibrant illustration, comic book art), color palette, lighting (e.g. dramatic rim lighting, neon glow), mood. Example format: "overconfident tech bro in a tiny office, digital caricature, warm orange tones, dramatic spotlight, smug expression, highly detailed, sharp focus"

Make stats funny and specific to this person. Include 3-4 stats.`;

  const result = await jsonModel.generateContent(prompt);
  return parseJson(result.response.text());
}

export async function generateVersus(profile1, profile2) {
  const prompt = `You are a hype man for an epic social media battle. Compare these two profiles.

Profile 1:
- Handle: @${profile1.handle} | Name: ${profile1.displayName}
- Bio: ${profile1.bio}
- Followers: ${profile1.followerCount}
- Posts: ${(profile1.recentPosts ?? []).join(' | ')}

Profile 2:
- Handle: @${profile2.handle} | Name: ${profile2.displayName}
- Bio: ${profile2.bio}
- Followers: ${profile2.followerCount}
- Posts: ${(profile2.recentPosts ?? []).join(' | ')}

Return JSON with exactly this shape:
{
  "fighter1": {
    "title": "epic fighter title for profile 1",
    "stats": [
      { "label": "Clout", "value": "67%" },
      { "label": "Delusion", "value": "94%" }
    ],
    "imagePrompt": "image prompt for fighter 1"
  },
  "fighter2": {
    "title": "epic fighter title for profile 2",
    "stats": [
      { "label": "Clout", "value": "45%" },
      { "label": "Delusion", "value": "12%" }
    ],
    "imagePrompt": "image prompt for fighter 2"
  },
  "verdict": "one sentence declaring the winner and why (funny and specific)",
  "winner": 1
}

Include 3 stats per fighter. Make them funny and specific. winner is 1 or 2.

For imagePrompt: comma-separated keywords only (no sentences). Fully safe and family-friendly. CRITICAL: never use real person names, celebrity names, or brand names — describe them by their archetype/personality instead (e.g. "eccentric tech billionaire" not "Elon Musk", "fast food mascot with red hair" not "Wendy's"). Include subject description, art style (e.g. digital caricature, comic book art), color palette, lighting, mood. Example: "overconfident tech bro, digital caricature, warm orange tones, dramatic spotlight, smug expression, highly detailed"`;

  const result = await jsonModel.generateContent(prompt);
  return parseJson(result.response.text());
}

export async function generateWrapped(profile) {
  const prompt = `You are creating a Spotify Wrapped-style year-in-review for a social media profile.

Profile:
- Handle: @${profile.handle}
- Display Name: ${profile.displayName}
- Platform: ${profile.platform}
- Bio: ${profile.bio}
- Followers: ${profile.followerCount} | Following: ${profile.followingCount}
- Posts: ${(profile.recentPosts ?? []).join(' | ')}

Return JSON with exactly this shape:
{
  "slides": [
    { "title": "slide title", "description": "2-3 sentence dramatic description", "emoji": "🎭" },
    { "title": "slide title", "description": "2-3 sentence dramatic description", "emoji": "📊" },
    { "title": "slide title", "description": "2-3 sentence dramatic description", "emoji": "🏆" },
    { "title": "slide title", "description": "2-3 sentence dramatic description", "emoji": "💀" },
    { "title": "slide title", "description": "2-3 sentence dramatic description", "emoji": "✨" }
  ],
  "imagePrompt": "your album cover image prompt here"
}

For imagePrompt: comma-separated keywords only (no sentences). CRITICAL: never use real person names, celebrity names, or brand names — describe by archetype/personality instead. Album cover art style (e.g. bold graphic design, psychedelic illustration, neon pop art), color palette matching their personality, mood, subject essence, highly detailed, vivid colors. Example: "cottagecore aesthetic album cover, soft watercolor illustration, earthy greens and mushroom browns, dried flowers border, whimsical folk art, highly detailed"

Make slides feel like Spotify Wrapped: dramatic stats, fake milestones, personality analysis, brutally accurate. Each slide should have a different theme (personality, peak moments, cringe moments, impact, final verdict).`;

  const result = await jsonModel.generateContent(prompt);
  return parseJson(result.response.text());
}

export async function generateProfile(handle) {
  const prompt = `Invent a plausible, funny fake social media profile for the handle "@${handle}".
Base the personality on what the username suggests.

Return JSON with exactly this shape:
{
  "handle": "${handle}",
  "platform": "twitter",
  "displayName": "display name here",
  "bio": "bio here",
  "profileImageUrl": null,
  "followerCount": 1234,
  "followingCount": 567,
  "recentPosts": ["post 1", "post 2", "post 3", "post 4", "post 5"],
  "joinDate": "2020-01-15",
  "verified": false
}

Make it entertaining and specific to what the handle implies.`;

  const result = await jsonModel.generateContent(prompt);
  return parseJson(result.response.text());
}
