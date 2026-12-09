require('dotenv').config();
const { REST, Routes } = require('discord.js');
const fs = require('node:fs');
const path = require('node:path');

async function deploy() {
  const { DISCORD_TOKEN, DISCORD_CLIENT_ID } = process.env;
  if (!DISCORD_TOKEN || !DISCORD_CLIENT_ID) throw new Error('Set DISCORD_TOKEN and DISCORD_CLIENT_ID before deploying commands.');
  const commandsDir = path.join(__dirname, 'commands');
  const commands = fs.readdirSync(commandsDir).filter(file => file.endsWith('.js')).map(file => require(path.join(commandsDir, file)).data.toJSON());
  const rest = new REST({ version: '10' }).setToken(DISCORD_TOKEN);
  await rest.put(Routes.applicationCommands(DISCORD_CLIENT_ID), { body: commands });
  console.log(`Successfully registered ${commands.length} global slash commands.`);
}

deploy().catch(error => { console.error('Command deployment failed:', error); process.exitCode = 1; });
