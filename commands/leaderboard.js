const { SlashCommandBuilder } = require('discord.js');
const { getLeaderboard } = require('../database/db');
const { info } = require('../utils/embeds');
module.exports = {
  data: new SlashCommandBuilder().setName('leaderboard').setDescription('Show this server’s top 10 members by XP'),
  async execute(interaction) {
    const rows = getLeaderboard(interaction.guildId, 10);
    const description = rows.length ? rows.map((row, i) => `**${i + 1}.** <@${row.user_id}> — Level ${row.level} · ${row.xp} XP`).join('\n') : 'No XP earned yet. Start chatting to get on the board!';
    await interaction.reply({ embeds: [info(`🏆 **Server leaderboard**\n${description}`)] });
  }
};
