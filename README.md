# discord-ai-bot

A modular Discord bot with Egyptian Arabic AI chat, leveling, moderation, server settings, slash commands, and quick prefix commands.

## Requirements

- Node.js 18.17 or newer
- A Discord application and bot, with the **Server Members Intent** and **Message Content Intent** enabled in the Discord Developer Portal
- A Groq-compatible OpenAI chat-completions API key

## Setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env` and set `DISCORD_TOKEN` and `DISCORD_CLIENT_ID`.
3. Set `AI_API_KEYS` to one or more comma-separated API keys. `AI_API_KEY` is supported as a single-key fallback. Never commit `.env` or real credentials.
4. Invite the bot with the required server permissions for moderation, role assignment, reading/sending messages, and managing messages.
5. Run `npm run deploy-commands` to publish slash commands, then run `npm start`.

Slash commands are also registered automatically when the bot starts if `DISCORD_CLIENT_ID` is set. Prefix quick commands `!ping` and `!help` are available; change `BOT_PREFIX` in `.env` to customize the prefix. AI replies work in the configured AI channel, when mentioned, or when replying to the bot.

SQLite data is created under `data/bot.sqlite` and is ignored by Git. Configure AI channel, welcome channel, autorole, and moderation log channel with the corresponding slash commands. The bot needs its highest role above roles it should assign or moderate.
