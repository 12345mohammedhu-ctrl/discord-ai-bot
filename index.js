require('dotenv').config();
const { Client, Collection, GatewayIntentBits, Partials } = require('discord.js');
const fs = require('node:fs');
const path = require('node:path');

function loadModules(directory, label) {
  if (!fs.existsSync(directory)) {
    console.warn(`${label} directory is missing; nothing was loaded.`);
    return [];
  }
  return fs.readdirSync(directory).filter(file => file.endsWith('.js')).sort();
}

const token = process.env.DISCORD_TOKEN?.trim();
if (!token) {
  console.error('DISCORD_TOKEN is missing. Add your bot token to the local .env file (copy .env.example). The token value will not be displayed.');
  process.exit(1);
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers
  ],
  partials: [Partials.Channel, Partials.Message, Partials.GuildMember]
});
client.commands = new Collection();

for (const file of loadModules(path.join(__dirname, 'commands'), 'Commands')) {
  try {
    const command = require(path.join(__dirname, 'commands', file));
    if (!command.data?.name || typeof command.execute !== 'function') {
      console.warn(`Skipping invalid command module: ${file}`);
      continue;
    }
    client.commands.set(command.data.name, command);
  } catch (error) {
    console.error(`Could not load command module ${file}:`, error.message);
  }
}

for (const file of loadModules(path.join(__dirname, 'events'), 'Events')) {
  try {
    const event = require(path.join(__dirname, 'events', file));
    if (!event.name || typeof event.execute !== 'function') {
      console.warn(`Skipping invalid event module: ${file}`);
      continue;
    }
    const handler = (...args) => Promise.resolve(event.execute(...args)).catch(error => {
      console.error(`Event ${event.name} failed:`, error.message);
    });
    if (event.once) client.once(event.name, handler);
    else client.on(event.name, handler);
  } catch (error) {
    console.error(`Could not load event module ${file}:`, error.message);
  }
}

client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;
  const command = client.commands.get(interaction.commandName);
  if (!command) return;
  try {
    await command.execute(interaction);
  } catch (error) {
    console.error(`Command /${interaction.commandName} failed:`, error.message);
    const payload = { content: 'That command hit an error. Please try again later.', ephemeral: true };
    if (interaction.replied || interaction.deferred) await interaction.followUp(payload).catch(() => {});
    else await interaction.reply(payload).catch(() => {});
  }
});

client.login(token).catch(error => {
  console.error('Discord login failed. Verify the bot token and network connectivity; token values are never logged.');
  console.error(error.message);
  process.exitCode = 1;
});
