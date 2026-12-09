const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { addWarning } = require('../database/db');
const { success, error, logAction, requirePermission, canModerateTarget } = require('../utils/embeds');
module.exports = {
  data: new SlashCommandBuilder().setName('warn').setDescription('Issue a warning to a server member').setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers).addUserOption(o => o.setName('user').setDescription('Member to warn').setRequired(true)).addStringOption(o => o.setName('reason').setDescription('Warning reason').setRequired(true).setMaxLength(500)),
  async execute(interaction) {
    if (!requirePermission(interaction, PermissionFlagsBits.ModerateMembers, 'Moderate Members')) return;
    const user = interaction.options.getUser('user'); const reason = interaction.options.getString('reason');
    const member = await interaction.guild.members.fetch(user.id).catch(() => null);
    if (!member) return interaction.reply({ embeds: [error('That user is not a member of this server.')], ephemeral: true });
    const issue = canModerateTarget(interaction, member); if (issue) return interaction.reply({ embeds: [error(issue)], ephemeral: true });
    const id = addWarning(interaction.guildId, user.id, interaction.user.id, reason);
    await interaction.reply({ embeds: [success(`⚠️ **${user.tag}** was warned. Reason: ${reason} (Warning #${id})`)] });
    await logAction(interaction.guild, `⚠️ ${user.tag} warned by ${interaction.user.tag}. Reason: ${reason}`);
  }
};
