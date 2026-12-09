const { SlashCommandBuilder } = require('discord.js');
const { getUser } = require('../database/db');
const { info } = require('../utils/embeds');
module.exports = {
  data: new SlashCommandBuilder().setName('rank').setDescription('Show your or another member’s rank').addUserOption(o => o.setName('user').setDescription('Member to check')),
  async execute(interaction) {
    const user = interaction.options.getUser('user') || interaction.user;
    const stats = getUser(interaction.guildId, user.id);
    const nextLevelXp = (stats.level + 1) ** 2 * 100;
    await interaction.reply({ embeds: [info(`**${user.username}’s rank**\nLevel: **${stats.level}** · XP: **${stats.xp} / ${nextLevelXp}**`).setThumbnail(user.displayAvatarURL())] });
  }
};
