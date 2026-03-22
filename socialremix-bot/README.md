# SocialRemix Bot

A Discord bot that generates AI-remixed content from social media profiles. Three commands, powered by Gemini (text) and Magic Hour (images).

| Command | What it does |
|---------|-------------|
| `/roast [handle]` | Brutal AI roast card with AI portrait |
| `/versus [handle1] [handle2]` | Head-to-head battle + 60s reaction vote |
| `/wrapped [handle]` | Spotify-Wrapped-style 5-slide reveal |

Any handle works — unknown handles auto-generate a fake profile so the demo never breaks.

---

## Setup

### 1. Prerequisites

- Node.js 20+
- A Discord application with bot token ([discord.dev](https://discord.com/developers/applications))
- Magic Hour API key ([magichour.ai](https://magichour.ai))
- Google Gemini API key ([aistudio.google.com](https://aistudio.google.com))

### 2. Install

```bash
cd socialremix-bot
npm install
```

### 3. Configure

Copy `.env.example` to `.env` and fill in your keys:

```env
DISCORD_TOKEN=your_discord_bot_token
DISCORD_CLIENT_ID=your_discord_client_id
DISCORD_GUILD_ID=your_test_server_id   # required for instant command registration
MAGIC_HOUR_API_KEY=your_magic_hour_key
GEMINI_API_KEY=your_gemini_key
```

**Discord bot setup checklist:**
- [ ] Create application at discord.com/developers
- [ ] Add a Bot, copy token → `DISCORD_TOKEN`
- [ ] Copy Application ID → `DISCORD_CLIENT_ID`
- [ ] Enable **Server Members Intent**, **Message Content Intent**, **Server Messages Intent**
- [ ] Invite bot with scopes: `bot` + `applications.commands`, permissions: `Send Messages`, `Add Reactions`, `Embed Links`, `Read Message History`
- [ ] Copy your test server ID → `DISCORD_GUILD_ID`

### 4. Register slash commands

```bash
npm run deploy
```

Commands register instantly to your guild (no waiting).

### 5. Start the bot

```bash
npm start
```

---

## Usage

```
/roast techbro_kyle
/versus gym_rat_mike astrology_jade
/wrapped main_character_liv
/roast some_unknown_handle   ← AI generates a fake profile on the fly
```

Type `/help` in Discord to see all commands and example handles.

---

## Project Structure

```
src/
├── index.js                 # Bot entry, slash command routing, cooldowns
├── deploy-commands.js       # Register slash commands to Discord
├── commands/
│   ├── roast.js
│   ├── versus.js
│   ├── wrapped.js
│   └── help.js
├── services/
│   ├── profiles.js          # Load/query mock profiles, fallback to Gemini
│   ├── gemini.js            # All text generation (roast, versus, wrapped, profiles)
│   └── magichour.js         # Image generation via Magic Hour SDK
└── utils/
    ├── embeds.js            # Discord embed builders
    └── config.js            # Env vars, validation

data/profiles.json           # 10 pre-built mock profiles
```

---

## Tech Stack

- **Runtime**: Node.js 20+ (ES modules)
- **Discord**: discord.js v14
- **Text AI**: Google Gemini 2.0 Flash
- **Image AI**: Magic Hour (flux-schnell, 5 credits/image)
- **Profiles**: Local JSON mock database
