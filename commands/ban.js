const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { success, error, logAction, requirePermission, canModerateTarget } = require('../utils/embeds');
module.exports = {
  data: new SlashCommandBuilder().setName('ban').setDescription('Ban a member from this server').setDefaultMemberPermissions(PermissionFlagsBits.BanMembers).addUserOption(o => o.setName('user').setDescription('Member to ban').setRequired(true)).addStringOption(o => o.setName('reason').setDescription('Reason for the ban').setMaxLength(500)),
  async execute(interaction) {
    if (!requirePermission(interaction, PermissionFlagsBits.BanMembers, 'Ban Members')) return;
    const user = interaction.options.getUser('user'); const reason = interaction.options.getString('reason') || 'No reason provided';
    const member = await interaction.guild.members.fetch(user.id).catch(() => null);
    if (member) { const issue = canModerateTarget(interaction, member); if (issue) return interaction.reply({ embeds: [error(issue)], ephemeral: true }); }
    try { await interaction.guild.members.ban(user, { reason: `${reason} | Moderator: ${interaction.user.tag}` }); await interaction.reply({ embeds: [success(`🔨 **${user.tag}** was banned. Reason: ${reason}`)] }); await logAction(interaction.guild, `🔨 ${user.tag} was banned by ${interaction.user.tag}. Reason: ${reason}`); }
    catch (err) { await interaction.reply({ embeds: [error(`Ban failed: ${err.message}`)], ephemeral: true }); }
  }
};
