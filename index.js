require('dotenv').config();
const { Client, Collection, GatewayIntentBits, Partials } = require('discord.js');
const fs = require('node:fs');
const path = require('node:path');

process.on('unhandledRejection', reason => console.error('Unhandled promise rejection:', reason));
process.on('uncaughtException', error => console.error('Uncaught exception:', error));

const token = process.env.DISCORD_TOKEN?.trim();
if (!token) {
  console.error('DISCORD_TOKEN is missing. Add your bot token to the local .env file (copy .env.example); the token value will not be displayed.');
  process.exitCode = 1;
} else {
  const client = new Client({
    intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent, GatewayIntentBits.GuildMembers],
    partials: [Partials.Channel, Partials.Message, Partials.GuildMember]
  });
  client.commands = new Collection();
  const commandsPath = path.join(__dirname, 'commands');
  for (const file of fs.readdirSync(commandsPath).filter(name => name.endsWith('.js'))) {
    const command = require(path.join(commandsPath, file));
    if (command.data && command.execute) client.commands.set(command.data.name, command);
    else console.warn(`Skipping invalid command module: ${file}`);
  }
  const eventsPath = path.join(__dirname, 'events');
  for (const file of fs.readdirSync(eventsPath).filter(name => name.endsWith('.js'))) {
    const event = require(path.join(eventsPath, file));
    const handler = (...args) => event.execute(...args);
    if (event.once) client.once(event.name, handler);
    else client.on(event.name, handler);
  }
  client.on('interactionCreate', async interaction => {
    if (!interaction.isChatInputCommand()) return;
    const command = client.commands.get(interaction.commandName);
    if (!command) return;
    try { await command.execute(interaction); }
    catch (error) {
      console.error(`Command /${interaction.commandName} failed:`, error);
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
}
