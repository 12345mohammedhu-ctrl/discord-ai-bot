const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { getWarnings } = require('../database/db');
const { info, requirePermission } = require('../utils/embeds');
module.exports = {
  data: new SlashCommandBuilder().setName('warnings').setDescription('List a member’s recent warnings').setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers).addUserOption(o => o.setName('user').setDescription('Member whose warnings to view').setRequired(true)),
  async execute(interaction) {
    if (!requirePermission(interaction, PermissionFlagsBits.ModerateMembers, 'Moderate Members')) return;
    const user = interaction.options.getUser('user'); const warnings = getWarnings(interaction.guildId, user.id, 10);
    const description = warnings.length ? warnings.map(w => `**#${w.id}** <t:${Math.floor(w.created_at / 1000)}:d> — ${w.reason} (by <@${w.moderator_id}>)`).join('\n') : 'No warnings recorded.';
    await interaction.reply({ embeds: [info(`Warnings for **${user.tag}**\n${description}`)], ephemeral: true });
  }
};
