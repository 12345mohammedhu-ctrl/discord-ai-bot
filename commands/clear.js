const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { success, error, logAction, requirePermission } = require('../utils/embeds');
module.exports = {
  data: new SlashCommandBuilder().setName('clear').setDescription('Delete recent messages from this channel').setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages).addIntegerOption(o => o.setName('amount').setDescription('Number of messages to delete (1–100)').setRequired(true).setMinValue(1).setMaxValue(100)),
  async execute(interaction) {
    if (!requirePermission(interaction, PermissionFlagsBits.ManageMessages, 'Manage Messages')) return;
    const amount = interaction.options.getInteger('amount');
    try {
      const deleted = await interaction.channel.bulkDelete(amount, true);
      await interaction.reply({ embeds: [success(`🧹 Deleted **${deleted.size}** recent messages. (Messages older than 14 days are skipped.)`)], ephemeral: true });
      await logAction(interaction.guild, `🧹 ${interaction.user.tag} bulk-deleted ${deleted.size} messages in <#${interaction.channelId}>.`);
    } catch (err) { await interaction.reply({ embeds: [error(`Could not clear messages: ${err.message}`)], ephemeral: true }); }
  }
};
