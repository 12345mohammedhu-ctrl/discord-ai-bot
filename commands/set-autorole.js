const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { setSetting } = require('../database/db');
const { success } = require('../utils/embeds');
module.exports = {
  data: new SlashCommandBuilder().setName('set-autorole').setDescription('Configure the role assigned to new members').setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild).addRoleOption(o => o.setName('role').setDescription('Role to assign to new members').setRequired(true)),
  async execute(interaction) {
    const role = interaction.options.getRole('role');
    if (role.managed || role.position >= interaction.guild.members.me.roles.highest.position) return interaction.reply({ content: 'I need a role above that role to assign it.', ephemeral: true });
    setSetting(interaction.guildId, 'auto_role_id', role.id);
    await interaction.reply({ embeds: [success(`New members will be assigned ${role}.`)], ephemeral: true });
  }
};
