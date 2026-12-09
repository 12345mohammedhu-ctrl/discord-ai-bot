const { SlashCommandBuilder } = require('discord.js');
const { info } = require('../utils/embeds');
module.exports = {
  data: new SlashCommandBuilder().setName('help').setDescription('Show bot features and commands'),
  async execute(interaction) {
    const embed = info('**AI:** `/set-aichannel`, `/ai-toggle`, `/reset-ai`\n**Levels:** `/rank`, `/leaderboard`\n**Moderation:** `/ban`, `/kick`, `/timeout`, `/warn`, `/warnings`, `/clear`\n**Server setup:** `/set-welcome`, `/set-autorole`, `/set-logchannel`\n**Other:** `/help`\n\nPrefix shortcuts: `!ping`, `!help`');
    embed.setTitle('Bot commands');
    await interaction.reply({ embeds: [embed], ephemeral: true });
  }
};
