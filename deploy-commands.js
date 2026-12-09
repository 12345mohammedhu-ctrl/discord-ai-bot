require('dotenv').config();
const { REST, Routes } = require('discord.js');
const fs = require('node:fs');
const path = require('node:path');

async function deploy() {
  const token = process.env.DISCORD_TOKEN?.trim();
  const clientId = process.env.DISCORD_CLIENT_ID?.trim();
  if (!token) throw new Error('DISCORD_TOKEN is missing. Add your bot token to the local .env file; the token value will not be displayed.');
  if (!clientId) throw new Error('DISCORD_CLIENT_ID is missing. Add your Discord application ID to the local .env file.');

  const commandsDir = path.join(__dirname, 'commands');
  const commands = fs.readdirSync(commandsDir).filter(file => file.endsWith('.js')).map(file => require(path.join(commandsDir, file)).data.toJSON());
  const rest = new REST({ version: '10' }).setToken(token);
  await rest.put(Routes.applicationCommands(clientId), { body: commands });
  console.log(`Successfully registered ${commands.length} global slash commands.`);
}

deploy().catch(error => {
  console.error('Command deployment failed:', error.message);
  process.exitCode = 1;
});
