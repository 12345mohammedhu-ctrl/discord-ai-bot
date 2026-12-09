const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { success, error, logAction, requirePermission, canModerateTarget } = require('../utils/embeds');
module.exports = {
  data: new SlashCommandBuilder().setName('timeout').setDescription('Timeout a member for up to 28 days').setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers).addUserOption(o => o.setName('user').setDescription('Member to timeout').setRequired(true)).addIntegerOption(o => o.setName('minutes').setDescription('Duration in minutes (1–40320)').setRequired(true).setMinValue(1).setMaxValue(40320)).addStringOption(o => o.setName('reason').setDescription('Reason for the timeout').setMaxLength(500)),
  async execute(interaction) {
    if (!requirePermission(interaction, PermissionFlagsBits.ModerateMembers, 'Moderate Members')) return;
    const user = interaction.options.getUser('user'); const minutes = interaction.options.getInteger('minutes'); const reason = interaction.options.getString('reason') || 'No reason provided';
    const member = await interaction.guild.members.fetch(user.id).catch(() => null);
    if (!member) return interaction.reply({ embeds: [error('That user is not a member of this server.')], ephemeral: true });
    const issue = canModerateTarget(interaction, member); if (issue) return interaction.reply({ embeds: [error(issue)], ephemeral: true });
    try { await member.timeout(minutes * 60_000, `${reason} | Moderator: ${interaction.user.tag}`); await interaction.reply({ embeds: [success(`⏱️ **${user.tag}** timed out for **${minutes} minutes**. Reason: ${reason}`)] }); await logAction(interaction.guild, `⏱️ ${user.tag} timed out by ${interaction.user.tag} for ${minutes} minutes. Reason: ${reason}`); }
    catch (err) { await interaction.reply({ embeds: [error(`Timeout failed: ${err.message}`)], ephemeral: true }); }
  }
};
