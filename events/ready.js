const { ActivityType, REST, Routes } = require('discord.js');
const fs = require('node:fs');
const path = require('node:path');

module.exports = {
  name: 'ready',
  once: true,
  async execute(client) {
    console.log(`Logged in as ${client.user.tag}`);
    client.user.setPresence({ activities: [{ name: 'الدنيا في السيرفر', type: ActivityType.Playing }], status: 'online' });

    const clientId = process.env.DISCORD_CLIENT_ID?.trim();
    if (!clientId) {
      console.warn('DISCORD_CLIENT_ID is not set; slash commands were not registered automatically.');
      return;
    }
    try {
      const commandsDir = path.join(__dirname, '..', 'commands');
      const commands = fs.readdirSync(commandsDir).filter(file => file.endsWith('.js')).sort().map(file => {
        const command = require(path.join(commandsDir, file));
        if (!command.data?.toJSON || typeof command.execute !== 'function') throw new Error(`Invalid command module: ${file}`);
        return command.data.toJSON();
      });
      const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);
      await rest.put(Routes.applicationCommands(clientId), { body: commands });
      console.log(`Registered ${commands.length} global slash commands.`);
    } catch (error) {
      console.error('Slash command registration failed:', error.message);
    }
  }
};
