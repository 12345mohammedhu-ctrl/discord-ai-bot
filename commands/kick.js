const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { success, error, logAction, requirePermission, canModerateTarget } = require('../utils/embeds');
module.exports = {
  data: new SlashCommandBuilder().setName('kick').setDescription('Kick a member from this server').setDefaultMemberPermissions(PermissionFlagsBits.KickMembers).addUserOption(o => o.setName('user').setDescription('Member to kick').setRequired(true)).addStringOption(o => o.setName('reason').setDescription('Reason for the kick').setMaxLength(500)),
  async execute(interaction) {
    if (!requirePermission(interaction, PermissionFlagsBits.KickMembers, 'Kick Members')) return;
    const user = interaction.options.getUser('user'); const reason = interaction.options.getString('reason') || 'No reason provided';
    const member = await interaction.guild.members.fetch(user.id).catch(() => null);
    if (!member) return interaction.reply({ embeds: [error('That user is not a member of this server.')], ephemeral: true });
    const issue = canModerateTarget(interaction, member); if (issue) return interaction.reply({ embeds: [error(issue)], ephemeral: true });
    try { await member.kick(`${reason} | Moderator: ${interaction.user.tag}`); await interaction.reply({ embeds: [success(`👢 **${user.tag}** was kicked. Reason: ${reason}`)] }); await logAction(interaction.guild, `👢 ${user.tag} was kicked by ${interaction.user.tag}. Reason: ${reason}`); }
    catch (err) { await interaction.reply({ embeds: [error(`Kick failed: ${err.message}`)], ephemeral: true }); }
  }
};
