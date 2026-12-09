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
  if (!fs.existsSync(commandsDir)) throw new Error('The commands directory is missing.');
  const commands = [];
  for (const file of fs.readdirSync(commandsDir).filter(name => name.endsWith('.js')).sort()) {
    const command = require(path.join(commandsDir, file));
    if (!command.data?.toJSON || typeof command.execute !== 'function') {
      throw new Error(`Invalid command module: ${file}`);
    }
    commands.push(command.data.toJSON());
  }

  const rest = new REST({ version: '10' }).setToken(token);
  await rest.put(Routes.applicationCommands(clientId), { body: commands });
  console.log(`Successfully registered ${commands.length} global slash commands.`);
}

deploy().catch(error => {
  console.error('Command deployment failed:', error.message);
  process.exitCode = 1;
});
